# Local development server. Sends no-store so edited modules are never served
# from the browser cache. Not part of the game build.
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write('%s\n' % (fmt % args))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--lan']
    lan = '--lan' in sys.argv
    port = int(args[0]) if len(args) > 0 else 8777
    root = args[1] if len(args) > 1 else '.'
    handler = partial(NoCacheHandler, directory=root)

    # Localhost only by default. --lan opens it to the rest of the network so
    # a phone on the same wifi can load it, which also means anything else on
    # that network can read whatever is under `root`.
    host = '0.0.0.0' if lan else '127.0.0.1'
    if lan:
        import socket
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 1))
        print(f'serving {root} to this network on http://{s.getsockname()[0]}:{port}')
        s.close()
    else:
        print(f'serving {root} on http://localhost:{port}')
    ThreadingHTTPServer((host, port), handler).serve_forever()
