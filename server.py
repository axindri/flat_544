from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
import json

class Viewer(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory='/web')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_POST(self):
        if self.path != '/notes' or self.headers.get('Content-Type') != 'application/json':
            return self.send_error(400)
        if self.headers.get('Host') not in ('localhost:4611','127.0.0.1:4611') or self.headers.get('Origin') != 'http://' + self.headers['Host']:
            return self.send_error(403)
        try:
            size = int(self.headers['Content-Length'])
            if not 0 < size <= 16000:
                raise ValueError
            note = json.loads(self.rfile.read(size))
            if not isinstance(note,dict) or not str(note.get('text','')).strip():
                raise ValueError
        except (ValueError,TypeError):
            return self.send_error(400)
        note['created'] = datetime.now(timezone.utc).isoformat()
        key = uuid4().hex[:10]
        with Path('/feedback',key+'.json').open('x') as f:
            json.dump(note,f,ensure_ascii=False,indent=2)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(key.encode())

ThreadingHTTPServer(('',8000),Viewer).serve_forever()
