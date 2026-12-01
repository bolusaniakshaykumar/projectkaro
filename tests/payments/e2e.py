"""
Payments end-to-end test (Cashfree SANDBOX keys only). See docs/PAYMENTS.md.
Paid-flow checks need a sandbox payment in a browser and are listed in the doc.
"""
import requests, json, time, hmac, hashlib, base64, os, re, sys
B=os.environ.get("BASE","http://127.0.0.1:8787")
MAIL=os.environ.get("MAIL_DIR","/tmp/pk-mail")
V={}
for l in open(os.path.join(os.path.dirname(__file__),'..','..','.dev.vars')):
    k,_,v=l.strip().partition('=')
    if k: V[k]=v
SECRET=V['CASHFREE_SECRET_KEY']; PW=V['ADMIN_PASSWORD']
results=[]
def check(name, cond, info=""):
    results.append((name, bool(cond)))
    print(("PASS " if cond else "FAIL ")+name+(f"  [{info}]" if (info and not cond) else ""), flush=True)
def mails(): return sorted(os.listdir(MAIL))
def sign(body, ts):
    return base64.b64encode(hmac.new(SECRET.encode(), (ts+body).encode(), hashlib.sha256).digest()).decode()
def hook(link_id, typ="PAYMENT_LINK_EVENT", sig=None, ts=None):
    body=json.dumps({"data":{"link_id":link_id,"link_status":"PAID","link_amount_paid":"999999"},"type":typ,"version":1,"event_time":"2026-12-01T21:00:00+05:30"})
    ts=ts or str(int(time.time()*1000))
    h={"content-type":"application/json","x-webhook-timestamp":ts,"x-webhook-signature": sig if sig is not None else sign(body,ts)}
    return requests.post(B+"/api/payments/webhook", data=body, headers=h)

s0=requests.Session()
# --- A. Auth
for p in ["/admin","/admin/payments","/admin/emails"]:
    r=s0.get(B+p, allow_redirects=False)
    check(f"logged-out {p} redirects to login", r.status_code in (302,307) and "/admin/login" in r.headers.get("location",""), r.status_code)
check("logged-out list API 401", s0.get(B+"/api/admin/payments").status_code==401)
check("logged-out create API 401", s0.post(B+"/api/admin/payments", json={"name":"x"}).status_code==401)
check("logged-out send-email API 401", s0.post(B+"/api/admin/send-email", json={"studentName":"x","email":"a@b.co","type":"end"}).status_code==401)
check("old password-in-body trick rejected", s0.post(B+"/api/admin/send-email", json={"password":PW,"studentName":"x","email":"a@b.co","type":"end"}).status_code==401)
check("logged-out cancel/resend API 401", s0.post(B+"/api/admin/payments/PK-1", json={"action":"cancel"}).status_code==401)
t=time.time(); r=s0.post(B+"/api/admin/login", json={"password":"wrong"})
check("wrong password 401 + slowed", r.status_code==401 and time.time()-t>0.8)
check("empty password 401", s0.post(B+"/api/admin/login", json={"password":""}).status_code==401)
fake=f"{int(time.time())+3600}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
check("forged cookie rejected", requests.get(B+"/api/admin/payments", cookies={"pk_admin":fake}).status_code==401)
check("expired-format cookie rejected", requests.get(B+"/api/admin/payments", cookies={"pk_admin":"1.abc"}).status_code==401)
s=requests.Session()
r=s.post(B+"/api/admin/login", json={"password":PW})
sc=r.headers.get("set-cookie","")
check("correct password logs in", r.status_code==200 and "pk_admin=" in sc)
check("cookie HttpOnly+Secure+SameSite=Strict", all(x.lower() in sc.lower() for x in ["HttpOnly","Secure","SameSite=strict"]), sc)
tok=re.search(r"pk_admin=([^;]+)",sc).group(1); s.cookies.set("pk_admin",tok)
for p in ["/admin","/admin/payments","/admin/emails"]:
    check(f"logged-in {p} 200", s.get(B+p).status_code==200)
r=requests.get(B+"/emailonly", allow_redirects=False)
check("/emailonly redirects to /admin/emails", r.status_code in (307,308) and r.headers.get("location","").endswith("/admin/emails"), r.headers.get("location"))
tamper=tok[:-2]+("AA" if not tok.endswith("AA") else "BB")
check("tampered session cookie rejected", requests.get(B+"/api/admin/payments", cookies={"pk_admin":tamper}).status_code==401)

# --- B. Payments
r=s.get(B+"/api/admin/payments").json()
check("list: sandbox mode, keys + DB detected", r["mode"]=="sandbox" and r["cashfreeConfigured"] and r["databaseConfigured"], r)
base={"name":"Test Client","email":"client@example.com","phone":"9876543210","amount":1,"purpose":"E2E test – website advance"}
bad=[({"phone":"12345"},"phone"),({"phone":"5876543210"},"phone starting 5"),({"email":"nope"},"email"),({"amount":0},"amount 0"),({"amount":-5},"negative"),({"purpose":""},"purpose"),({"name":""},"name"),
     ({"amount":10,"partial":True,"minimumPartial":10},"min=total"),({"amount":10,"partial":True,"minimumPartial":0},"min 0"),({"expiryDate":"2020-01-01"},"past expiry"),({"purpose":"x"*501},"purpose too long")]
