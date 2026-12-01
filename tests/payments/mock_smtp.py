"""Fake SMTP server for payment tests: saves every email to $MAIL_DIR instead of sending it."""
import os, time
from aiosmtpd.controller import Controller

MAIL_DIR = os.environ.get("MAIL_DIR", "/tmp/pk-mail")
os.makedirs(MAIL_DIR, exist_ok=True)


class Handler:
    async def handle_DATA(self, server, session, envelope):
        n = len(os.listdir(MAIL_DIR))
        with open(os.path.join(MAIL_DIR, f"{n:03d}.eml"), "wb") as f:
            f.write(envelope.content)
        print("MAIL", envelope.rcpt_tos, flush=True)
        return "250 OK"


controller = Controller(Handler(), hostname="127.0.0.1", port=2525)
controller.start()
while True:
    time.sleep(3600)
