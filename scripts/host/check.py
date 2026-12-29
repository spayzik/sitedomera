"""Offline release invariants. Needs Python 3, beautifulsoup4 and the reviewed input."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from bs4 import BeautifulSoup
import re, json, sys

src,out=map(Path,sys.argv[1:])
def load(root,path):
    return BeautifulSoup((root/path).read_text(),'html.parser')
def checked(condition,message):
    if not condition:raise ValueError(message)
def fields(doc):
    return (doc.title.get_text(),doc.h1.get_text(),doc.select_one('[name=description]')['content'],
            doc.select_one('link[rel=canonical]')['href'],[json.loads(t.string) for t in doc.select('[type="application/ld+json"]')])
for name in ['robots.txt','sitemap.xml','404.html']:
    checked((src/name).read_bytes()==(out/name).read_bytes(),name)
for f in out.rglob('*'):
    checked(not f.is_symlink() and f.suffix not in ['.map','.env','.php','.sqlite','.zip'],f)
    if f.suffix in ('.html','.js'):
        text=f.read_text()
        for marker in ['github.io','/concept/','preview.js','demo.js','dekoray-preview','Preview is read-only','window.previewParams','Демоверсия','PRIVATE KEY']:
            checked(marker not in text,(f,marker))
for name in ['api','generated','legal','partners/account','partners/manage','.htaccess','yml.xml','yml-direct.xml']:
    checked(not (out/name).exists(),name)
urls=re.findall('<loc>([^<]+)',(src/'sitemap.xml').read_text())
checked(len(urls)==len(set(urls))==len(list(out.rglob('index.html'))),'route set')
for url in urls:
    file=urlsplit(url).path[1:]+'index.html'
    old=load(src,file)
    new=load(out,file)
    checked(fields(old)==fields(new) and fields(new)[3]==url and len(new.select('h1'))==1,url)
    checked('noindex' not in new.select_one('[name=robots]')['content'] and not new.select('iframe'),url)
    for sel,attr in [('a[href]','href'),('img[src]','src')]:
        checked({x[attr] for x in old.select(sel)}<={x[attr] for x in new.select(sel)},(url,sel))
    for node in new.select('img[src],script[src],link[rel=stylesheet],video[src]'):
        path=urlsplit(urljoin(url,node.get('src') or node['href'])).path
        checked((out/path[1:]).is_file(),(file,path))
    checked(not new.select('input[name=consent][checked]'),url)
products=json.loads((out/'materials.js').read_text().split('window.materials=')[1])
cards=load(out,'catalog/index.html').select('[data-catalog-product]')
ids=[c['data-catalog-product'] for c in cards]
checked(set(ids)=={p['id'] for p in products} and len(ids)==len(set(ids))==len(products),'catalog')
for row in products:
    product=load(out,row['path']+'index.html')
    schema=next(x for v in fields(product)[4] for x in v['@graph'] if x['@type']=='Product')
    checked(float(schema['offers']['price'])==row['price']>0 and schema['offers']['priceCurrency']=='RUB',row['id'])
for bundle in (out/'assets').glob('app-*.js'):
    text=bundle.read_text()
    for marker in ['114347066','/api/lead','/api/partners','/api/payment','Idempotency-Key','lead_submit','dataLayer','function isAllowedMetrikaCampaign','e!==`accepted`||U===null','webvisor:!1']:
        checked(marker in text,(bundle,marker))
print('PASS',len(urls),'routes',len(ids),'catalog products')