for patch,label in bad:
    r=s.post(B+"/api/admin/payments", json={**base,**patch})
    check(f"validation rejects {label}", r.status_code==400, r.text[:120])
n0=len(mails())
r=s.post(B+"/api/admin/payments", json={**base,"phone":"+91 98765 43210","expiryDate":time.strftime("%Y-%m-%d", time.localtime(time.time()+5*86400))})
d=r.json(); print("created", d)
check("create link (₹1, +91 phone normalised, expiry) ok", r.status_code==200 and d.get("success") and d["brandedUrl"].endswith("/pay/"+d["linkId"]), r.text[:300])
L1=d.get("linkId")
time.sleep(1.5)
new=mails()[n0:]
check("payment request email sent to client", d.get("emailSent") and len(new)==1)
if new:
    m=open(MAIL+'/'+new[0]).read()
    check("request email has branded link, amount, ref", f"/pay/{L1}" in m and "1.00" in m and L1 in m and "Pay" in m)
    check("request email from no-reply ProjectKaro", "ProjectKaro" in m and "client@example.com" in m)
r=s.post(B+"/api/admin/payments", json={**base,"amount":10,"partial":True,"minimumPartial":2,"sendEmail":False,"purpose":"E2E partial test"})
d2=r.json(); L2=d2.get("linkId")
check("create partial link (₹10, min ₹2, no email)", r.status_code==200 and d2.get("emailSent") is False)
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"purpose":"E2E cancel test"}); L3=r.json().get("linkId")
lst=s.get(B+"/api/admin/payments").json()["payments"]
ids=[p["link_id"] for p in lst]
check("all 3 links listed newest first", ids[:3]==[L3,L2,L1], ids[:3])
row=[p for p in lst if p["link_id"]==L1][0]
check("DB row stores client + status ACTIVE + request email time", row["customer_phone"]=="9876543210" and row["status"]=="ACTIVE" and row["request_email_sent_at"])
# pay page
r=requests.get(B+f"/pay/{L1}"); h=r.text
check("pay page 200 with amount + purpose", r.status_code==200 and "E2E test" in h and "1.00" in h)
check("pay page masks phone (no full number)", "9876543210" not in h and "3210" in h)
check("pay page hides client email", "client@example.com" not in h)
check("pay page Pay button -> Cashfree sandbox checkout", re.search(r'href="https://[^"]*cashfree[^"]*"', h) is not None)
check("pay page is noindex", 'noindex' in h)
r=requests.get(B+f"/pay/{L2}"); check("partial pay page mentions paying in parts", "pay in parts" in r.text)
check("unknown link -> not found page", "not found" in requests.get(B+"/pay/PK-000000-NOPE1").text.lower())
check("malformed id -> not found page (no API call)", "not found" in requests.get(B+"/pay/"+requests.utils.quote("../../etc")).text.lower())
# admin actions
r=s.get(B+f"/api/admin/payments/{L1}"); check("refresh returns ACTIVE from Cashfree", r.status_code==200 and r.json()["link"]["link_status"]=="ACTIVE", r.text[:200])
n0=len(mails()); r=s.post(B+f"/api/admin/payments/{L1}", json={"action":"resend"}); time.sleep(1)
check("resend email works", r.status_code==200 and len(mails())==n0+1)
r=s.post(B+f"/api/admin/payments/{L3}", json={"action":"cancel"})
check("cancel link -> CANCELLED at Cashfree", r.status_code==200 and r.json()["link"]["link_status"]=="CANCELLED", r.text[:200])
check("resend on cancelled link refused", s.post(B+f"/api/admin/payments/{L3}", json={"action":"resend"}).status_code==400)
check("cancelled pay page shows no Pay button", "no longer active" in requests.get(B+f"/pay/{L3}").text and "Pay ₹" not in requests.get(B+f"/pay/{L3}").text)
check("bad action rejected", s.post(B+f"/api/admin/payments/{L1}", json={"action":"delete"}).status_code==400)
check("bad id rejected", s.get(B+"/api/admin/payments/"+requests.utils.quote("a b")).status_code==400)

# --- C. Webhook
check("webhook without signature 401", requests.post(B+"/api/payments/webhook", data="{}").status_code==401)
check("webhook forged signature 401", hook(L1, sig="Zm9yZ2Vk").status_code==401)
check("webhook signed with wrong secret 401", hook(L1, sig=base64.b64encode(hmac.new(b"wrong",b"x",hashlib.sha256).digest()).decode()).status_code==401)
n0=len(mails())
r=hook(L1); time.sleep(1)
check("valid webhook for UNPAID link: 200, payload's fake PAID ignored, no emails", r.status_code==200 and len(mails())==n0, r.text)
check("payload lie didn't mark paid in DB", [p for p in s.get(B+"/api/admin/payments").json()["payments"] if p["link_id"]==L1][0]["status"]=="ACTIVE")
check("valid webhook other type ignored", hook(L1, typ="SOMETHING_ELSE").json().get("ignored") is True)

print(f"\n{sum(r for _,r in results)}/{len(results)} passed")

sys.exit(0 if all(r for _,r in results) else 1)
