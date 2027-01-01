#!/usr/bin/env python3
import base64,hashlib,hmac,http.server,json,os,socket,subprocess,threading,time
HOST="0.0.0.0"; PORT=int(os.environ.get("PORT","8080")); MAX=100*1024*1024
ALLOW=os.environ.get("ALLOWED_ORIGIN","")
SECRET=os.environ.get("CLAMAV_SCANNER_SECRET","")
REQUESTS={}
def authorized(handler):
 token=handler.headers.get("Authorization","").removeprefix("Bearer ").strip()
 try:
  payload,sig=token.split(".",1)
  expected=hmac.new(SECRET.encode(),payload.encode(),hashlib.sha256).digest()
  supplied=base64.urlsafe_b64decode(sig+"="*((4-len(sig)%4)%4))
  if not SECRET or len(SECRET)<32 or not hmac.compare_digest(expected,supplied): return False
  data=json.loads(base64.urlsafe_b64decode(payload+"="*((4-len(payload)%4)%4)))
  return int(data.get("exp",0))>=int(time.time()) and data.get("origin")==ALLOW and handler.headers.get("Origin")==ALLOW
 except Exception: return False
def daemon():
 subprocess.run(["freshclam"],check=False,timeout=900)
 subprocess.Popen(["clamd","--foreground=true"])
 for _ in range(90):
  try:
   with socket.create_connection(("127.0.0.1",3310),timeout=2): return
  except OSError: time.sleep(1)
 raise RuntimeError("clamd failed to start")
def scan(data):
 with socket.create_connection(("127.0.0.1",3310),timeout=30) as s:
  s.settimeout(180); s.sendall(b"zINSTREAM\0")
  for i in range(0,len(data),65536):
   part=data[i:i+65536]; s.sendall(len(part).to_bytes(4,"big")+part)
  s.sendall((0).to_bytes(4,"big")); chunks=[]
  while True:
   b=s.recv(4096)
   if not b: break
   chunks.append(b)
   if b"\0" in b: break
  return b"".join(chunks).decode("utf-8","replace").strip("\0 ")
class H(http.server.BaseHTTPRequestHandler):
 def common(self):
  self.send_header("Access-Control-Allow-Origin",ALLOW or "null"); self.send_header("Vary","Origin")
  self.send_header("Access-Control-Allow-Methods","POST, OPTIONS, GET"); self.send_header("Access-Control-Allow-Headers","Content-Type, X-File-Name")
  self.send_header("X-Content-Type-Options","nosniff")
 def reply(self,status,obj):
  b=json.dumps(obj).encode(); self.send_response(status); self.common(); self.send_header("Content-Type","application/json"); self.send_header("Content-Length",str(len(b))); self.end_headers(); self.wfile.write(b)
 def do_OPTIONS(self): self.send_response(204); self.common(); self.end_headers()
 def do_GET(self):
  if self.path=="/health": self.reply(200,{"status":"ok","engine":"ClamAV"})
  else: self.reply(404,{"message":"Not found"})
 def do_POST(self):
  if self.path!="/scan": return self.reply(404,{"message":"Not found"})
  if not authorized(self): return self.reply(401,{"message":"A valid short-lived scan token is required."})
  now=time.time(); ip=self.client_address[0]
  recent=[stamp for stamp in REQUESTS.get(ip,[]) if now-stamp<60]
  if len(recent)>=10: return self.reply(429,{"message":"Scan rate limit reached. Try again in a minute."})
  REQUESTS[ip]=recent+[now]
  try:
   n=int(self.headers.get("Content-Length","0"))
   if n<1 or n>MAX: return self.reply(413,{"message":"Upload must be 1 byte to 100 MB."})
   data=self.rfile.read(n)
   if len(data)!=n: return self.reply(400,{"message":"Incomplete upload."})
   out=scan(data); stamp=time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())
   if "FOUND" in out: return self.reply(200,{"status":"infected","engine":"ClamAV","threats":[out.split(":",1)[-1].replace(" FOUND","").strip()],"scannedAt":stamp})
   if "OK" in out: return self.reply(200,{"status":"clean","engine":"ClamAV","message":"No known malware signature was detected.","scannedAt":stamp})
   return self.reply(502,{"message":"Unrecognized ClamAV response."})
  except Exception as e: return self.reply(500,{"message":"Scanner service error: "+str(e)})
 def log_message(self,*args): pass
if __name__=="__main__":
 if not ALLOW or not SECRET or len(SECRET)<32: raise RuntimeError("ALLOWED_ORIGIN and a 32+ character CLAMAV_SCANNER_SECRET are required")
 daemon()
 http.server.ThreadingHTTPServer((HOST,PORT),H).serve_forever()
