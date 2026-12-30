"""Open the local FrameKit catalog. No third-party packages required."""
import webbrowser
from threading import Timer
from start import Gateway, Server, Quiet, make_server

if __name__ == '__main__':
    origin = 'http://127.0.0.1:8080'
    with make_server('127.0.0.1',8080,Gateway(origin,True),
                     server_class=Server,handler_class=Quiet) as server:
        url = origin+'/hub.html'
        print(url, '· Unesi e-mail u pregledniku. Testni kod će se pojaviti ovdje.',flush=True)
        Timer(.25,webbrowser.open,args=(url,)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
