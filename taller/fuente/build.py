"""Offline assembly using only the Python standard library."""
from pathlib import Path
import sys,base64,html,hashlib
folder=Path(__file__).resolve().parent
def raw(p):
    return (folder/p).read_text(encoding='utf8')
if __name__=='__main__':
    template=raw('layout.html')
    c=raw('credits.txt')
    for name,suffix in (('HANKEN','hanken-grotesk'),('BRICO','bricolage-grotesque')):
        template=template.replace('!!'+name+'!!',base64.b64encode((folder/(suffix+'.woff2')).read_bytes()).decode('ascii'))
        c+='\n\n'+raw(suffix+'.txt')
    for token,name in (('CSS','studio.css'),('MATH','tins.cjs'),('APP','studio.js')):
        content=raw(name)
        if '</script' in content.lower()or '</style' in content.lower():raise ValueError('Unsafe marker')
        template=template.replace('!!'+token+'!!',content)
    result=template.replace('!!NOTICES!!',html.escape(c,quote=False))
    target=folder/'one-more-dot-crea.html'
    target.write_bytes(result.encode('utf8'))
    print(target.name,target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest())
