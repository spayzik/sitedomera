const find = selector => document.querySelector(selector)
const hero = find('.hero')
const frames = [...document.querySelectorAll('.pictures img')]
const scenes = [['Все фактуры',''],['Под дерево','derevo/'],['Под ткань','tkan/'],['Под камень','bambuk-pod-kamen/']]
const film = find('#film')
const drawer = find('#drawer')
const video = find('video')
let current = 0
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let timer
let visible = true
function schedule(){
  clearTimeout(timer)
  const stop = paused || !visible || document.hidden || film.open || drawer.open
  hero.classList.toggle('paused',stop)
  find('#pause').textContent = paused ? '▶' : 'Ⅱ'
  find('#pause').setAttribute('aria-label',paused?'Включить смену кадров':'Остановить смену кадров')
  const bar = find('.track div')
  bar.replaceWith(bar.cloneNode())
  if(!stop) timer = setTimeout(()=>show(1),10000)
}
function show(step){
  frames[current].classList.remove('on')
  current = (current+step+frames.length)%frames.length
  frames[current].classList.add('on')
  find('#scene').textContent = scenes[current][0]
  find('#scene').href = 'https://декорай.рф/catalog/'+scenes[current][1]
  find('#num').textContent = '0'+(current+1)
  schedule()
}
find('#next').onclick = ()=>show(1)
find('#prev').onclick = ()=>show(-1)
find('#pause').onclick = ()=>{paused=!paused;schedule()}
find('#play').onclick = ()=>{film.showModal();schedule();video.play().catch(()=>{})}
find('#menu').onclick = ()=>{drawer.showModal();schedule()}
for(const dialog of [drawer,film]){
  dialog.onclick = event=>{if(event.target===dialog || event.target.closest('button,a'))dialog.close()}
  dialog.onclose = ()=>{video.pause();schedule()}
}
let start
hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
hero.addEventListener('touchend',e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX
  if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-start.clientY))show(dx<0?1:-1)
  start=null
})
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(hero)
schedule()
