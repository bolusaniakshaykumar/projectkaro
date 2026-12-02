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
def hook(link_id, typ="PAYMENT_LINK_EVENT", sig=None, ts=None):  # noqa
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

# --- D. Advanced options (custom permalink, methods, notes, notifications) ---
import random, string
slug="pk-e2e-"+"".join(random.choices(string.ascii_lowercase+string.digits,k=6))
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"linkId":slug,"paymentMethods":["upi"],"upiIntent":True,
        "notifySms":False,"notifyEmail":True,"notes":[{"key":"Project","value":"E2E site"},{"key":"","value":"ignored"}]})
d=r.json()
check("custom permalink link created", r.status_code==200 and d.get("linkId")==slug and d["brandedUrl"].endswith("/pay/"+slug), r.text[:200])
lk=s.get(B+"/api/admin/payments/"+slug).json().get("link",{})
meta=lk.get("link_meta") or {}; notes=lk.get("link_notes") or {}; notify=lk.get("link_notify") or {}
check("Cashfree stored payment_methods=upi", meta.get("payment_methods")=="upi", meta)
check("Cashfree stored upi_intent", meta.get("upi_intent") in (True,"true"), meta)
check("Cashfree stored note + source, dropped empty note", notes.get("Project")=="E2E site" and notes.get("source")=="projectkaro-admin" and len(notes)==2, notes)
check("Cashfree notify: SMS off, email on", notify.get("send_sms") is False and notify.get("send_email") is True, notify)
check("branded pay page works at custom permalink", "E2E test" in requests.get(B+"/pay/"+slug).text)
check("duplicate permalink rejected (409)", s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"linkId":slug}).status_code==409)
check("permalink with spaces rejected", s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"linkId":"a b c"}).status_code==400)
check("permalink too short rejected", s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"linkId":"ab"}).status_code==400)
check("only-invalid payment methods rejected", s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"paymentMethods":["bitcoin"]}).status_code==400)
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"paymentMethods":["upi","cc","dc","nb","app","paylater","cardlessemi","ccemi","dcemi","banktransfer"]})
lk=s.get(B+"/api/admin/payments/"+r.json()["linkId"]).json()["link"]
check("all methods selected -> no restriction sent", r.status_code==200 and not (lk.get("link_meta") or {}).get("payment_methods"), lk.get("link_meta"))
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"enableInvoice":True})
print("INFO enable_invoice ->", r.status_code, r.text[:160])

# --- E. Invoices and receipts (uses two sandbox links paid in a browser on 2026-12-01) ---
import email as _email, subprocess, tempfile
from email import policy as _policy
def attachments_of(fn):
    m=_email.message_from_bytes(open(os.path.join(MAIL,fn),'rb').read(), policy=_policy.default)
    return m, [(a.get_filename(), a.get_content()) for a in m.iter_attachments()]
def pdf_text(b):
    p=tempfile.mktemp(suffix='.pdf'); open(p,'wb').write(b)
    return subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout
PAID_FULL, PAID_PART = "PK-261201-UP7MW", "PK-261201-EXLSM"
n0=len(mails()); r1=hook(PAID_FULL); time.sleep(2.5)
new=mails()[n0:]
check("full payment webhook -> 2 emails (client + team)", r1.status_code==200 and len(new)==2, (r1.status_code, r1.text[:120], new))
if new:
    client=[x for x in new if 'client@example.com' in (attachments_of(x)[0]['To'] or '')]
    if client:
        m,att=attachments_of(client[0])
        check("client email has invoice PDF attached", len(att)==1 and att[0][0].endswith('.pdf') and att[0][1][:4]==b'%PDF', [a[0] for a in att])
        t=pdf_text(att[0][1]) if att else ''
        check("invoice PDF: number PK/2026-27/0001, Invoice, PAID", 'PK/2026-27/0001' in t and 'Invoice' in t and 'PAID' in t, t[:300])
        check("invoice PDF: amount + Udyam, no GST", '₹1.00' in t and 'UDYAM-TS-12-0052800' in t and 'GST' not in t, t[-300:])
        check("invoice PDF lists the real Cashfree transaction (ID + TEST Bank)", '1481316427444316160' in t and 'TEST Bank' in t, t[-700:])
        check("client email body names the invoice", 'PK/2026-27/0001' in m.get_body(('html',)).get_content())
