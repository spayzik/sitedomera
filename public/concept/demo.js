(()=>{
/* Demo only. CSP also blocks external connections, forms and payment frames. */
const base = document.querySelector('#root').dataset.assetBase
const live = 'https://декорай.рф'+document.querySelector('#root').dataset.path
const shown = new WeakSet()
const observer = new IntersectionObserver(items=>{
  for (const item of items) if(item.isIntersecting){
    item.target.classList.add('reveal-surface')
    observer.unobserve(item.target)
  }
})
function update() {
  for (const form of document.querySelectorAll('form')) {
    if(!form.querySelector('input[type=tel],input[type=email],input[type=password],.cart-lead-consent') || shown.has(form))continue
    shown.add(form)
    const a = document.createElement('a')
    a.className='preview-contact'
    a.href=live
    a.textContent='Демоверсия · Для отправки перейдите на сайт ДЕКОРАЙ ↗'
    form.prepend(a)
    const shortcuts=document.querySelector('.mast .reach29')
    if(shortcuts)a.after(shortcuts.cloneNode(true))
    for (const field of form.querySelectorAll('input,textarea,button[type=submit]')) field.disabled=true
  }
  for(const item of document.querySelectorAll('.journal-card,.product-sections>section,.site-lead-panel,.partner-grid article,.showroom-gallery-grid>a,.commerce-card-body')){
    if(shown.has(item))continue
    shown.add(item)
    observer.observe(item)
  }
}
document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true)
document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a)return
  const url = new URL(a.href)
  if(url.origin===location.origin && url.hash && url.pathname===new URL(base,location.href).pathname){
    const paths={'#specs':'o-kompanii/','#why':'o-kompanii/','#interiors':'proekty/','#calculator':'kalkulyator/','#installation':'montazh/','#reviews':'otzyvy/','#quiz':'primerka/','#showroom':'showroom/'}
    if(paths[url.hash]){e.preventDefault();location.href=base+paths[url.hash]}
  }
},true)

