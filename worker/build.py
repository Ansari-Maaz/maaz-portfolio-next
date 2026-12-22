from pathlib import Path
import gzip, base64, json, mimetypes
root=Path('.')
data={}
types={'.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.txt':'text/x-component; charset=utf-8','.woff2':'font/woff2','.json':'application/json; charset=utf-8'}
for src in sorted(Path('site-assets').rglob('*')):
 if not src.is_file() or src.is_symlink():continue
 name='/'+src.relative_to('site-assets').as_posix()
 raw=src.read_bytes()
 mime='text/plain; charset=utf-8' if name=='/robots.txt' else types.get(src.suffix,mimetypes.guess_type(name)[0] or 'application/octet-stream')
 zipped=gzip.compress(raw,compresslevel=9,mtime=0)
 comp=len(zipped)+20<len(raw)
 data[name]=[mime,comp,base64.b64encode(zipped if comp else raw).decode('ascii')]
assert '/index.html' in data and '/projects/linkvault/index.html' in data and '/data/github.json' in data
worker=Path('worker/template.mjs').read_text().replace('__PORTFOLIO_ASSETS__',json.dumps(data,separators=(',',':')))
p=Path('dist/server/index.js');p.parent.mkdir(parents=True,exist_ok=True);p.write_text(worker)
print(f'{len(data)} assets; script {p.stat().st_size} bytes; script gzip {len(gzip.compress(worker.encode(),mtime=0))} bytes')