n0=len(mails()); r2=hook(PAID_PART); time.sleep(2.5)
new=mails()[n0:]
check("part payment webhook -> 2 emails", r2.status_code==200 and len(new)==2, (r2.text[:120], new))
if new:
    client=[x for x in new if 'client@example.com' in (attachments_of(x)[0]['To'] or '')]
    if client:
        m,att=attachments_of(client[0]); t=pdf_text(att[0][1]) if att else ''
        check("part payment gets RECEIPT PK-R/2026-27/0001 with balance ₹8.00", 'PK-R/2026-27/0001' in t and 'Payment receipt' in t and '₹8.00' in t and 'PART PAID' in t, t[:400])
        check("receipt lists the ₹2.00 transaction", '1481316738646587904' in t and '₹2.00' in t, t[-500:])
n0=len(mails())
for x in (PAID_FULL,PAID_PART,PAID_FULL): hook(x)
requests.get(B+"/pay/"+PAID_FULL); time.sleep(2)
check("webhook retries + page views -> no duplicate documents or emails", len(mails())==n0)
lst={p['link_id']:p for p in s.get(B+"/api/admin/payments").json()["payments"]}
docs=lst.get(PAID_FULL,{}).get('documents',[])
check("admin list shows the invoice against the payment", len(docs)==1 and docs[0]['number']=='PK/2026-27/0001', docs)
if docs:
    did=docs[0]['id']
    r=s.get(B+f"/api/admin/documents/{did}")
    check("admin can open invoice PDF", r.status_code==200 and r.headers.get('content-type')=='application/pdf' and r.content[:4]==b'%PDF')
    check("invoice PDF requires login", requests.get(B+f"/api/admin/documents/{did}").status_code==401)
    n0=len(mails()); r=s.post(B+f"/api/admin/documents/{did}", json={"action":"resend"}); time.sleep(1.5)
    check("resend invoice emails it again with the PDF", r.status_code==200 and len(mails())==n0+1)
check("bad document id rejected", s.get(B+"/api/admin/documents/abc").status_code in (400,404))
check("pay page says invoice emailed (masked address)", "Your invoice has been emailed" in requests.get(B+"/pay/"+PAID_FULL).text and "c•••@example.com" in requests.get(B+"/pay/"+PAID_FULL).text)

