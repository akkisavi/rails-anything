"""Orders API with side effects: charges a payment API, emails a receipt, writes SQLite."""
import json
import os
import smtplib
import sqlite3
import urllib.request
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, HTTPServer

DB = os.environ.get("DB_PATH", "orders.sqlite3")


def db():
    con = sqlite3.connect(DB)
    con.execute("create table if not exists orders (id integer primary key, email text, cents integer)")
    return con


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, obj):
        data = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/orders":
            rows = db().execute("select id, email, cents from orders order by id").fetchall()
            return self.reply(200, [{"id": r[0], "email": r[1], "cents": r[2]} for r in rows])
        self.reply(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/orders":
            return self.reply(404, {"error": "not found"})
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        if not body.get("email") or int(body.get("cents", 0)) <= 0:
            return self.reply(422, {"error": "email and positive cents required"})
        req = urllib.request.Request(os.environ["PAYMENT_API_URL"] + "/charges", method="POST",
                                     data=json.dumps({"amount": body["cents"], "currency": "usd"}).encode(),
                                     headers={"Content-Type": "application/json"})
        urllib.request.urlopen(req).read()
        con = db()
        cur = con.execute("insert into orders (email, cents) values (?, ?)", (body["email"], body["cents"]))
        con.commit()
        msg = EmailMessage()
        msg["From"] = "shop@example.com"
        msg["To"] = body["email"]
        msg["Subject"] = f"Receipt for order {cur.lastrowid}"
        msg.set_content(f"Thanks! You paid {body['cents'] / 100:.2f} USD.")
        with smtplib.SMTP(os.environ["SMTP_HOST"], int(os.environ["SMTP_PORT"])) as s:
            s.send_message(msg)
        self.reply(201, {"id": cur.lastrowid})


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", int(os.environ.get("PORT", "8000"))), Handler).serve_forever()