// Pages only. Never pass stored markup or client data into the preview.
const root=document.getElementById('root')
const route=root.dataset.path
const prefix=root.dataset.assetBase
const motionScript=document.createElement('script')
motionScript.src=prefix+'lenis.js'
document.head.append(motionScript)
const el=(tag,cls,text)=>{
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text)node.textContent=text
  return node
}
function anchor(label,path,cls){
  const a=el('a',cls,label)
  a.href=prefix+path
  return a
}
function photo(src,alt=''){
  const img=el('img')
  img.src=prefix+src
  img.alt=alt
  return img
}
const chrome=el('div','atelier')
chrome.innerHTML="<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs>\n<symbol id=\"arrow\" viewBox=\"0 0 24 24\"><path d=\"M2 12h19m-8-8 8 8-8 8\"/></symbol>\n<symbol id=\"logo\" viewBox=\"0 0 43 48\"><path d=\"M2 46V14L15 5v41M8 46V9l22 16v21M21 46V2l20 16v28M21 12l14 11v23M21 21l4 3v22\"/></symbol>\n</defs></svg>\n<header>\n<a href=\"#home\" class=\"brand\"><svg><use href=\"#logo\"/></svg>ДЕКОРАЙ</a>\n<nav aria-label=\"Основное меню\">\n<details><summary>Каталог</summary><div><a href=\"./catalog/\">Все материалы <svg aria-hidden=\"true\"><use href=\"#arrow\"/></svg></a><a href=\"./catalog/derevo/\">Дерево</a><a href=\"./catalog/tkan/\">Ткань</a><a href=\"./catalog/bambuk-pod-kamen/\">Камень</a><a href=\"./catalog/reyki/\">Рейки</a><a href=\"./catalog/metall/\">Металл</a><a href=\"./catalog/kozha/\">Кожа</a><a href=\"./catalog/soft-touch/\">Софт-тач</a><a href=\"./catalog/shtukaturka/\">Штукатурка</a><a href=\"./catalog/shelk/\">Шёлк</a><a href=\"./catalog/gibkiy-kamen/\">Гибкий камень</a><a href=\"./catalog/profili/\">Профили</a></div></details>\n<details><summary>Покупателям</summary><div><a href=\"./primerka/\">Примерка</a><a href=\"./kalkulyator/\">Калькулятор</a><a href=\"./obraztsy/\">Образцы</a><a href=\"./dostavka/\">Доставка</a><a href=\"./montazh/\">Монтаж</a></div></details>\n<a href=\"./proekty/\">Интерьеры</a><a href=\"./showroom/\">Шоурум</a><a href=\"./partners/\">Партнёрам</a><a href=\"./kontakty/\">Контакты</a>\n</nav>\n<a class=\"phone\" href=\"tel:+79774760888\">+7 977 476-08-88</a>\n<button id=\"menu\" aria-label=\"Открыть меню\"><i></i><i></i></button>\n</header>\n<dialog id=\"drawer\" aria-label=\"Меню\"><button aria-label=\"Закрыть меню\">×</button><a href=\"./catalog/\">Каталог</a><a href=\"#materials\">Коллекции</a><a href=\"./primerka/\">Примерка панелей</a><a href=\"./kalkulyator/\">Калькулятор</a><a href=\"./showroom/\">Шоурум</a><a href=\"./partners/\">Партнёрам</a><a href=\"./montazh/\">Монтаж</a><a href=\"./news/\">Статьи</a><a href=\"./kontakty/\">Контакты</a><a href=\"https://t.me/decorayRF\">Написать в Telegram ↗</a></dialog>"
for(const a of chrome.querySelectorAll('a')){
  const href=a.getAttribute('href')
  if(href.startsWith('./'))a.href=prefix+href.slice(2)
  if(href.startsWith('#'))a.href=prefix+(href==='#home'?'':href)
}
const nav=chrome.querySelector('header')
const drawer=chrome.querySelector('dialog')
const menu=chrome.querySelector('#menu')
const links=chrome.querySelectorAll('details')
menu.onclick=()=>drawer.showModal()
drawer.onclick=e=>{if(e.target.closest('button,a')||e.target===drawer)drawer.close()}
for(const [name,path] of [['Интерьеры','proekty/'],['Отзывы','otzyvy/'],['О компании','o-kompanii/']])drawer.append(anchor(name,path))
function collapse(e){for(const entry of links)if(!entry.contains(e.target))entry.open=false}
document.addEventListener('click',collapse)
document.addEventListener('focusin',collapse)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')for(const entry of links)if(entry.open){
    entry.open=false
    entry.querySelector('summary').focus()
  }
})
const actions=el('div','at-actions')
const compare=el('button','at-count')
compare.setAttribute('aria-label','Сравнение материалов')
compare.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20V10h4v10zM10 20V4h4v16zM16 20V7h4v13z"/></svg><span></span>'
actions.append(compare)
for(const key of ['cart-btn']){
  const original=root.querySelector('.'+key)
  if(!original)continue
  const proxy=el('button','at-'+key)
  proxy.setAttribute('aria-label',original.getAttribute('aria-label'))
  proxy.onclick=()=>root.querySelector('.'+key)?.click()
  function refresh(){
    proxy.innerHTML=original.innerHTML
    proxy.title=original.title
    proxy.setAttribute('aria-label',original.getAttribute('aria-label')||original.title)
  }
  refresh()
  new MutationObserver(refresh).observe(original,{childList:true,subtree:true,characterData:true,attributes:true})
  actions.append(proxy)
}
menu.before(actions)
document.body.prepend(chrome);nav.hidden=true
const hasCatalog=!!root.querySelector('.catalog-page-hero')
const main=root.querySelector('main')
const page=route.split('/')[1]
const covers={
  showroom:['showroom/consultation.jpg','Шоурум в Москве','Алтуфьевское шоссе, 37, стр. 1','Спланировать визит'],
  proekty:['montazh/media/photo-37.webp','Проекты','Монтаж ДЕКОРАЙ','Смотреть проекты'],
  partners:['catalog/rooms/studio-office.webp','Партнёрам','Дизайнерам, дилерам и строительным компаниям','Выбрать формат'],
  opt:['showroom/warehouse-delivery.webp','Панели оптом','Индивидуальные условия для вашего объекта','Узнать условия'],
  dizayneram:['catalog/rooms/studio-oak.webp','Дизайнерам','Образцы и материалы для комплектации интерьера','О сотрудничестве'],
  'o-kompanii':['catalog/rooms/studio-bronze.webp','О ДЕКОРАЙ','Бамбуковые стеновые панели в Москве','О компании'],
  obraztsy:['showroom/detail-3.webp','Образцы','Сравните цвет, рельеф и блеск вживую','Как получить образцы'],
  dostavka:['showroom/warehouse-delivery.webp','Доставка и оплата','Доставка до объекта и самовывоз со склада','Условия доставки'],
  montazh:['catalog/rooms/montage.webp','Монтаж панелей','От подготовки стены до последнего стыка','Как проходит монтаж'],
  news:['showroom/detail-5.webp','Статьи','Материалы, монтаж и идеи для интерьера','Читать статьи'],
  kontakty:['showroom/detail-7.webp','Контакты','Шоурум и склад ДЕКОРАЙ в Москве','Связаться с нами'],
  otzyvy:['showroom/detail-5.webp','Отзывы','ДЕКОРАЙ глазами покупателей','Читать отзывы']
}
const cover=route==='/'+page+'/'&&covers[page]
if(cover){
  const banner=el('section','at-cover')
  const copy=el('div','at-copy')
  const [src,title,subtitle,cta]=cover
  if(page==='proekty')banner.classList.add('built-cover')
  const jump=el('a','at-jump',cta+'  ↓')
  jump.href='#page-content'
  copy.append(el('span',null,subtitle),el('h1',null,title),jump)
  banner.append(photo(src),copy)
  chrome.after(banner)
  document.body.classList.add('at-covered','at-immersive')
}
if(hasCatalog)document.body.classList.add('at-immersive')
function scrollNav(){nav.classList.toggle('opaque',window.scrollY>36)}
scrollNav()
window.addEventListener('scroll',scrollNav,{passive:true})
const rooms=[
 ['Гостиная','studio-stone','bambuk-pod-kamen','Под камень'],
 ['Спальня','studio-linen','tkan','Под ткань'],
 ['Столовая','studio-oak','derevo','Под дерево'],
 ['Кабинет','studio-office','derevo','Под дерево'],
 ['Бронза','studio-bronze','metall','Металл']
]
function lookbook(){
  const area=el('section','at-look')
  const tabs=el('div','at-tabs')
  const scene=el('div','at-scene')
  const shot=el('img')
  const link=el('a')
  scene.append(shot,link)
  for(const [name,src,slug,label] of rooms){
    const btn=el('button',null,name)
    tabs.append(btn)
    btn.onclick=()=>{
      for(const item of tabs.children)item.setAttribute('aria-pressed',String(item===btn))
      shot.src=prefix+'catalog/rooms/'+src+'.webp'
      shot.onload=()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)shot.animate([{opacity:.55,scale:'1.035'},{opacity:1,scale:'1'}],{duration:750,easing:'cubic-bezier(.22,.7,.25,1)'})}
      shot.alt=name+' · интерьерная визуализация'
      link.href=prefix+'catalog/'+slug+'/'
      link.textContent='Похожие фактуры · '+label+' ↗'
    }
  }
  tabs.firstChild.click()
  area.append(tabs,scene)
  return area
}
const panel=el('dialog','at-comparison')
panel.setAttribute('aria-label','Сравнение материалов')
document.body.append(panel)
const storage='dekoray.preview.swatches.v1'
let selected=[]
try{
 const saved=JSON.parse(localStorage.getItem(storage))
 if(Array.isArray(saved))selected=[...new Set(saved.filter(x=>typeof x==='string'))].slice(0,3)
}catch{ /* Private browsing keeps the selection in this tab. */ }
const products=new Map()
const strip=el('button','at-strip')
strip.onclick=()=>compare.click()
document.body.append(strip)
function parseCatalog(doc){
 for(const card of doc.querySelectorAll('.commerce-card')){
  const link=card.querySelector('h3 a')
  const image=card.querySelector('.commerce-card-sample img')
  if(!link||!image)continue
  const path=link.getAttribute('href').replace(/^(?:\.\.\/)+/,'')
  const src=image.getAttribute('src').replace(/^(?:\.\.\/)+/,'')
  if(!path.startsWith('catalog/')||!src.startsWith('catalog/'))continue
  const details=[...card.querySelectorAll('.commerce-card-meta span')].map(n=>n.textContent)
  products.set(path,{path,src,name:link.textContent,details,price:card.querySelector('.commerce-card-price')?.textContent,unit:card.querySelector('.sheet-unit-price')?.textContent})
 }
}
let catalogLoad
async function ensureCatalog(){
 if(!catalogLoad)catalogLoad=fetch(prefix+'catalog/index.html').then(r=>{
   if(!r.ok)throw Error('catalog')
   return r.text()
 }).then(html=>{
   const tmp=el('template')
   tmp.innerHTML=html
   parseCatalog(tmp.content)
   if(!products.size)throw Error('empty')
 }).catch(e=>{catalogLoad=null;throw e})
 return catalogLoad
}
function paintSelection(){
 compare.lastElementChild.textContent=selected.length||""
 strip.hidden=!selected.length
 strip.textContent='Сравнить материалы  ·  '+selected.length+'  ↗'
 for(const btn of document.querySelectorAll('.at-add')){
  const active=selected.includes(btn.dataset.sku)
  btn.setAttribute('aria-pressed',String(active))
  btn.textContent=active?'✓ В сравнении':'+ Сравнить'
 }
}
function toggle(path){
 if(selected.includes(path))selected=selected.filter(p=>p!==path)
 else if(selected.length<3)selected.push(path)
 else {showComparison(true);return}
 try{localStorage.setItem(storage,JSON.stringify(selected))}catch{ /* memory only */ }
 paintSelection()
 if(panel.open)showComparison()
}
function attach(container,path){
 if(!container||container.querySelector('.at-add'))return
 const button=el('button','at-add')
 button.type='button'
 button.dataset.sku=path
 button.onclick=()=>toggle(path)
 container.append(button)
}
function decorate(){
 let added=false
 for(const card of root.querySelectorAll('.commerce-card:not(:has(.at-add))')){
  const link=card.querySelector('h3 a')
  if(!link||!card.querySelector('.commerce-card-sample img'))continue
  const path=link.getAttribute('href').replace(/^(?:\.\.\/)+/,'')
  attach(card,path)
  added=true
 }
 if(added)paintSelection()
}
async function showComparison(full=false){
 const close=el('button','at-close','×')
 close.setAttribute('aria-label','Закрыть сравнение')
 close.onclick=()=>panel.close()
 const list=el('div','at-list')
 const message=el('p',null,full?'Можно сравнить три материала. Уберите один, чтобы добавить другой.':selected.length?'Сравните оттенки, размеры и цены.':'Нажмите «Сравнить» на карточке в каталоге. Можно выбрать до трёх материалов.')
 panel.replaceChildren(close,el('h2',null,'Сравнение материалов'),message,list,anchor('К каталогу ↗','catalog/#products','at-jump'))
 if(!panel.open)panel.showModal()
 if(!selected.length)return
 try{await ensureCatalog()}catch{message.textContent='Не удалось загрузить каталог. Откройте сравнение ещё раз.';return}
 for(const path of selected){
  const product=products.get(path)
  const item=el('article')
  if(product){
    const link=anchor('',path)
    link.append(photo(product.src,product.name),el('strong',null,product.name+' ↗'))
    item.append(link,...product.details.map(v=>el('div',null,v)),el('b',null,product.price),el('div',null,product.unit))
  }else item.append(el('p',null,'Материал недоступен'))
  const clear=el('button',null,'Убрать')
  clear.onclick=()=>toggle(path)
  item.append(clear)
  list.append(item)
 }
}
compare.onclick=()=>showComparison()
panel.onclick=e=>{if(e.target===panel)panel.close()}
paintSelection()
function layout(){
 if(page==='proekty'){const ideas=lookbook();ideas.prepend(el('h2',null,'Визуализации интерьеров'));main.prepend(ideas)}
 if(page==='primerka'||page==='kalkulyator'){
  const fitting=page==='primerka'
  const block=el('div','at-workbench')
  const title=el('div')
  title.append(el('span',null,'ДЕКОРАЙ  /  Инструменты'),el('h1',null,fitting?'Примерка панелей':'Расчёт материалов'),anchor(fitting?'К калькулятору ↗':'Примерить в интерьере ↗',fitting?'kalkulyator/':'primerka/'))
  block.append(title,photo('catalog/rooms/'+(fitting?'studio-office':'studio-oak')+'.webp'))
  main.before(block)
  document.body.classList.add('at-tool')
 }
 if(hasCatalog){
  const rail=el('nav','at-rail')
  rail.setAttribute('aria-label','Коллекции панелей')
  for(const [name,slug,pic] of [['Дерево','derevo','wood'],['Ткань','tkan','fabric'],['Камень','bambuk-pod-kamen','bamboo_stone'],['Рейки','reyki','slats'],['Металл','metall','metal'],['Кожа','kozha','leather'],['Шёлк','shelk','silk'],['Софт-тач','soft-touch','soft'],['Штукатурка','shtukaturka','plaster'],['Гибкий камень','gibkiy-kamen','flexible_stone'],['Профили','profili','profiles']]){
    const a=anchor('','catalog/'+slug+'/')
    const img=photo('catalog/hero/collection-'+pic+'-mobile.webp')
    img.loading='lazy'
    a.append(img,el('span',null,name+' ↗'))
    if(route==='/catalog/'+slug+'/')a.setAttribute('aria-current','page')
    rail.append(a)
  }
  const gallery=el('section','at-collections')
  const caption=el('div')
  caption.append(el('h2',null,'Коллекции'),anchor('Все материалы ↗','catalog/#products'))
  for(const dir of [-1,1]){
    const move=el('button',null,dir===1?'→':'←')
    move.setAttribute('aria-label',dir===1?'Следующие коллекции':'Предыдущие коллекции')
    move.onclick=()=>rail.scrollBy({left:dir*(rail.firstChild.offsetWidth+16)*2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    caption.append(move)
  }
  gallery.append(caption,rail)
  main.querySelector('.catalog-page-hero').after(gallery)
 }
 const purchase=main.querySelector('.material-purchase')
 if(purchase){
   const tools=el('div','at-product-tools')
   if(main.querySelector('.product-gallery img'))attach(tools,route.slice(1))
   const fitting=purchase.querySelector('a[href*="primerka/?material"]');if(fitting)tools.append(anchor('Расчёт','kalkulyator/'+fitting.search))
   purchase.querySelector('.material-description')?.after(tools)
   const sample=main.querySelector('.product-gallery img')
   if(sample){
     const detail=el('button','at-detail','Фактура крупным планом  +')
     detail.setAttribute('aria-pressed','false')
     detail.onclick=()=>{
       const zoom=sample.classList.toggle('at-zoom')
       detail.textContent=zoom?'Вернуть масштаб  −':'Фактура крупным планом  +'
       detail.setAttribute('aria-pressed',String(zoom))
     }
     main.querySelector('.product-gallery').append(detail)
   }
 }
 paintSelection()
 decorate()
 if(page==='news'){
   const surfaces={"derevo":"catalog/approved/pdf2026-p06-r1c2/sample-2026-11.webp","tkan":"catalog/products/671-A227.webp","kozha":"catalog/leather-detail/pdf2026-p11-r1c2-macro-261204-960.webp","bambuk-pod-kamen":"catalog/approved/pdf2026-p15-r1c2/sample-2026-11.webp","soft-touch":"catalog/cards/pdf2026-p17-r1c2.webp","gibkiy-kamen":"catalog/cards/pdf2026-p19-r1c1.webp","shtukaturka":"catalog/2026/previews/p21-r1c1.webp","reyki":"catalog/cards/pdf2026-p23-r1c1.webp","profili":"catalog/2026/previews/p25-r1c1.webp","metall":"catalog/cards/catalog-ad9fce57602f580dd37a.webp","shelk":"catalog/urumchi/27-102.webp"}
   for(const a of main.querySelectorAll('.reading-textures a')){
     const slug=a.pathname.split('/').filter(Boolean).pop()
     const img=a.querySelector('img')
     if(img&&surfaces[slug]){img.removeAttribute('srcset');img.src=prefix+surfaces[slug]}
   }
   const images={
    'kak-vybrat-fakturu':'swatches','kak-rasschitat-paneli':'plan','kak-sravnit-stoimost-otdelki':'office',
    'tv-zona-paneli-i-reyki':'line','bambukovye-paneli-plyusy-i-ogranicheniya':'oak',
    'paneli-mdf-pvh':'linen','paneli-v-vannoy':'bronze','paneli-ili-gibkiy-kamen':'stone',
    'paneli-pod-kamen-ili-keramogranit':'stone','stenovye-paneli-dlya-kommercheskih-pomescheniy':'office',
    'montazh-paneley-poshagovo':'line','kley-dlya-stenovyh-paneley':'swatches'
   }
   for(const img of main.querySelectorAll('.journal-cover img,.reading-cover img')){
    const slug=(img.closest('a')?.pathname||location.pathname).split('/').filter(Boolean).pop()
    if(!images[slug]) continue
    img.removeAttribute('srcset')
    img.src=prefix+'showroom/detail-'+({swatches:6,plan:1,office:9,line:5,oak:4,linen:7,bronze:3,stone:2})[images[slug]]+'.webp'
   }
 }
 const next=el('section','at-next')
 for(const [name,path,src] of [['Примерка','primerka','catalog/rooms/studio-linen'],['Расчёт','kalkulyator','catalog/rooms/studio-bronze'],['Шоурум','showroom','showroom/overview'],['Каталог','catalog','catalog/hero/hero-catalog']].filter(([,p])=>p!==page).slice(0,3)){
   const a=anchor('',path+'/')
   const img=photo(src+'.webp')
   img.loading='lazy'
   a.append(img,el('span',null,name+' ↗'))
   next.append(a)
 }
 root.querySelector('.footer')?.before(next)
 if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
   const headings = new IntersectionObserver(entries => {
     for (const {target,isIntersecting} of entries) {
       if (!isIntersecting) continue
       target.animate([{opacity:.25,transform:'translateY(20px)'},{opacity:1,transform:'none'}],
         {duration:880,easing:'cubic-bezier(.2,.7,.2,1)'})
       headings.unobserve(target)
     }
   },{threshold:.25})
   main.querySelectorAll('h1,h2').forEach(heading=>headings.observe(heading))
 }
}

let pending=false,started=false
function sync(){
 pending=false
 if(!document.documentElement.dataset.ready)return
 if(!started){
   started=true
   layout();window.dispatchEvent(new Event('store-layout'))
 }
 update()
 decorate()
}
new MutationObserver(()=>{
 if(!pending){pending=true;requestAnimationFrame(sync)}
}).observe(root,{childList:true,subtree:true})
window.addEventListener('store-ready',()=>requestAnimationFrame(sync))
window.addEventListener('load',()=>{if(!started)requestAnimationFrame(()=>requestAnimationFrame(sync))})
})()