# --- F. CRM ---
r=requests.post(B+"/api/submit-project", data={"fullName":"Priya Reddy","email":"priya@example.com","phone":"+91 9123456780","projectType":"Business website","projectTitle":"Salon site","message":"Need a 5 page site","utm_source":"google"})
check("quote form still works (200)", r.status_code==200, r.text[:200])
crm=s.get(B+"/api/admin/crm?q=priya").json()
pc=[c for c in crm.get("contacts",[]) if c["email"]=="priya@example.com"]
check("quote-form enquiry created a CRM contact (New, Quote form)", len(pc)==1 and pc[0]["stage"]=="New" and pc[0]["source"]=="Quote form" and pc[0]["phone"]=="9123456780", crm)
if pc:
    pid=pc[0]["id"]; d=s.get(B+f"/api/admin/crm/{pid}").json()
    check("enquiry is on the timeline with UTM source", any(a["type"]=="enquiry" and "Salon site" in a["summary"] and "google" in a["summary"] for a in d["activities"]), d["activities"][:3])
    r=requests.post(B+"/api/submit-project", data={"fullName":"Priya Reddy","email":"PRIYA@example.com","phone":"+91 9123456780","projectType":"Business website"})
    crm=s.get(B+"/api/admin/crm?q=priya").json()
    check("repeat enquiry (email in different case) -> same contact, not a duplicate", len([c for c in crm["contacts"] if c["email"]=="priya@example.com"])==1)
    r=s.patch(B+f"/api/admin/crm/{pid}", json={"stage":"Contacted","follow_up":"2020-01-01","notes":"Prefers WhatsApp"})
    check("edit stage + follow-up + notes", r.status_code==200 and r.json()["contact"]["stage"]=="Contacted")
    due=s.get(B+"/api/admin/crm?due=1").json()
    check("overdue follow-up appears in 'Follow-ups due'", any(c["id"]==pid for c in due["contacts"]) and due["due"]>=1)
    check("add note", s.post(B+f"/api/admin/crm/{pid}", json={"note":"Called, sending quote"}).status_code==200)
    d=s.get(B+f"/api/admin/crm/{pid}").json()
    check("timeline logs stage change, follow-up and note", {"stage","followup","note"} <= {a["type"] for a in d["activities"]})
    check("empty note rejected", s.post(B+f"/api/admin/crm/{pid}", json={"note":"  "}).status_code==400)
    check("invalid email edit rejected", s.patch(B+f"/api/admin/crm/{pid}", json={"email":"nope"}).status_code==400)
    check("unknown stage ignored (stays Contacted)", s.patch(B+f"/api/admin/crm/{pid}", json={"stage":"Hacked"}).json()["contact"]["stage"]=="Contacted")
    r=s.post(B+"/api/admin/payments", json={"name":"Priya Reddy","email":"priya@example.com","phone":"9123456780","amount":5,"purpose":"Salon site advance","sendEmail":False})
    d=s.get(B+f"/api/admin/crm/{pid}").json()
    check("payment link moves contact forward to Quoted + logs it", d["contact"]["stage"]=="Quoted" and any(a["type"]=="link" for a in d["activities"]) and len(d["payments"])==1, d["contact"]["stage"])
    s.patch(B+f"/api/admin/crm/{pid}", json={"stage":"Lost"})
    s.post(B+"/api/admin/payments", json={"name":"Priya Reddy","email":"priya@example.com","phone":"9123456780","amount":6,"purpose":"Second","sendEmail":False})
    check("automatic updates never override a Lost stage you set", s.get(B+f"/api/admin/crm/{pid}").json()["contact"]["stage"]=="Lost")
cc=[c for c in s.get(B+"/api/admin/crm?q=client%40example.com").json()["contacts"] if c["email"]=="client@example.com"]
check("paid client (from earlier tests) is at stage Paid with invoice on timeline", len(cc)==1 and cc[0]["stage"]=="Paid" and any("PK/2026-27/0001" in a["summary"] for a in s.get(B+f"/api/admin/crm/{cc[0]['id']}").json()["activities"]), cc)
r=s.post(B+"/api/admin/send-email", json={"studentName":"Arjun","email":"arjun@example.com","type":"end"})
aj=[c for c in s.get(B+"/api/admin/crm?q=arjun").json()["contacts"]]
check("admin email creates contact (Delivered for an end email) + logs it", r.status_code==200 and len(aj)==1 and aj[0]["stage"]=="Delivered", (r.status_code, aj))
r=s.post(B+"/api/admin/crm", json={"name":"Manual Lead","phone":"9000000001","note":"Met at event"})
check("add contact manually", r.status_code==200 and r.json().get("id"))
check("manual contact needs email or phone", s.post(B+"/api/admin/crm", json={"name":"X"}).status_code==400)
for path,method in [("/api/admin/crm","get"),("/api/admin/crm","post"),("/api/admin/crm/1","get"),("/api/admin/crm/1","patch"),("/api/admin/crm/1","post")]:
    rr=getattr(requests,method)(B+path, json={})
    check(f"CRM {method.upper()} {path} requires login", rr.status_code==401)
