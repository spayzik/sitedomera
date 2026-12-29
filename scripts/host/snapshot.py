"""Reacquire only reviewed public files. Stop on change. Never execute remote JS here."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import build_opener, HTTPRedirectHandler
import hashlib, json, sys, time

class SamePath(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        raise RuntimeError('URL changed')

dest=Path(sys.argv[1]).resolve()
if dest.exists() or Path(__file__).resolve().parents[2] in dest.parents:
    raise SystemExit('Choose a new private directory outside the repository')
dest.mkdir(mode=0o700,parents=True)
files=json.loads(Path(__file__).with_name('snapshot.json').read_text())
def fetch(name):
    target=dest/name
    if dest not in target.resolve().parents or target.suffix not in {
        '.html','.css','.js','.webp','.jpg','.png','.woff2','.txt','.xml','.svg','.mp4'
    }:
        raise ValueError(name)
    path=name.removesuffix('index.html')
    with build_opener(SamePath).open('https://xn--80ahdrdyo.xn--p1ai/'+path,timeout=35) as res:
        data=res.read(32*1024*1024)
    if hashlib.sha256(data).hexdigest()!=files[name]:
        raise ValueError(f'Source drift, compare before rebuilding: {name}')
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(data)
    time.sleep(.4)
with ThreadPoolExecutor(3) as pool:
    list(pool.map(fetch,files))
print('Verified',len(files),'files')
