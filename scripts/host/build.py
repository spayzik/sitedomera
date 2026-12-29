"""Build only from a reviewed public snapshot. Never copy a webroot recursively."""
import argparse, hashlib, json, re, shutil, subprocess
from pathlib import Path
from urllib.parse import urlsplit

here = Path(__file__).resolve().parent
design = here.parents[1] / 'public/concept'
origin = 'https://xn--80ahdrdyo.xn--p1ai'
args = argparse.ArgumentParser()
args.add_argument('snapshot', type=Path)
args.add_argument('output', type=Path)
opt = args.parse_args()
src, out = opt.snapshot.resolve(), opt.output.resolve()
if out.exists() or src in out.parents or design in out.parents:
    raise SystemExit('Specify an unused output outside snapshot and concept')
manifest = json.loads((here/'snapshot.json').read_text())
for name, digest in manifest.items():
    f = src/name
    if src not in f.resolve().parents or hashlib.sha256(f.read_bytes()).hexdigest()!=digest:
        raise ValueError(f'Unreviewed source change: {name}')
out.mkdir(parents=True)
def write(name,data):
    f=out/name
    f.parent.mkdir(parents=True,exist_ok=True)
    f.write_text(data)
def once(text,old,new):
    if text.count(old)!=1:
        raise ValueError(f'Contract changed: {old[:75]}')
    return text.replace(old,new)

# The consent file is SHA-bound to the service, and /generated is maintained by cron.
# Do not install either from this build.
for name in manifest:
    if name.endswith('.html') and name!='404.html':continue
    if name=='assets/theme-2312.js':continue
    dest=out/name
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src/name,dest)

for folder in ['catalog','montazh','showroom','fonts']:
    for f in (design/folder).rglob('*'):
        if f.suffix not in {'.webp','.jpg','.png','.woff2','.mp4'}:continue
        dst=out/f.relative_to(design)
        if not dst.exists():
            dst.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(f,dst)
for name in ['cinema.js','cinema.css','store.css','store.js','layout.js','app.js','lenis.js',
             'lenis-LICENSE.txt','wall-engine.js','materials.js','works.js','light.css','style.css',
             'interior.css','living-reveal.jpg','living-reveal.mp4','skeleton29.js','fonts/fonts.css']:
    shutil.copyfile(design/name,out/name)

privacy=[
 ('Если счётчик настроен, Метрика загружается автоматически, если вы её не отключили. Кнопка «ОК» закрывает уведомление.',
  'Метрика загружается только после выбора «Принять». При отказе она не загружается.'),
 ('После выбора «Принять» в настройках включаются карта кликов и Вебвизор. При включённом Вебвизоре сервис может записывать действия на странице.',
  'После согласия включается карта кликов. Запись визитов Вебвизором отключена.'),
 ('Браузер загружает эти блоки автоматически при приближении к области просмотра.',
  'Браузер загружает эти блоки только после нажатия «Загрузить виджет Яндекса».'),
 ('Яндекс Метрика собирает статистику сайта и может записывать действия на страницах после вашего согласия.',
  'После вашего согласия Яндекс Метрика собирает статистику посещений и кликов. Запись визитов отключена.')
]
def policy(s):
    for old,new in privacy:s=s.replace(old,new)
    return s