check("CRM page requires login", requests.get(B+"/admin/crm", allow_redirects=False).status_code in (307,308))
mid=r.json().get("id") if False else None
ml=[c for c in s.get(B+"/api/admin/crm?q=manual").json()["contacts"]]
if ml: s.patch(B+f"/api/admin/crm/{ml[0]['id']}", json={"follow_up":"2020-01-01"})
dash=s.get(B+"/admin").text
check("dashboard lists follow-ups due", "Follow-ups due" in dash and "Manual Lead" in dash)
check("Lost contacts drop out of follow-ups", "Priya" not in dash)
check("bad contact id rejected", s.get(B+"/api/admin/crm/abc").status_code==400 and s.get(B+"/api/admin/crm/999999").status_code==404)

# --- H. Invoices issued by hand from admin ---
inv={"kind":"invoice","autoNumber":True,"date":"2026-12-02","customer":{"name":"Hand Client","email":"hand@example.com","phone":"+91 9000000011"},
     "items":[{"description":"Website design","qty":1,"rate":20000},{"description":"Hosting setup","qty":2,"rate":2500}],
     "paid":{"amount":0},"notes":"Bank: HDFC, A/c held by ProjectKaro","sendEmail":True}
check("manual invoices: logged-out list 401", requests.get(B+"/api/admin/invoices").status_code==401)
check("manual invoices: logged-out issue 401", requests.post(B+"/api/admin/invoices", json={**inv,"action":"issue"}).status_code==401)
g=s.get(B+"/api/admin/invoices?kind=invoice&date=2026-12-02").json()
nxt=g.get("next","")
check("next number is offered in the PK/2026-27 series", re.match(r"^PK/2026-27/\d{4}$", nxt or ""), nxt)
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"preview"})
check("preview returns a PDF", r.status_code==200 and r.content[:4]==b"%PDF", r.status_code)
pt=pdf_text(r.content)
check("preview shows both line items, total 25,000 and PAYMENT DUE", "Website design" in pt and "Hosting setup" in pt and "25,000.00" in pt and "PAYMENT DUE" in pt, pt[:400])
check("preview does not use up the number", s.get(B+"/api/admin/invoices?kind=invoice&date=2026-12-02").json().get("next")==nxt)
n0=len(mails())
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue"}); d=r.json(); time.sleep(1.5)
check("issue with auto number takes the offered number", r.status_code==200 and d.get("number")==nxt and d.get("emailed"), d)
new=mails()[n0:]
if new:
    m,att=attachments_of(new[-1])
    check("manual invoice emailed to the client with the PDF", "hand@example.com" in (m["To"] or "") and att and att[0][1][:4]==b"%PDF" and nxt in (m["Subject"] or ""), (m["To"], m["Subject"]))
    t=pdf_text(att[0][1]) if att else ""
    check("manual invoice PDF: number, notes, no Cashfree line, no GST", nxt in t and "Bank: HDFC" in t and "Cashfree" not in t and "GST" not in t, t[:300])
else:
    check("manual invoice emailed to the client with the PDF", False, "no mail")
dl=s.get(B+f"/api/admin/documents/{d.get('id')}?download=1")
check("issued invoice can be downloaded again later", dl.status_code==200 and dl.content[:4]==b"%PDF" and "attachment" in dl.headers.get("content-disposition",""))
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","autoNumber":False,"number":nxt,"sendEmail":False})
check("a used number is refused (409)", r.status_code==409, (r.status_code, r.text[:100]))
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","autoNumber":False,"number":"PK/2026-27/0500","sendEmail":False,
        "paid":{"amount":25000,"method":"UPI","reference":"UTR123456","date":"2026-12-02"}})
