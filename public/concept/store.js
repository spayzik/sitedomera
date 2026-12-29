(()=>{
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const items=window.materials, num=x=>Number(x).toLocaleString('ru-RU',{maximumFractionDigits:2}),rub=x=>num(x)+' ₽'
const categories=[['derevo','Под дерево','wood'],['bambuk-pod-kamen','Бамбук под камень','bamboo_stone'],['tkan','Под ткань','fabric'],['metall','Металл','metal'],['gibkiy-kamen','Гибкий камень','flexible_stone'],['reyki','Декоративные рейки','slats'],['profili','Профили','profiles'],['kozha','Под кожу','leather'],['soft-touch','Софт-тач','soft'],['shtukaturka','Штукатурка','plaster'],['shelk','Шёлк','silk']]
const query=new URLSearchParams(location.search)
function read(key,initial){try{return JSON.parse(sessionStorage.getItem('decoray.'+key))||initial}catch{return initial}}
function save(key,value){try{sessionStorage.setItem('decoray.'+key,JSON.stringify(value))}catch{}}
let state=read('wall',{id:items[0].id,width:3.6,height:2.7,profile:'dark',light:100})
const campaign=Object.fromEntries([...query].filter(([k])=>/^utm_(medium|source|content|term|campaign)$|^yclid$/.test(k)))
if(Object.keys(campaign).length)save('campaign',campaign)
const find=id=>items.find(x=>x.id===id)
if(!find(state.id))state.id=items[0].id
if(find(query.get('material'))){
 state.id=query.get('material')
 for(const k of ['width','height'])if(+query.get(k)>0&&+query.get(k)<=100)state[k]=+query.get(k)
 if(['none','silver','dark'].includes(query.get('profile')))state.profile=query.get('profile')
 if(query.has('orientation'))state.horizontal=query.get('orientation')==='horizontal'
 save('wall',state)
}
const initial=()=>state.active||query.has('width')?{width:String(state.width),height:String(state.height),horizontal:!!state.horizontal,light:state.light,profile:state.profile}:{}
window.storeWall={initial,seam(r,a,i){
 const x=find(r.material)
 if(!x?.width)return 1
 const width=Number((r.horizontal?r.height:r.width).replace(',','.'))*1000
 const pos=(r.horizontal?i:a)*width
 const join=Math.round(pos/x.width)*x.width
 return join>0&&join<width?Math.abs(join-pos)/width:1
}}
function tool(path,id=state.id){
 const params=new URLSearchParams({material:id})
 if(state.active)Object.entries({width:state.width,height:state.height,orientation:state.horizontal?'horizontal':'vertical',profile:state.profile}).forEach(([k,v])=>params.set(k,v))
 return path+'?'+params
}
function icons(root){
 const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[]
 while(it.nextNode())if(/[↗→←↓]/.test(it.currentNode.data)&&!it.currentNode.parentElement.closest('script,style,textarea,option,svg'))list.push(it.currentNode)
 for(const node of list){
  node.replaceWith(...node.data.split(/([↗→←↓])/).map(ch=>{
   if(!/^[↗→←↓]$/.test(ch))return ch
   const icon=document.createElement('span')
   icon.innerHTML='<svg class="arr" aria-hidden="true" viewBox="0 0 24 24" style="transform:rotate('+({'↗':-45,'→':0,'←':180,'↓':90}[ch])+'deg)"><path d="M3 12h17m-7-7 7 7-7 7" /></svg>'
   return icon.firstChild
  }))
 }
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
window.observeFilm=(movie,button)=>{
 if(movie.dataset.bound)return
 movie.dataset.bound='1'
 let manual=false,visible=false
 function sync(){
  if(!visible||document.hidden||manual||motion.matches)movie.pause()
  else movie.play().catch(()=>{})
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(movie)
 button.onclick=()=>{manual=!movie.paused;if(manual)movie.pause();else movie.play().catch(()=>button.hidden=true)}
 const label=()=>button.textContent=movie.paused?'Смотреть видео':'Пауза'
 movie.onpause=label;movie.onplay=()=>{movie.classList.add('running');label()}
 movie.onerror=()=>{movie.classList.remove('running');button.hidden=true}
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync)
}

function showReviews(host){
 const quotes=[["2026-11-17","Прекрасный материал. Отличная компания, образцы можно посмотреть в полный размер."],["2026-11-11","Панели отличного качества, смотрятся очень красиво. Покупкой довольны!"],["2026-07-29","Все отлично, панели супер, в магазине помогли определиться с выбором."],["2026-11-11","Ребята всегда на связи и готовы помочь"]]
 const list=document.createElement('section')
 list.className='review29'
 list.setAttribute('aria-label','Отзывы покупателей на Авито')
 list.innerHTML='<div class="voices"><span>Авито</span><div><button aria-label="Предыдущий отзыв">←</button><button aria-label="Следующий отзыв">→</button></div></div><div class="quotes" tabindex="0"></div>'
 const track=list.lastElementChild
 for(const [date,quote] of quotes){
  const card=document.createElement('figure')
  card.innerHTML='<figcaption><span aria-label="5 из 5">★★★★★</span><time datetime="'+date+'">'+new Date(date).toLocaleDateString('ru-RU',{year:'numeric',month:'long',day:'numeric'})+'</time></figcaption><blockquote></blockquote>'
  card.lastElementChild.textContent='«'+quote+'»'
  track.append(card)
 }
 list.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  const delta=track.children[1].offsetLeft-track.children[0].offsetLeft
  const max=track.scrollWidth-track.clientWidth
  track.scrollLeft=i?(track.scrollLeft>=max-2?0:track.scrollLeft+delta):(track.scrollLeft<2?max:track.scrollLeft-delta)
 })
 host.after(list)
}
function moveProjects(section,dlg){
 const track=$('.finished',section),cards=all('button',track)
 const controls=document.createElement('div')
 controls.className='project-controls'
 controls.innerHTML='<button aria-label="Предыдущий интерьер">←</button><button></button><button aria-label="Следующий интерьер">→</button>'
 track.before(controls)
 const [prev,toggle,next]=all('button',controls)
 let paused=motion.matches,hover=false,active=false,frame=0,last=0,pos=0,step=0
 function measure(){
  step=cards[1].offsetLeft-cards[0].offsetLeft
  pos=track.scrollLeft
 }
 for(const btn of cards.slice(0,4)){
  const copy=btn.cloneNode(true)
  copy.tabIndex=-1
  copy.setAttribute('aria-hidden','true')
  copy.onclick=btn.onclick
  track.append(copy)
 }
 new ResizeObserver(measure).observe(track)
 function tick(time){
  if(last&&step){
   pos+=Math.min(time-last,60)*.032
   pos%=step*cards.length
   track.scrollLeft=pos
  }
  last=time
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  last=0
  toggle.textContent=paused?'Автопрокрутка':'Пауза'
  toggle.setAttribute('aria-label',paused?'Включить автопрокрутку':'Приостановить автопрокрутку')
  if(active&&!paused&&!hover&&!document.hidden&&!track.matches(':focus-within')&&!dlg.open){
   pos=track.scrollLeft
   frame=requestAnimationFrame(tick)
  }
 }
 function manual(){paused=true;sync()}
 function shift(dir){
  manual()
  const cycle=step*cards.length
  if(!cycle)return
  let from=track.scrollLeft%cycle
  if(dir<0&&from<step*.5)from+=cycle
  track.scrollLeft=from
  track.scrollTo({left:step*(Math.round(from/step)+dir),behavior:motion.matches?'instant':'smooth'})
 }
 prev.onclick=()=>shift(-1)
 next.onclick=()=>shift(1)
 toggle.onclick=()=>{paused=!paused;sync()}
 track.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse';sync()})
 track.addEventListener('pointerleave',()=>{hover=false;sync()})
 track.addEventListener('touchstart',manual,{passive:true})
 track.addEventListener('focusin',sync)
 track.addEventListener('focusout',()=>requestAnimationFrame(sync))
 motion.addEventListener('change',manual)
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()}).observe(track)
 sync()
 return sync
}
function mount(){
 const root=$('#root'),base=root?.dataset.assetBase||'./',page=root?.dataset.path||'/',home=!root
 const local=s=>base+s
 const product=items.find(p=>'/'+p.path===page)
 const route='https://yandex.ru/maps/org/55177309503/',phone='tel:+79774760888',tg='https://t.me/decorayRF'
 const link=(name,url)=>'<a href="'+(/^(https|tel:)/.test(url)?url:local(url))+'">'+name+'</a>'
 const main=[['Проекты','proekty/'],['Примерка','primerka/'],['Шоурум','showroom/'],['Партнёрам','partners/']]
 const more=[['Монтаж и замер','montazh/'],['Доставка и оплата','dostavka/'],['Образцы','obraztsy/'],['Статьи','news/'],['О компании','o-kompanii/'],['Отзывы','otzyvy/'],['Контакты','kontakty/'],['Сотрудничество','partners/']]
 const contacts=[['+7 977 476-08-88',phone],['Telegram',tg],['WhatsApp','https://wa.me/79774760888']]
 const socialIcons=["<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-phone\" aria-hidden=\"true\"><path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"></path></svg>","<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z\" fill=\"currentColor\"></path></svg>","<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\" fill=\"currentColor\"></path></svg>"]
 const socials='<div class="reach29">'+contacts.map(([label,href],i)=>'<a aria-label="'+label+'" title="'+label+'" href="'+href+'">'+socialIcons[i]+'</a>').join('')+'</div>'
 const links=a=>a.map(x=>link(...x)).join('')
 const sample=slug=>local(items.find(p=>p.category===slug&&p.src).src)
 const header=document.createElement('div')
 header.className='mast'
 header.innerHTML=`<a href="${base}" class="wordmark"><svg width="26" height="31" viewBox="0 0 43 48" aria-hidden="true"><path d="M2 46V14L15 5v41M8 46V9l22 16v21M21 46V2l20 16v28M21 12l14 11v23"/></svg>ДЕКОРАЙ</a>
 <button class="choose" aria-expanded="false" aria-controls="shelf">Каталог</button>
 <nav>${links(main)}</nav><div class="operations">${link(...contacts[0])}${link('Рассчитать проект','kalkulyator/')}
 ${socials}<button class="balance" aria-label="Сравнить материалы"><svg viewBox="0 0 24 24"><path d="M5 19V9m7 10V3m7 16V6"/></svg></button>
 <button class="bag" aria-label="Открыть подборку"><svg viewBox="0 0 24 24"><path d="M4 7h16l1 14H3zM8 9V5a4 4 0 0 1 8 0v4"/></svg><sup></sup></button>
 <button class="more" aria-label="Меню" aria-controls="menu29" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M1 8h22M1 16h22"/></svg></button></div>
 <div id="shelf" data-lenis-prevent hidden>${link('Все материалы ↗','catalog/')}${categories.map(([s,n])=>link('<img loading="lazy" alt="" src="'+sample(s)+'">'+n,'catalog/'+s+'/')).join('')}</div>
 <div id="menu29" data-lenis-prevent hidden>${socials}${links([...main,...more,['Дизайнерам','dizayneram/'],['Оптом','opt/'],['Рассчитать проект','kalkulyator/'],...contacts])}<button class="compare-more">Сравнение</button></div>`
 const pin=()=>header.classList.toggle('floating',window.scrollY>32)
 pin()
 window.addEventListener('scroll',pin,{passive:true})
 document.body.prepend(header)
 let opened
 function close(focus){if(!opened)return;$('#'+opened.getAttribute('aria-controls')).hidden=true;opened.ariaExpanded='false';if(focus)opened.focus();opened=null}
 for(const btn of all('button[aria-controls]',header))btn.onclick=()=>{
  const was=opened===btn;close()
  if(!was){opened=btn;btn.ariaExpanded='true';const panel=$('#'+btn.getAttribute('aria-controls'));panel.hidden=false;panel.querySelector('a').focus({preventScroll:true})}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)})
 document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))close()})
 document.addEventListener('focusin',e=>{if(!header.contains(e.target))close()})
 function open(type){
  close()
  const b=$(type==='bag'?'#root .cart-btn':'.atelier .at-count')
  if(b)b.click()
  else location.href=local('catalog/#'+type)
 }
 $('.bag',header).onclick=()=>open('bag')
 $('.balance',header).onclick=$('.compare-more',header).onclick=()=>open('compare')
 const updateCount=()=>{try{$('.bag sup',header).textContent=JSON.parse(localStorage.getItem('domera-cart-v1')||'[]').reduce((n,x)=>n+x.qty,0)||''}catch{}}
 updateCount();addEventListener('pageshow',updateCount)
 document.addEventListener('click',()=>setTimeout(updateCount,180))
 if(['#bag','#compare'].includes(location.hash)&&!home)open(location.hash.slice(1))
 const foot=document.createElement('footer')
 foot.className='end29'
 const logo=$('.wordmark svg',header).outerHTML
 const cookie=home?link('Настройки cookie','privacy/#cookie-settings'):'<button type="button" class="manage29" aria-haspopup="dialog">Настройки cookie</button>'
 foot.innerHTML=`<div class="directory29">
  <div class="about29"><a class="seal29" href="${base}" aria-label="ДЕКОРАЙ — на главную">${logo}</a>
  <p>Архитектурные стеновые панели из бамбукового композита. Премиальные фактуры для современных интерьеров.</p>
  ${link(...contacts[0])}${socials}
  ${link('Канал в Telegram','https://t.me/domerarf')}</div>
  <nav aria-label="Навигация в подвале"><strong>Навигация</strong>${links([['Каталог','catalog/'],main[0],['Монтаж','montazh/'],main[1],['Калькулятор','kalkulyator/'],more[3],more[5],main[3]])}</nav>
  <div class="address29"><strong>Шоурум</strong>${link('Москва, Алтуфьевское ш., 37с1',route)}
  <p>Пн–пт 11:00–20:00, сб 11:00–17:00<br>Вс — выходной</p>
  ${links([['Спланировать визит','showroom/'],more[2],more[1],more[4],more[6],['Дизайнерам','dizayneram/'],['Оптовикам','opt/']])}</div>
 </div>
 <div class="signature29" aria-hidden="true"><span>ДЕКОРАЙ</span></div>
 <div class="legal29"><p>© ${new Date().getFullYear()} ДЕКОРАЙ. Все права защищены.</p>
 <p>ООО «ДОМЭРА» · ИНН 0800039423 · КПП 080001001 · ОГРН 1260800003265</p>
 <nav aria-label="Правовая информация">${link('Политика конфиденциальности','privacy/')}${cookie}${link('Условия приобретения','usloviya-priobreteniya/')}</nav></div>`
 if(!home){
  const settings=()=>$('.cookie-settings-link',root)?.click()
  $('.manage29',foot).onclick=settings
  if(location.hash==='#cookie-settings')settings()
 }
 document.body.append(foot)
 document.getElementById('legal-fallback')?.remove()
 if(home||page==='/proekty/'){
 const section=home?$('#projects'):document.createElement('section')
 if(!home){section.className='wrap';$('#page-content').prepend(section)}
 const works=window.installations
 const scenes=[[0,'Дерево и свет','derevo'],[2,'ТВ-зона','bambuk-pod-kamen'],[5,'Панели и рейки','reyki'],[3,'Вертикальный свет','derevo'],[16,'Камень и дерево','bambuk-pod-kamen'],[6,'Светлый пол и дерево','derevo']]
 section.innerHTML='<div class="pair"><h2>Панели в готовых интерьерах</h2>'+link(home?'Все проекты ↗':'Монтаж в деталях ↗',home?'proekty/':'#works')+'</div><div class="finished">'+scenes.map(([i,name])=>'<button><img loading="lazy" alt="'+works[i].name+'" src="'+local(works[i].src)+'"><b>'+name+' ↗</b></button>').join('')+'</div>'
 const dlg=document.createElement('dialog');dlg.className='big-work';document.body.append(dlg)
 dlg.innerHTML='<button aria-label="Закрыть">×</button><img><h3></h3><div class="choices"><button>Предыдущий</button><button>Следующий</button><a>Похожие материалы</a><a class="action">Хочу похожий интерьер</a></div>'
 let idx=0
 function show(i){
  idx=(i+scenes.length)%scenes.length
  const [k,,slug]=scenes[idx],{src,name}=works[k]
  $('img',dlg).src=local(src);$('h3',dlg).textContent=$('img',dlg).alt=name
  $('a',dlg).href=local('catalog/'+slug+'/')
  $('.action',dlg).href=tg+'?text='+encodeURIComponent('Хочу похожий интерьер. '+name+' '+new URL(local(src),location.href))
  if(!dlg.open)dlg.showModal()
  syncProjects()
 }
 all('.finished button',section).forEach((btn,i)=>btn.onclick=()=>show(i))
 const syncProjects=moveProjects(section,dlg)
 dlg.addEventListener('close',syncProjects)
 all('button',dlg).forEach((btn,i)=>btn.onclick=()=>i?show(idx+(i===1?-1:1)):dlg.close())
 dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)}
 }
 if(home){
 const photos=all('.visit-photos a')
 if(photos.length){
  const viewer=document.createElement('dialog')
  viewer.className='big-work visit-viewer'
  viewer.setAttribute('aria-label','Фото шоурума')
  viewer.innerHTML='<button aria-label="Закрыть">×</button><img alt=""><div><button aria-label="Предыдущее фото">←</button><span aria-live="polite"></span><button aria-label="Следующее фото">→</button></div>'
  document.body.append(viewer)
  let current=0
  function displayPhoto(i){
   current=(i+photos.length)%photos.length
   const image=$('img',viewer)
   image.src=photos[current].href
   image.alt=$('img',photos[current]).alt
   $('span',viewer).textContent=image.alt
   if(!viewer.open)viewer.showModal()
  }
  photos.forEach((a,i)=>a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   displayPhoto(i)
  })
  $('button',viewer).onclick=()=>viewer.close()
  $('div button',viewer).onclick=()=>displayPhoto(current-1)
  $('div button:last-child',viewer).onclick=()=>displayPhoto(current+1)
  viewer.onkeydown=e=>{
   if(e.key==='ArrowRight')displayPhoto(current+1)
   if(e.key==='ArrowLeft')displayPhoto(current-1)
  }
 }
 const v=$('.reel video');if(!motion.matches)v.autoplay=true
 v.onended=()=>{if(!motion.matches){v.currentTime=4;v.play().catch(()=>{})}}
 observeFilm(v,$('.pause'))
 const minimum=x=>Math.min(...x.map(p=>Math.round(p.price*1e6/(p.width*p.length))))
 $('#minimum').textContent='От '+rub(minimum(items.filter(p=>p.sheet&&p.category!=='gibkiy-kamen')))+'/м²'
 $('.swatch-grid').innerHTML=categories.slice(0,7).map(([s,n],i)=>{
  const group=items.filter(x=>x.category===s),sheets=group.filter(x=>x.sheet)
  const price=sheets.length?rub(minimum(sheets))+'/м²':rub(Math.min(...group.map(x=>x.price)))+'/шт.'
  const image=['rooms/studio-oak.webp','rooms/studio-stone.webp','rooms/interior-fabric.webp','rooms/reference-jspj4080.webp','hero/collection-flexible_stone-mobile.webp','hero/collection-slats-mobile.webp','hero/collection-profiles-mobile.webp'][i]
  return link('<img loading="lazy" alt="" src="catalog/'+image+'"><span>'+n+' ↗</span><small>'+group.length+' в каталоге · от '+price+'</small>','catalog/'+s+'/')
 }).join('')
 wall()
 }else{
 const film=$('.catalog-motion')
 if(film)observeFilm(film,$('.motion-toggle'))
 inside(root,product,base)
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin)return
  const url=new URL(a.href)
  if(/\/(primerka|kalkulyator)\/$/.test(url.pathname)&&(url.searchParams.has('material')||(product||find(state.id)).sheet&&(state.active||product))){
   const id=url.searchParams.get('material')||product?.id||state.id
   if(find(id)?.sheet)for(const [k,v] of new URL(tool(url.pathname,id),location.href).searchParams)if(!url.searchParams.has(k))url.searchParams.set(k,v)
  }
  if(url.pathname!==location.pathname)for(const [k,v] of Object.entries(read('campaign',{})))if(!url.searchParams.has(k))url.searchParams.set(k,v)
  if(a.href!==url.href)a.href=url
 },true)
 if(home||page==='/otzyvy/'){
  const host=home?$('#reviews'):$('.reviews-head')
  if(host)showReviews(host)
 }
 if(home)icons(document.body);else [header,foot,...all('.at-cover,.at-workbench,.at-look,.wrap')].forEach(icons)
}
function wall(){
 const {rooms,paint,layout,make}=wallEngine
 const selected=['C807601-36','8418-P','671-A227','JSPJ4080'].map(s=>items.find(x=>(x.sku||x.name)===s))
 if(find(state.id)?.sheet&&!selected.includes(find(state.id)))selected.push(find(state.id))
 if(!selected.includes(find(state.id)))state.id=selected[0].id
 for(const p of items)if(p.sheet&&p.width&&p.length&&p.price&&p.src&&!selected.includes(p))selected.push(p)
 const rail=$('.samples'),arrows=all('.sample-rail>button')
 const edges=()=>{
  arrows[0].disabled=rail.scrollLeft<1
  arrows[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1
 }
 arrows.forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(i?1:-1)*rail.clientWidth*.85}))
 rail.addEventListener('scroll',edges,{passive:true})
 new ResizeObserver(edges).observe(rail)
 const canvas=$('.studio29 canvas'),ctx=canvas.getContext('2d'),texture=$('.studio29 img'),buffer=document.createElement('canvas')
 buffer.width=canvas.width;buffer.height=canvas.height
 const room=new Image();room.src='catalog/rooms/interior-bedroom.webp'
 const buttons=selected.map(x=>{
  const b=document.createElement('button');b.title=x.name;b.innerHTML='<img loading="lazy" src="'+x.src+'" alt="'+x.name+'">'
  b.firstChild.onload=()=>{if(state.id===x.id)render()}
  b.onclick=()=>{state.id=x.id;update()}
  rail.append(b);return b
 })
 let mode=0,frame
 const modes=all('.modes button')
 modes.forEach((b,i)=>b.onclick=()=>{mode=i;render()})
 $('#show-joint').onclick=()=>modes[2].click()
 function render(){
  const p=find(state.id)
  modes.forEach((b,i)=>b.ariaPressed=String(i===mode))
  canvas.hidden=mode===1;texture.hidden=mode!==1
  $('.studio29 span').textContent=['Визуализация','Фактура','Схема стыка'][mode]
  cancelAnimationFrame(frame)
  if(mode===1){texture.src=p.src;return}
  // The renderer caches pixel data by image identity. Each button owns one immutable source.
  const sample=buttons[selected.indexOf(p)].firstChild
  sample.loading="eager"
  if(!sample.naturalWidth||!room.naturalWidth)return
  frame=requestAnimationFrame(()=>{
   const {width:w,height:h}=canvas
   if(mode===2){
    for(let i=0;i<2;i++)ctx.drawImage(sample,i*w/2,0,w/2,h)
    const grad=ctx.createLinearGradient(w/2-4,0,w/2+4,0)
    grad.addColorStop(0,'#2c221b');grad.addColorStop(.55,state.profile==='silver'?'#fffcf4':'#58534e');grad.addColorStop(1,state.profile==='silver'?'#8a847a':'#171614')
    ctx.fillStyle=grad;const width=state.profile==='none'?1:8;ctx.fillRect((w-width)/2,0,width,h)
   }else{
    ctx.drawImage(room,0,0,w,h)
    paint(ctx,buffer,sample,{...make(p.id,rooms[1].wall,1),profile:state.profile,width:String(state.width),height:String(state.height),horizontal:!!state.horizontal,light:state.light},w,h)
   }
  })
 }
 room.onload=render
 const numbers=all('.dimensions input[type=number]'),sliders=all('.dimensions input[type=range]')
 for(const [i,key] of ['width','height'].entries()){
  numbers[i].value=sliders[i].value=state[key]
  numbers[i].oninput=()=>{if(numbers.some(n=>!n.value||!n.validity.valid)){ $('#estimate').textContent='Укажите размеры от 0,1 до 12 м';$('.wallinfo .choices').hidden=true;return }
    numbers.forEach((n,j)=>{sliders[j].value=n.value;state[['width','height'][j]]=+n.value});update()}
  sliders[i].oninput=()=>{numbers[i].value=sliders[i].value;numbers[i].oninput()}
 }
 $('#joint').value=state.profile;$('#joint').onchange=e=>{state.profile=e.target.value;update()}
 function update(){
  const p=find(state.id),{width:w,height:h}=state
  state.active=true;save('wall',state)
  const panel={kind:'panel',dimensions:{widthMm:p.width,lengthMm:p.length}}
  const count=(w,h)=>layout([{length:String(w),height:String(h)}],'0',panel)
  const cols=count(state.horizontal?h:w,.01),rows=count(.01,state.horizontal?w:h),qty=cols*rows
  const sku=p.sku||p.name,price=rub(qty*p.price)
  buttons.forEach((b,i)=>b.ariaPressed=String(selected[i]===p))
  $('#product-link').textContent=p.name;$('#product-link').href=p.path
  $('.spec').textContent='Артикул '+sku+' · '+p.width+' × '+p.length+' мм'
  $('.quote').textContent=rub(p.price)+' / лист · ≈ '+rub(Math.round(p.price*1e6/(p.width*p.length)))+'/м²'
  $('#estimate').innerHTML='<div>'+num(w*h)+' м² · Листов '+qty+' · Стыков '+(cols+rows-2)+'</div><strong>'+price+'</strong>'+(rows>1?'<small>Рядов '+rows+'. Нужна подрезка без учёта повторного использования обрезков.</small>':'')
  $('.wallinfo .choices').hidden=false
  for(const a of all('[data-tool]'))a.href=tool(a.getAttribute('href').split('?')[0])
  $('.sample-request').href='obraztsy/?material='+p.id
  const info=sku+' · '+num(w)+' × '+num(h)+' м · '+qty+' шт. · '+price
  $('#recap').innerHTML='<img alt="" src="'+p.src+'">'+info
  $('#draft').href='https://t.me/decorayRF?text='+encodeURIComponent('Прошу уточнить расчёт. '+info+'. '+$('#joint').selectedOptions[0].text)
  render()
 }
 update()
}
function inside(root,product,base){
 const page=root.dataset.path
 const path=page.split('/')[1]
 if(product){
  const sample=$('.product-buy-actions a[href*="obraztsy"]')
  if(sample)sample.href=base+'obraztsy/?material='+product.id
  if(product.sheet){
   const fitting=document.createElement('a')
   fitting.className='return-material'
   fitting.textContent='В интерьере'
   fitting.href=base+'primerka/?material='+product.id
   $('.product-gallery')?.append(fitting)
  }
  const buy=$('.material-purchase')
  const qty=$('.product-quantity output')
  if(qty){
   const sum=document.createElement('strong');sum.className='order-total'
   qty.parentElement.after(sum)
   function refresh(){sum.textContent='Итого '+rub(product.price*parseInt(qty.textContent))}
   new MutationObserver(refresh).observe(qty,{childList:true,characterData:true,subtree:true});refresh()
  }
  if(buy&&product.sheet){
   const spec=document.createElement('p');spec.className='measure'
   spec.textContent=product.width+' × '+product.length+' мм · '+(product.thickness?product.thickness+' мм · ':'')+num(product.width*product.length/1e6)+' м² в листе'
   $('h1',buy)?.after(spec)
  }
 }
 if(path==='primerka'||path==='kalkulyator'){
  const zone=path==='primerka'
  const back=document.createElement('a');back.className='return-material'
  const sync=()=>{
   const inputs=zone?all('input[inputmode=decimal]',root):[$('[aria-label="Ширина стены 1"]',root),$('[aria-label="Высота стены 1"]',root)]
   const [w,h]=inputs.map(i=>Number(i?.value.replace(',','.')))
   if(w>0&&h>0&&w<=100&&h<=100){state.width=w;state.height=h;state.active=true}
   if(zone){
    const select=all('select',root);const a=select.find(s=>s.querySelector('[value=horizontal]')),b=select.find(s=>s.querySelector('[value=silver]'))
    if(a)state.horizontal=a.value==='horizontal'
    if(b)state.profile=b.value
    state.light=Number($('input[min="55"]',root)?.value||100)
   }
   const name=zone?$('.fitting-swatches [aria-pressed=true]')?.title:$('#calculator-material')?.textContent.trim()
   const selected=items.find(p=>p.name===name)
   if(selected){state.id=selected.id;back.hidden=false}
   const item=find(state.id)
   back.href=base+item.path;back.textContent='К материалу · '+item.name
   save('wall',state)
  }
  const title=$('.at-workbench>div')
  if(title){title.append(back);back.hidden=!query.has('material');back.href=base+find(state.id).path;back.textContent='К материалу · '+find(state.id).name}
  root.addEventListener('change',sync);root.addEventListener('input',sync)
  root.addEventListener('click',()=>setTimeout(sync,80))
 }
 if(path==='obraztsy'&&query.has('material')){
  const p=find(query.get('material'));if(p){
   const a=document.createElement('a');a.textContent='Запросить образец · '+p.name
   a.href='https://t.me/decorayRF?text='+encodeURIComponent('Хочу посмотреть образец '+(p.sku||p.name));a.className='action';$('.at-copy')?.append(a)
  }
 }
 if(['opt','dizayneram'].includes(path)){
  const opt=path==='opt'
  const form=document.createElement('section');form.className='wrap brief'
  form.innerHTML='<h2>'+(opt?'Комплектация объекта':'Спецификация проекта')+'</h2><label>Город<input maxlength="60"></label><label>Тип объекта<input maxlength="80"></label><label>'+(opt?'Объём, м²':'Фактуры и артикулы')+'<input maxlength="100"></label><button class="action">Скопировать запрос</button><a href="https://t.me/decorayRF">Перейти в Telegram</a><p role="status">Вставьте запрос в чат с менеджером. Контакты можно указать в переписке.</p>'
  $('#page-content').prepend(form)
  $('button',form).onclick=async()=>{
   const text=[opt?'Интересуют оптовые условия':'Подбираю материалы для проекта',...all('input',form).filter(x=>x.value.trim()).map(x=>x.parentElement.textContent+' — '+x.value)].join('\n')
   try{await navigator.clipboard.writeText(text);$('p',form).textContent='Текст скопирован. Вставьте его в переписку с менеджером.'}catch{$('p',form).textContent=text}
  }
 }
 function update(){
  for(const card of all('.commerce-card:not([data-info])',root)){
   card.dataset.info='1'
   const p=find(card.getAttribute('aria-labelledby')?.slice(9))
   if(p?.thickness){const line=document.createElement('span');line.textContent=p.thickness+' мм';$('.commerce-card-meta',card)?.append(line)}
   const img=$('.commerce-card-sample img',card);if(img&&p)img.alt=p.name
  }
 }
 new MutationObserver(update).observe(root,{childList:true,subtree:true});update()
}
function previewNotice(){
 const key='dekoray-preview-notice-v1'
 try{
  const consent=localStorage.getItem('domera-analytics-consent-v1')
  if(consent==='rejected')return
  const views=Number(sessionStorage.getItem('preview-views'))||0
  sessionStorage.setItem('preview-views',String(views+1))
  if(localStorage.getItem(key)==='seen')return
 }catch{}
 const notice=document.createElement('aside')
 notice.className='preview-notice'
 notice.setAttribute('aria-label','Cookie и статистика')
 notice.innerHTML='<span>Сайт сохраняет подборку и настройки в браузере. На Preview просмотры считаются только в этой вкладке, без Яндекс.Метрики.</span><button type="button">ОК</button>'
 $('button',notice).onclick=()=>{
  try{localStorage.setItem(key,'seen')}catch{}
  notice.remove()
 }
 document.body.append(notice)
}
function start(){
 previewNotice()
 if(!document.querySelector('#root')||document.querySelector('.at-next'))mount()
 else window.addEventListener('store-layout',mount,{once:true})
}
// Inner pages load this script from the head, sometimes before the body arrives.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
else start()
})()