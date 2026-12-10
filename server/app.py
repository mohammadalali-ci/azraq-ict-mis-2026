"""AzraqOps server: SQLite storage, admin login, validated API. Standard library only."""
import datetime,functools,hmac,json,os,re,secrets,sqlite3,time
from contextlib import closing
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
SCHEMA=json.loads((ROOT/"assets/schema.js").read_text("utf-8").split("=",1)[1].strip().rstrip(";"))
PASSWORD=os.environ.get("ADMIN_PASSWORD","")
if len(PASSWORD)<12: raise SystemExit("Set ADMIN_PASSWORD (12+ characters)")
DB=os.environ.get("DB_PATH",str(ROOT/"server/azraq.db"))
SESSIONS,FAILS={},{}
def column(name,kind):
    if kind=="int": return f"{name} INTEGER NOT NULL CHECK({name}>=0)"
    check=f" CHECK({name} IN ({','.join(repr(v) for v in kind)}))" if kind else ""
    return f"{name} TEXT NOT NULL{check}"
with closing(sqlite3.connect(DB)) as c, c:
    for m,f in SCHEMA.items(): c.execute(f"CREATE TABLE IF NOT EXISTS {m}(id INTEGER PRIMARY KEY,{','.join(column(*i) for i in f.items())},created TEXT)")
    c.execute("CREATE TABLE IF NOT EXISTS audit(at TEXT DEFAULT CURRENT_TIMESTAMP,ip TEXT,action TEXT)")
def clean(fields,row):
    out=[]
    for name,kind in fields.items():
        v=str(row[name]).strip()
        if kind=="int":
            if not re.fullmatch(r"[0-9]{1,6}",v): raise ValueError(name)
        elif not v or len(v)>120 or (kind and v not in kind): raise ValueError(name)
        out.append(v)
    d=str(row.get("created",""))
    return out+[d if re.fullmatch(r"\d{4}-\d\d-\d\d",d) else str(datetime.date.today())]
class App(SimpleHTTPRequestHandler):
    def end_headers(self):
        for k,v in [("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","strict-origin-when-cross-origin"),("Cache-Control","no-store")]: self.send_header(k,v)
        super().end_headers()
    def reply(self,code,data):
        body=json.dumps(data).encode()
        self.send_response(code); self.send_header("Content-Type","application/json"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
    def authed(self): return SESSIONS.get(self.headers.get("Authorization",""),0)>time.time()
    def body(self):
        n=int(self.headers.get("Content-Length",0))
        if not 0<n<=200_000: raise ValueError("size")
        return json.loads(self.rfile.read(n))
    def do_HEAD(self): self.send_error(404)
    def do_GET(self):
        if self.path=="/api/data":
            if not self.authed(): return self.reply(401,{})
            with closing(sqlite3.connect(DB)) as c:
                c.row_factory=sqlite3.Row
                return self.reply(200,{m:[dict(r) for r in c.execute(f"SELECT {','.join(f)},created FROM {m} ORDER BY id")] for m,f in SCHEMA.items()})
        if not re.fullmatch(r"/|/index\.html|/assets/[\w-]+\.(js|css)",self.path): return self.send_error(404)
        super().do_GET()
    def do_POST(self):
        ip=self.client_address[0]
        recent=[t for t in FAILS.get(ip,[]) if t>time.time()-300]
        if self.path!="/api/login" or len(recent)>=5: return self.reply(429,{})
        try: ok=hmac.compare_digest(str(self.body()["password"]).encode(),PASSWORD.encode())
        except (ValueError,KeyError,TypeError): ok=False
        if not ok:
            FAILS[ip]=recent+[time.time()]; return self.reply(401,{})
        token=secrets.token_urlsafe(32); SESSIONS[token]=time.time()+8*3600
        self.reply(200,{"token":token})
    def do_PUT(self):
        if not self.authed(): return self.reply(401,{})
        m=self.path.removeprefix("/api/data/")
        try:
            f=SCHEMA[m]; items=self.body()
            if len(items)>500: raise ValueError("rows")
            rows=[clean(f,r) for r in items]
        except (ValueError,KeyError,TypeError,AttributeError): return self.reply(400,{})
        with closing(sqlite3.connect(DB)) as c, c:
            c.execute(f"DELETE FROM {m}")
            c.executemany(f"INSERT INTO {m}({','.join(f)},created) VALUES({','.join('?'*(len(f)+1))})",rows)
            c.execute("INSERT INTO audit(ip,action) VALUES(?,?)",(self.client_address[0],f"save {m}: {len(rows)} rows"))
        self.reply(200,{})
if __name__=="__main__":
    port=int(os.environ.get("PORT",8000)); print(f"http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1",port),functools.partial(App,directory=str(ROOT))).serve_forever()
