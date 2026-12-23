from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Viewer(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory='/web')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


ThreadingHTTPServer(('', 8000), Viewer).serve_forever()
