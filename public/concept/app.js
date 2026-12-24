const get = s=>document.querySelector(s)
const header=get('header')
const menus=[...document.querySelectorAll('details')]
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
const stick=()=>header.classList.toggle('solid',scrollY>45)
window.addEventListener('scroll',stick,{passive:true})
stick()
const drawer=get('#drawer')
get('#menu').onclick=()=>drawer.showModal()
drawer.onclick=e=>{if(e.target===drawer||e.target.closest('button,a'))drawer.close()}
const video=get('video')
const play=get('#play')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let requested=!motion.matches
let visible=true
function control(){
  if(requested&&visible&&!document.hidden&&!drawer.open){
    video.play().catch(()=>{play.hidden=false})
  }else video.pause()
}
video.onplaying=()=>{
  video.classList.add('ready')
  play.textContent='Ⅱ'
  play.setAttribute('aria-label','Приостановить видео')
}
video.onpause=()=>{
  play.textContent='▶'
  play.setAttribute('aria-label','Смотреть видео')
}
play.onclick=()=>{requested=video.paused;control()}
motion.onchange=()=>{requested=!motion.matches;control()}
drawer.addEventListener('toggle',control)
document.addEventListener('visibilitychange',control)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;control()}).observe(get('#home'))
const choice=get('#selected')
const buttons=[...document.querySelectorAll('.textures button')]
for(const button of buttons)button.onclick=()=>{
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===button))
  choice.href='./catalog/'+button.dataset.path+'/'
  choice.querySelector('span').textContent=button.textContent
  const img=choice.querySelector('img')
  img.src='catalog/hero/collection-'+button.dataset.image+'.webp'
  if(!motion.matches)img.animate([{opacity:.55},{opacity:1}],{duration:420})
}
const appear=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    e.target.classList.add('in-view')
    appear.unobserve(e.target)
  }
})
document.querySelectorAll('.mosaic>div,main h2,.studio img,#visit img,.chooser').forEach(el=>appear.observe(el))