# Keep the deployed app, its imports, forms, receipt checks, event names and stock parsers.
# Gate the existing initializer itself, including programmatic checkout calls.
def adapt(s):
    s=policy(s)
    for old,new in [
        # A second submit in the same event loop precedes the React state update.
        # Guard the complete attribution + POST path, and allow retry after errors.
        ('function es({base:e,initial:t}){',
         'function es({base:e,initial:t}){const sendingPartner=(0,I.useRef)(false);'),
        ('if(e.preventDefault(),g||typeof i!=`object`)return;let t=e.currentTarget,r=new FormData(t);_(!0)',
         'if(e.preventDefault(),g||sendingPartner.current||typeof i!=`object`)return;let t=e.currentTarget,r=new FormData(t);sendingPartner.current=true;_(!0)'),
        ('}catch(e){p(Ae(e))}finally{_(!1)}',
         '}catch(e){p(Ae(e))}finally{sendingPartner.current=false;_(!1)}'),
        ('function fr({endpoint:e,terms:t,fields:n,attempt:r,loading:i=!1}){',
         'function fr({endpoint:e,terms:t,fields:n,attempt:r,loading:i=!1}){const {consent:adConsent}=wr();'),
        ('()=>{t!=null&&t.marketingAttribution&&_n().then(e=>{y.current=e})},[t==null?void 0:t.marketingAttribution]',
         '()=>{let active=true;y.current=void 0;if(t?.marketingAttribution&&adConsent==="accepted")_n().then(e=>{if(active)y.current=e});return()=>{active=false}},[adConsent,t?.marketingAttribution]'),
        ('function Mr({base:e}){return', 'function Mr({base:e}){const inquiry=window.pageInquiry(ar()?.terms);return'),
        ('(mr,{fields:{intent:`consultation`,context:``}})', '(mr,{fields:inquiry})'),
        ('id:`site-lead-heading`,children:`Обсудим ваш проект`','id:`site-lead-heading`,children:window.inquiryTitle(inquiry)'),
        ('if(e===`rejected`||U===null','if(e!==`accepted`||U===null'),
        ('webvisor:Rt&&e===`accepted`','webvisor:!1'),
        ('try{if(localStorage.getItem(`dekoray-notice-v1`))return}catch{}s(!0)','s(!0)'),
        ('Сайт сохраняет корзину и настройки. Яндекс.Метрика автоматически собирает статистику посещений и использует cookie. Отключить её можно внизу сайта в разделе «Настройки cookie».',
         'Корзина работает без аналитики. Разрешить Яндекс Метрике собирать статистику посещений и кликов с помощью cookie?'),
        ('(0,L.jsx)(`div`,{className:`analytics-choices`,children:(0,L.jsx)(`button`,{type:`button`,onClick:()=>{s(!1);try{localStorage.setItem(`dekoray-notice-v1`,`seen`)}catch{}},children:`ОК`})})',
         '(0,L.jsx)(Dr,{choose:n,consent:t})'),
        ('function pa({src:e,title:t,height:n}){let[r,i]=(0,I.useState)(!0)',
         'function pa({src:e,title:t,height:n}){let[r,i]=(0,I.useState)(!1)'),
        ('let a=t,o=n,[s,c]=(0,I.useState)(Kr)',
         '(0,I.useEffect)(()=>{document.documentElement.dataset.ready="1";window.dispatchEvent(new Event("store-ready"))},[]);let a=t,o=n,[s,c]=(0,I.useState)(Kr)'),
        ('...t[0],material:e','...t[0],material:e,...window.wallParams()'),
        ('f([{id:0,...hi(n)}])','f([{id:0,...hi(n)}]);if(window.wallParams().width){b("0");C(true)}'),
        ('gi(d,y,u)','gi(window.wallParams().horizontal?d.map(t=>({...t,length:t.height,height:t.length})):d,y,u)'),
        ('По вертикальной раскладке','По выбранной раскладке'),
        ('r([ta(N.material,[])]','r([{...ta(N.material,[]),...window.wallParams()}]'),
        ('r([ta(N.material,$i[e].wall,e)]','r([{...ta(N.material,$i[e].wall,e),...window.wallParams()}]'),
        ('f=Math.abs(a-.5),p=r.profile','f=window.storeWall?.seam(r,a,i)??Math.abs(a-.5),p=r.profile')
    ]:s=once(s,old,new)
    return once(s,r'window.location.pathname.replace(/^\/dekoray-preview(?=\/)/,``)','window.location.pathname')

