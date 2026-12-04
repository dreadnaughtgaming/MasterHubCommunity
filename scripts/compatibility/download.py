import json,pathlib,urllib.request,hashlib,concurrent.futures,zipfile,io
root=pathlib.Path('plugin-audit')
def get(e):
 url='https://raw.githubusercontent.com/elgatosf/'+e['repo']+'/'+e['revision']+'/'+e['path']
 b=urllib.request.urlopen(url,timeout=40).read()
 assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==e['sha'], 'Upstream changed: '+url
 out=root/e['repo']/e['path'];out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(b)
 if e['path'].endswith('.streamDeckPlugin'):
  if b[:2]==b'PK':
   z=zipfile.ZipFile(io.BytesIO(b));dest=out.parent/'extracted'
   for n in z.namelist():
    p=pathlib.PurePosixPath(n)
    assert not p.is_absolute() and '..' not in p.parts
   z.extractall(dest)
   return e['path']+': ZIP extracted'
  return e['path']+': '+repr(b[:12])
 return e['path']+': verified'
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 for msg in pool.map(get,json.load(open(pathlib.Path(__file__).with_name('downloads.json')))): print(msg,flush=True)
