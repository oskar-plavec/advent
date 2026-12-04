# Local preview server that never lets the browser cache files (so edits always show up).
import http.server, socketserver

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", 8000), NoCache) as httpd:
    print("Otevri http://localhost:8000  (Ctrl+C ukonci)")
    httpd.serve_forever()
