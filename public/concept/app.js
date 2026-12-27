const get = s=>document.querySelector(s)
const menus=[...document.querySelectorAll('header details')]
function closeOther(target){
  for(const menu of menus) if(!menu.contains(target)) menu.open=false
}
document.addEventListener('click',e=>closeOther(e.target))
document.addEventListener('focusin',e=>closeOther(e.target))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    menus.find(m=>m.open)?.querySelector('summary').focus()
    closeOther(null)
  }
})

const drawer=get('#drawer')
get('#menu').onclick=()=>drawer.showModal()
drawer.onclick=()=>drawer.close()


const video = get('.screen video')
const play = get('.play-film')
const playLabel = () => {
  play.textContent = video.paused ? 'Смотреть видео ▷' : 'Пауза Ⅱ'
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
video.muted=true
video.addEventListener('play',playLabel)
video.addEventListener('ended',()=>{
  video.currentTime=4
  if(!reducedMotion.matches)video.play().catch(playLabel)
})
if(!reducedMotion.matches)video.play().catch(playLabel)
video.addEventListener('pause',playLabel)
play.addEventListener('click',async () => {
  if (!video.paused) {
    video.pause()
    return
  }
  try {
    await video.play()
  } catch {
    play.textContent = 'Видео недоступно'
  }
})

const finishes = [...document.querySelectorAll('.finish-choice')]
const rooms=document.querySelectorAll('.room-view img')
const stories=document.querySelectorAll('.room-story')
const inspectGrain=get('.inspect-grain')
const detail=get('.texture-detail')
function showTexture(open){
  const sample=finishes.find(button=>button.getAttribute('aria-pressed')==='true')
  if(open){
    detail.src=sample.querySelector('img').src
    detail.alt='Образец из каталога · '+get('.room-story:not([hidden]) a').textContent.replace(' ↗','')
    if(!reducedMotion.matches)detail.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'})
  }
  detail.hidden=!open
  get('.render-tag').textContent=open?'Образец':'Визуализация'
  inspectGrain.textContent=open?'В интерьер ↩':'Фактура крупно ＋'
}
inspectGrain.onclick=()=>showTexture(detail.hidden)
finishes.forEach((item,index)=>item.onclick=()=>{
  finishes.forEach((option,i)=>{
    option.setAttribute('aria-pressed',String(i===index))
    rooms[i].hidden=stories[i].hidden=i!==index
  })
  if(!detail.hidden)showTexture(true)
  get('.finish-link').href=item.dataset.link
  get('.finish-link').textContent='Каталог · '+item.childNodes[1].textContent+' ↗'
  if(!reducedMotion.matches) rooms[index].animate([{opacity:.3,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:680})
})
const gallery=get('.installation-gallery'),modal=get('.enlarge')
const cards=[...gallery.children], movie=modal.querySelector('video')
const [prev,next]=document.querySelectorAll('.installation-carousel-nav button')
const [closeView,back,forward]=modal.querySelectorAll('button')
let current=0,start=null,swiped=-Infinity
function select(index){
  current=(index+cards.length)%cards.length
  cards.forEach((card,i)=>{
    const offset=(i-current+cards.length+21)%cards.length-21
    const distance=Math.abs(offset)
    card.hidden=distance>2
    card.dataset.current=String(!distance)
    card.style.setProperty('--offset',offset)
    card.style.setProperty('--distance',distance)
    card.style.setProperty('--tilt',-Math.sign(offset)*36+'deg')
    card.style.zIndex=cards.length-distance
    const button=card.firstElementChild
    button.tabIndex=distance?-1:0
    const title=button.querySelector('img').alt
    button.ariaLabel=(distance?'Выбрать ':button.dataset.video?'Смотреть видео ':'Открыть фото ')+title
    if(!distance){
      get('.installation-work-caption span').textContent=(i+1)+' / '+cards.length+' · '+(button.dataset.video?'Видео':button.hasAttribute('data-process')?'В процессе монтажа':'Фото')
      get('.installation-work-caption h3').textContent=title
    }
  })
}
function show(){
  const button=cards[current].firstElementChild,img=button.querySelector('img')
  const clip=button.dataset.video
  modal.querySelector('img').hidden=back.hidden=forward.hidden=!!clip
  movie.hidden=!clip
  modal.querySelector('p').textContent=img.alt
  if(!modal.open)modal.showModal()
  if(clip){movie.src=clip;movie.play().catch(()=>{})}
  else modal.querySelector('img').src=img.src
}
function step(n){
  let i=current
  do{i=(i+n+cards.length)%cards.length}while(cards[i].querySelector('[data-video]'))
  select(i);show()
}
cards.forEach((c,i)=>c.firstElementChild.onclick=e=>{
  if(e.detail&&performance.now()-swiped<400)return
  if(i===current)show()
  else{select(i);gallery.focus({preventScroll:true})}
})
prev.onclick=()=>select(current-1)
next.onclick=()=>select(current+1)
back.onclick=()=>step(-1)
forward.onclick=()=>step(1)
closeView.onclick=()=>modal.close()
modal.onclose=()=>{movie.pause();movie.removeAttribute('src');movie.load();gallery.focus({preventScroll:true})}
modal.onclick=e=>{if(e.target===modal)modal.close()}
gallery.onkeydown=modal.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||modal.open&&!movie.hidden)return
  e.preventDefault()
  const n=e.key==='ArrowRight'?1:-1
  if(modal.open)step(n)
  else{select(current+n);gallery.focus({preventScroll:true})}
}
gallery.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
gallery.ontouchcancel=()=>start=null
gallery.ontouchend=e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(dx)>=38&&Math.abs(dx)>Math.abs(dy)){swiped=performance.now();select(current+(dx<0?1:-1))}
}
select(0)
const audiences=document.querySelectorAll('.audience button')
audiences.forEach((b,i)=>b.onclick=()=>audiences.forEach((a,j)=>{
  a.setAttribute('aria-pressed',String(i===j))
  document.querySelectorAll('.offer')[j].hidden=i!==j
}))
if (!reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.animate(
        [{ opacity:.15, transform:'translateY(22px)' }, { opacity:1, transform:'none' }],
        { duration:900, easing:'cubic-bezier(.2,.7,.2,1)' }
      )
      observer.unobserve(entry.target)
    }
  }, { threshold:.15 })
  document.querySelectorAll('.showcase-intro,.finish-desk h2,.finish-choice,.finish-tray,.reading h2,.reading a,.studio h2,.studio-links a,.visit h2').forEach(node => observer.observe(node))
}
