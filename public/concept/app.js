const get=s=>document.querySelector(s)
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
    const picture=button.querySelector('img');if(distance<=2&&picture.dataset.src&&!picture.hasAttribute('src'))picture.src=picture.dataset.src;const title=picture.alt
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
  else {modal.querySelector('img').src=img.src;modal.querySelector('img').alt=img.alt}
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
