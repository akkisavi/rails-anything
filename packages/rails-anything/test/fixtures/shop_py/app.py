"""Tiny shop: JSON API + server-rendered pages. Standard library only. Reads PORT."""
import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

from pricing import price_with_tax

PRODUCTS = [
    {"id": 1, "name": "Kettle", "cents": 2499},
    {"id": 2, "name": "Teapot", "cents": 1850},
    {"id": 3, "name": "Mug", "cents": 799},
]


def page(title, body):
    return f"<!doctype html><html><head><title>{title}</title></head><body><h1>{title}</h1>{body}</body></html>"


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, status, body, ctype="text/html; charset=utf-8", headers=None):
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def json(self, status, obj):
        self.send(status, json.dumps(obj), "application/json")

    def do_GET(self):
        url = urlparse(self.path)
        parts = [p for p in url.path.split("/") if p]
        if url.path == "/":
            items = "".join(f"<li><a href='/products/{p['id']}'>{p['name']}</a> {p['cents'] / 100:.2f}</li>" for p in PRODUCTS)
            return self.send(200, page("Shop", f"<ul>{items}</ul>"))
        if url.path == "/api/products":
            return self.json(200, [{**p, "with_tax": price_with_tax(p["cents"], 20)} for p in PRODUCTS])
        if len(parts) == 3 and parts[:2] == ["api", "products"]:
            p = next((x for x in PRODUCTS if str(x["id"]) == parts[2]), None)
            return self.json(200, p) if p else self.json(404, {"error": "not found"})
        if len(parts) == 2 and parts[0] == "products":
            p = next((x for x in PRODUCTS if str(x["id"]) == parts[1]), None)
            if not p:
                return self.send(404, page("Not found", "<p>No such product.</p>"))
            return self.send(200, page(p["name"], f"<p>Price: {p['cents'] / 100:.2f}</p><p>With tax: {price_with_tax(p['cents'], 20) / 100:.2f}</p>"))
        if url.path == "/old-shop":
            return self.send(301, "", headers={"Location": "/"})
        if url.path == "/api/quote":
            q = parse_qs(url.query)
            try:
                cents = int(q.get("cents", [""])[0])
            except ValueError:
                return self.json(422, {"error": "cents must be an integer"})
            return self.json(200, {"cents": cents, "with_tax": price_with_tax(cents, 20)})
        return self.send(404, page("Not found", "<p>Nothing here.</p>"))


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", int(os.environ.get("PORT", "8000"))), Handler).serve_forever()