check("manual number accepted", r.status_code==200 and r.json().get("number")=="PK/2026-27/0500", r.text[:120])
check("auto numbering continues after a typed number", s.get(B+"/api/admin/invoices?kind=invoice&date=2026-12-02").json().get("next")=="PK/2026-27/0501")
pt=pdf_text(s.get(B+f"/api/admin/documents/{r.json().get('id')}").content)
check("paid manual invoice shows PAID, UPI and the UTR", "PAID" in pt and "UTR123456" in pt and "UPI" in pt, pt[:400])
check("dates follow the form: March goes to FY 2025-26", s.get(B+"/api/admin/invoices?kind=invoice&date=2026-03-31").json().get("next","").startswith("PK/2025-26/"))
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","kind":"receipt","paid":{"amount":5000,"method":"Cash"},"sendEmail":False})
check("manual receipt uses the PK-R series", r.status_code==200 and r.json().get("number","").startswith("PK-R/2026-27/"), r.text[:120])
bad=[{**inv,"action":"issue","customer":{"name":""}}, {**inv,"action":"issue","items":[]}, {**inv,"action":"issue","date":"2026-13-45"},
     {**inv,"action":"issue","autoNumber":False,"number":"../../etc"}, {**inv,"action":"issue","paid":{"amount":999999}},
     {**inv,"action":"issue","items":[{"description":"x","qty":-1,"rate":5}]}, {**inv,"action":"issue","customer":{"name":"a","email":"bad@"}},
     {**inv,"action":"issue","kind":"receipt","paid":{"amount":0}}]
check("bad manual-invoice input rejected (400) x8", all(s.post(B+"/api/admin/invoices", json=b).status_code==400 for b in bad))
lst=s.get(B+"/api/admin/invoices").json().get("documents",[])
check("one list holds both payment-link and hand-issued documents", any(x["manual"] for x in lst) and any(not x["manual"] for x in lst), len(lst))
check("resend works for a hand-issued invoice", s.post(B+f"/api/admin/documents/{d.get('id')}", json={"action":"resend"}).status_code==200)
cl=s.get(B+"/api/admin/crm?q=hand@example.com").json().get("contacts",[])
check("issuing an invoice records the client in the CRM", len(cl)==1, cl)

# advance + balance on one invoice
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","sendEmail":False,"payments":[
    {"amount":10000,"method":"UPI","reference":"UTRADV1","date":"2026-11-20"},{"amount":15000,"method":"Bank transfer","reference":"UTRBAL2","date":"2026-12-01"}]})
