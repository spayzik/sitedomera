(()=>{
 const root=document.querySelector('#root'),base=root?.dataset.assetBase||'./',reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const drawer=document.querySelector('#drawer')
 const header=document.querySelector('.atelier header,body.editorial-home>header')
 if(header&&drawer){
  const link=(name,url)=>{
   const a=document.createElement('a')
   a.href=base+url;a.textContent=name
   if(location.pathname===a.pathname)a.setAttribute('aria-current','page')
   return a
  }
  header.classList.add('top-shelf')
  const nav=header.querySelector('nav')
  const catalog=link('Каталог','catalog/')
  catalog.className='catalog-direct'
  nav.replaceChildren(...[['Интерьеры','proekty/'],['Примерка','primerka/'],['Монтаж','montazh/'],['Шоурум','showroom/'],['Статьи','news/'],['Партнёрам','partners/']].map(args=>link(...args)))
  const compact = matchMedia('(max-width:1260px)')
  const placeCatalog = () => compact.matches ? nav.before(catalog) : nav.prepend(catalog)
  placeCatalog()
  compact.addEventListener('change',placeCatalog)
  function positionHeader(){
   header.classList.toggle('floating',window.scrollY>48)
  }
  positionHeader()
  window.addEventListener('scroll',positionHeader,{passive:true})
  window.addEventListener('pageshow',positionHeader)
  const menu=header.querySelector('#menu')
  menu.setAttribute('aria-controls','drawer')
  menu.setAttribute('aria-haspopup','dialog')
  const close=drawer.querySelector('button')
  drawer.replaceChildren(close)
  const mark=document.createElement('strong');mark.textContent='ДЕКОРАЙ';drawer.append(mark)
  for(const [name,path] of [['Каталог','catalog/'],['Интерьеры','proekty/'],['Примерка','primerka/'],['Калькулятор','kalkulyator/'],['Образцы','obraztsy/'],['Шоурум','showroom/'],['Статьи','news/'],['Монтаж','montazh/'],['Доставка','dostavka/'],['Партнёрам','partners/'],['О компании','o-kompanii/'],['Отзывы','otzyvy/'],['Контакты','kontakty/']])drawer.append(link(name,path))
  const telegram=document.createElement('a')
  telegram.href='https://t.me/decorayRF';telegram.textContent='Telegram ↗';drawer.append(telegram)
  drawer.addEventListener('close',()=>menu.focus({preventScroll:true}))
 }


 if(drawer){
  drawer.dataset.lenisPrevent=''
  const phone=document.createElement('a')
  phone.href='tel:+79774760888';phone.textContent='+7 977 476-08-88';drawer.append(phone)
  drawer.querySelectorAll('a').forEach((a,i)=>a.style.setProperty('--delay',i*35+'ms'))
  drawer.addEventListener('click',e=>{if(e.target===drawer&&e.clientX>=drawer.getBoundingClientRect().left)e.stopImmediatePropagation()},true)
 }
 const video=document.querySelector('.screen video')
 if(video){
  video.muted=true

  reduced.onchange=()=>{if(reduced.matches)video.pause()}
 }
 function tour(before){
  const block=document.createElement('section')
  block.className='cinema-tour';block.id='tour'
  block.innerHTML='<div class="cinema-frame"><video muted playsinline preload="none" aria-label="Проход по шоуруму к выдвижным панелям"></video><div class="cinema-info"><span>Бамбуковая панель</span><h2></h2></div></div>'
  before.before(block)
  if(location.hash==='#tour')requestAnimationFrame(()=>block.scrollIntoView({behavior:'instant'}))
  const frame=block.firstChild,v=frame.firstChild,info=frame.lastChild
  const skip=document.createElement('button')
  skip.type='button'
  skip.className='tour-skip'
  skip.textContent='Пропустить тур ↓'
  skip.onclick=()=>{
   const next=before.querySelector('h2, h3')||before
   if(!next.hasAttribute('tabindex'))next.tabIndex=-1
   next.focus({preventScroll:true})
   before.scrollIntoView({behavior:'instant',block:'start'})
  }
  frame.append(skip)
  v.poster=base+'showroom/overview.webp';v.src=base+'showroom/room.mp4'
  const load=new IntersectionObserver(([e])=>{if(e.isIntersecting){v.preload='auto';load.disconnect()}},{rootMargin:'900px'})
  load.observe(block)
  let target=0,scheduled=false
  function caption(){
   const n=v.currentTime*24+1
   const i=Math.min(3,Math.max(0,Math.floor((n-68)/60)))
   const delta=n-(98+i*60)
   info.style.opacity=Math.max(0,Math.min(1,(delta+24)/8,((i===3?33:25)-delta)/8))
   const text=['Под дерево','Под металл','Под кожу','Под шёлк'][i]
   if(info.lastChild.textContent!==text)info.lastChild.textContent=text
  }
  function seek(){
   if(!v.readyState||v.seeking||reduced.matches)return
   const t=target*(v.duration-.03)
   if(Math.abs(t-v.currentTime)>.018)v.currentTime=t
  }
  function update(){
   scheduled=false
   if(!block.isConnected){removeEventListener('scroll',queue);removeEventListener('resize',queue);return}
   v.controls=reduced.matches
   if(reduced.matches)return
   const rect=block.getBoundingClientRect()
   target=Math.min(1,Math.max(0,-rect.top/(rect.height-frame.offsetHeight)))
   seek()
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  v.onseeked=()=>{caption();seek()};v.ontimeupdate=caption;v.onloadeddata=seek
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);reduced.addEventListener('change',()=>{v.pause();update()});update()
 }

 const visit=document.querySelector('.visit')
 if(visit)tour(visit)
 function mount(){
  if(!root)return
  const rail=root.querySelector('.at-collections .at-rail'),tabs=root.querySelector('#products .catalog-route-tabs')
  if(rail&&tabs&&!tabs.id){
   tabs.id='materials-list'
   tabs.dataset.lenisPrevent=''
   const toggle=document.createElement('button')
   toggle.className='materials-toggle'
   toggle.type='button'
   toggle.textContent='Материалы'
   toggle.setAttribute('aria-controls',tabs.id)
   toggle.setAttribute('aria-expanded','false')
   toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
   tabs.before(toggle)
   for(const a of tabs.querySelectorAll('a')){
    const photo=Array.from(rail.querySelectorAll('a')).find(b=>b.pathname===a.pathname)?.querySelector('img')
    if(photo)a.style.setProperty('--swatch','url("'+photo.src+'")')
    if(a.pathname===location.pathname)a.setAttribute('aria-current','page')
   }
  }

  const cover=root.querySelector('.at-collections')?.previousElementSibling?.matches('.catalog-page-hero-index')?root.querySelector('.catalog-page-hero-index'):null
  if(cover&&!cover.querySelector('video')){
   const movie=document.createElement('video');movie.muted=true;movie.playsInline=true;movie.loop=true
   movie.className='catalog-motion';movie.src=base+'catalog/materials.mp4';movie.preload='none'
   cover.prepend(movie)
   const btn=document.createElement('button');btn.className='motion-toggle';btn.type='button';cover.append(btn)
   movie.onplay=()=>{movie.classList.add('running');btn.textContent='Пауза Ⅱ'}
   movie.onpause=()=>btn.textContent='Смотреть видео ▷';movie.onpause()
   btn.onclick=()=>movie.paused?movie.play().catch(()=>btn.hidden=true):movie.pause()
   if(!reduced.matches)movie.play().catch(()=>{})
   reduced.addEventListener('change',()=>{if(reduced.matches)movie.pause()})
  }
  if(root.dataset.path==='/showroom/'&&!document.querySelector('.cinema-tour')){
   const lead=document.querySelector('.at-cover')
   if(lead?.nextElementSibling)tour(lead.nextElementSibling)
  }
 }
 if(root){new MutationObserver(mount).observe(root,{childList:true,subtree:true});mount()}
})()