# Version every linked module together, including the back-import from the cart.
version=hashlib.sha256(b''.join((here/f).read_bytes() for f in ('build.py','snapshot.json','shop.js','shop.css'))).hexdigest()[:12]
modules=[p for p in (out/'assets').glob('*-notice29.js')]
if not modules:raise ValueError('Missing app')
def versioned(s):return s.replace('-notice29.js',f'-shop-{version}.js')
for f in modules:
    text=f.read_text()
    if f.name.startswith('app-'):text=adapt(text)
    dest=f.with_name(versioned(f.name))
    dest.write_text(versioned(text))
    subprocess.run(['node','--check',str(dest)],check=True)
    f.unlink() # only the unreferenced copy in this newly created build directory

home=(design/'index.html').read_text().split('<main>')[1].split('</main>')[0]
home=home[:home.index('<section class="wrap pair" id="reviews">')]+home[home.index('<section class="wrap teams"'):]
home=home.replace('<h1>','<p class="intro-title">').replace('</h1>','</p>')
# Retain the original canonical h1, full technical content, quiz and lead panel.
home='<div class="home29" id="home">'+home+'</div>'
write('store.css',(out/'store.css').read_text().replace('.home29 h1','.home29 .intro-title').replace('.opening h1','.opening .intro-title')+'\n'+(here/'shop.css').read_text())
write('assets/shop.js',(here/'shop.js').read_text())
# Use the common layout without the Pages-only swatch review excerpts or notice.

write('store.js',re.sub(r'function showReviews\(host\).*?(?=function moveProjects)', '',re.sub(
    r" if\(!document.documentElement.hasAttribute\('data-shop'\).*?\n \}",'',(out/'store.js').read_text(),flags=re.S),flags=re.S))
write('store.js',once((out/'store.js').read_text()
    .replace("Включить автопрокрутку","Автопрокрутка · включить")
    .replace("Приостановить автопрокрутку","Пауза · приостановить автопрокрутку"),
    "document.documentElement.hasAttribute('data-shop')?'domera-cart-v1':'dekoray-preview-cart-v1'",
    "'domera-cart-v1'"))
for sheet in ['store.css','interior.css']:
    write(sheet,''.join(line for line in (out/sheet).read_text().splitlines(True)
           if not any(marker in line for marker in ('.preview-notice','.preview-contact','.test-result'))))
for item in re.findall('<loc>([^<]+)',(src/'sitemap.xml').read_text()):
    path=urlsplit(item).path
    name=path[1:]+'index.html'
    if item!=origin+path or name not in manifest:raise ValueError(item)
    s=versioned(policy((src/name).read_text()))
    s=once(s,'<html lang="ru">','<html lang="ru" data-shop data-theme="light">')
    s=re.sub(r'<script[^>]+(?:theme-2312|skeleton29)\.js[^>]*></script>','',s)
    s=re.sub(r'<iframe src="([^"]+)"[^>]*></iframe>',r'<div class="map-preview-placeholder" data-embed="\1"><button class="btn btn-outline interactive" type="button">Загрузить виджет Яндекса</button><a href="https://yandex.ru/maps/org/55177309503/">Открыть на Яндекс Картах</a></div>',s)
    styles=['light','interior','cinema','store']
    scripts=['materials','works','store','skeleton29','cinema']
    if path=='/':
        styles.insert(0,'style')
        scripts=['lenis','wall-engine']+scripts+['app']
        s=once(s,'<body>','<body class="landing">'+home)
    else:scripts.append('layout')
    tags=f'<meta name="referrer" content="strict-origin"><script src="/assets/shop.js?v={version}"></script>'
    tags+=''.join(f'<link rel="stylesheet" href="/{x}.css?v={version}">' for x in styles)
    tags+=''.join(f'<script defer src="/{x}.js?v={version}"></script>' for x in scripts)
    if path=='/':tags+='<link rel="preload" href="/living-reveal.jpg" as="image" fetchpriority="high">'
    s=once(s,'</head>',tags+'</head>')
    if any(v in s for v in ['github.io','/concept/','demo.js','preview.js','noindex','<iframe']):raise ValueError(name)
    write(name,s)
print('Host-A candidate',version,'HTML',len(list(out.rglob('index.html'))))