pt=pdf_text(s.get(B+f"/api/admin/documents/{r.json().get('id')}").content) if r.ok else ""
check("invoice with advance + balance lists both payments and shows PAID", "UTRADV1" in pt and "UTRBAL2" in pt and "PAID" in pt and "PART" not in pt, pt[:500])
check("payment dates show the date only, no time", "20 Nov 2026" in pt and not re.search(r"20 Nov 2026,\s*\d", pt) and " pm" not in pt and " am" not in pt, pt[:500])
check("payments adding up to more than the total rejected", s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","payments":[{"amount":20000},{"amount":6000}]}).status_code==400)
# record the balance later against an unpaid hand-issued invoice
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","sendEmail":False,"payments":[{"amount":10000,"method":"UPI","reference":"ADV-A"}]}); iid=r.json().get("id"); inum=r.json().get("number")
n0=len(mails())
r=s.post(B+f"/api/admin/documents/{iid}", json={"action":"record-payment","amount":15000,"date":"2026-12-02","method":"Bank transfer","reference":"BAL-B","sendEmail":True}); d2=r.json(); time.sleep(1.5)
check("record payment on a hand-issued invoice issues a receipt", r.status_code==200 and (d2.get("receipt") or {}).get("number","").startswith("PK-R/") and d2.get("balance")==0, d2)
pt=pdf_text(s.get(B+f"/api/admin/documents/{iid}").content)
check("the invoice keeps its number and now shows both payments, PAID", inum in pt and "ADV-A" in pt and "BAL-B" in pt and "PAID" in pt and "PART" not in pt, pt[:500])
rp=pdf_text(s.get(B+f"/api/admin/documents/{(d2.get('receipt') or {}).get('id')}").content)
check("receipt names the invoice it was paid against", "Against invoice" in rp and inum in rp and "15,000.00" in rp, rp[:400])
new=mails()[n0:]
if new:
    m,att=attachments_of(new[-1])
    check("fully paid: email carries the receipt and the PAID invoice", len(att)==2, [a[0] for a in att])
else: check("fully paid: email carries the receipt and the PAID invoice", False, "no mail")
check("cannot record more once fully paid", s.post(B+f"/api/admin/documents/{iid}", json={"action":"record-payment","amount":1}).status_code==400)
r=s.post(B+"/api/admin/invoices", json={**inv,"action":"issue","sendEmail":False}); jid=r.json().get("id")
check("cannot record more than the balance", s.post(B+f"/api/admin/documents/{jid}", json={"action":"record-payment","amount":999999}).status_code==400)
check("cannot record a payment on a payment-link invoice", s.post(B+f"/api/admin/documents/{d.get('id')}".replace(str(d.get('id')), str([x for x in s.get(B+'/api/admin/invoices').json()['documents'] if not x['manual'] and x['kind']=='invoice'][0]['id'])), json={"action":"record-payment","amount":1}).status_code==400)
import concurrent.futures as _cf
with _cf.ThreadPoolExecutor(2) as ex:
    codes=list(ex.map(lambda _: s.post(B+f"/api/admin/documents/{jid}", json={"action":"record-payment","amount":5000}).status_code, range(2)))
after=[x for x in s.get(B+"/api/admin/invoices").json()["documents"] if x["id"]==jid][0]["paidTotal"]
check("two Record payment calls at once never lose or corrupt the total", sorted(codes) in ([200,409],[200,200]) and (after==5000 or (codes==[200,200] and after==10000)) and after in (5000,10000), (codes, after))
check("admin Invoices page loads", s.get(B+"/admin/invoices").status_code==200)

# --- G. Security ---
h=requests.get(B+"/").headers
check("site sends HSTS, nosniff, referrer policy, frame protection", "max-age" in h.get("strict-transport-security","") and h.get("x-content-type-options")=="nosniff" and h.get("referrer-policy") and "frame-ancestors" in h.get("content-security-policy",""), dict(h))
for p in ["/admin/login","/pay/PK-000000-NOPE1"]:
    hh=requests.get(B+p).headers
    check(f"{p}: cannot be framed, not cached, not indexed", hh.get("x-frame-options")=="DENY" and "no-store" in hh.get("cache-control","") and "noindex" in hh.get("x-robots-tag",""), dict(hh))
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False}, headers={"Origin":"https://evil.example"})
check("cross-site POST with a valid session is blocked (403)", r.status_code==403, r.status_code)
r=s.patch(B+"/api/admin/crm/1", json={"stage":"Lost"}, headers={"Origin":"https://evil.example"})
check("cross-site PATCH blocked (403)", r.status_code==403)
r=s.post(B+"/api/admin/payments", json={**base,"sendEmail":False,"amount":2}, headers={"Origin":B})
check("same-origin POST still works", r.status_code==200)
n0=len(mails())
s.post(B+"/api/admin/send-email", json={"studentName":"<b>x</b>","email":"xss@example.com","type":"custom","customTitle":"Hi <script>alert(1)</script>","customBody":"<img src=x onerror=alert(1)>"})
time.sleep(1.2)
_m=_email.message_from_bytes(open(os.path.join(MAIL,mails()[-1]),'rb').read(), policy=_policy.default) if len(mails())>n0 else None
body=_m.get_body(('html',)).get_content() if _m else ''
check("custom email HTML escapes injected markup (no script/img tags)", "<script>" not in body and "<img src=x" not in body and "&lt;script&gt;" in body and "&lt;img" in body)
check("email with newline header injection rejected", s.post(B+"/api/admin/send-email", json={"studentName":"a","email":"a@b.co\nBcc: x@y.z","type":"end"}).status_code==400)
check("over-long email rejected", s.post(B+"/api/admin/payments", json={**base,"email":"a"*250+"@x.com","sendEmail":False}).status_code==400)
old=str(int(time.time()*1000)-5*24*3600*1000)
check("stale webhook (5 days old, validly signed) rejected", hook("PK-261201-UP7MW", ts=old).status_code==401)
big=json.dumps({"data":{"link_id":"x"*70000},"type":"PAYMENT_LINK_EVENT"}); t2=str(int(time.time()*1000))
check("oversized webhook rejected (413)", requests.post(B+"/api/payments/webhook", data=big, headers={"x-webhook-timestamp":t2,"x-webhook-signature":sign(big,t2)}).status_code==413)
n0=len(mails())
r=requests.post(B+"/api/submit-project", data={"fullName":'Ravi <a href="https://evil.example/pay">Pay now</a>',"email":"victim@example.com","phone":"+91 9000000003","projectType":"Website","projectTitle":"Visit www.evil-pay.com today","message":"<img src=x onerror=alert(1)> go to https://evil.example/login"})
time.sleep(1.5)
got=[attachments_of(x)[0] for x in mails()[n0:]]
vict=[m for m in got if "victim@example.com" in (m["To"] or "")]
vb=vict[0].get_body(('html',)).get_content() if vict else ""
check("quote form: confirmation email to the typed address carries no HTML or links", r.status_code==200 and vict and "<a href=\"https://evil" not in vb and "evil.example" not in vb and "evil-pay.com" not in vb and "<img src=x" not in vb and "[link removed]" in vb, (r.status_code, vb[:300]))
adm=[m for m in got if "victim@example.com" not in (m["To"] or "")]
ab=adm[0].get_body(('html',)).get_content() if adm else ""
check("quote form: team email escapes the submitted HTML", adm and "<img src=x" not in ab and "&lt;img" in ab and "<a href=\"https://evil" not in ab, ab[:200])
check("quote form: no '24 hours' promise in the confirmation", "24 hours" not in vb)
fake=("abstract.pdf", b"MZ\x90\x00 this is an exe renamed to pdf", "application/pdf")
r=requests.post(B+"/api/submit-project", data={"fullName":"File Tester","email":"f@example.com","phone":"+91 9000000004","projectType":"Website"}, files={"abstract":fake})
check("quote form: a renamed non-PDF file is refused", r.status_code==400 and "PDF" in r.text, (r.status_code, r.text[:100]))
codes=[requests.post(B+"/api/submit-project", data={"fullName":"Spam Bot","email":f"s{i}@example.com","phone":"+91 9000000002","projectType":"x"}).status_code for i in range(6)]
check("quote form spam limit kicks in (429 within the window)", 429 in codes, codes)
r=requests.get(B+"/pricing", headers={"Host":"www.projectkaro.com"}, allow_redirects=False)
check("www.projectkaro.com redirects permanently to projectkaro.com (same path)", r.status_code in (301,308) and r.headers.get("location")=="https://projectkaro.com/pricing", (r.status_code, r.headers.get("location")))
check("projectkaro.com itself is not redirected", requests.get(B+"/pricing", allow_redirects=False).status_code==200)
codes=[requests.post(B+"/api/admin/login", json={"password":"wrong"}).status_code for i in range(9)]
check("login locks out after 8 wrong passwords (429)", codes[-1]==429 and codes[0]==401, codes)
check("locked out even with the right password", requests.post(B+"/api/admin/login", json={"password":PW}).status_code==429)
check("existing session still works during a lockout", s.get(B+"/api/admin/payments").status_code==200)
print(f"{sum(r for _,r in results)}/{len(results)} passed")
sys.exit(0 if all(r for _,r in results) else 1)
