const get = s=>document.querySelector(s)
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

const drawer=get('#drawer')
get('#menu').onclick=()=>drawer.showModal()
drawer.onclick=()=>drawer.close()


const video = get('.screen video')
const play = get('.play-film')
const playLabel = () => {
  play.textContent = video.paused ? 'Смотреть видео ▷' : 'Пауза Ⅱ'
}
const scenes = [...document.querySelectorAll('.cover-slide')]
const captions = ['Гостиная','Спальня','Столовая']
let activeScene = 0
function switchScene(step) {
  video.pause()
  activeScene = (activeScene + step + scenes.length) % scenes.length
  scenes.forEach((scene,i)=>scene.classList.toggle('active',i===activeScene))
  get('.cover-slide-nav span').textContent = '0'+(activeScene+1)+' / '+captions[activeScene]
}
get('.cover-slide-nav button:first-child').onclick = ()=>switchScene(-1)
get('.cover-slide-nav button:last-child').onclick = ()=>switchScene(1)
video.addEventListener('play',()=>{
  scenes.forEach(scene=>scene.classList.remove('active'))
  get('.cover-slide-nav span').textContent='Видео'
  playLabel()
})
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

const textureButtons = [...document.querySelectorAll('.material button')]
textureButtons.forEach(button => button.addEventListener('click',() => {
  for (const candidate of textureButtons) {
    const selected = candidate === button
    candidate.setAttribute('aria-expanded',String(selected))
    document.getElementById(candidate.getAttribute('aria-controls')).hidden = !selected
  }
}))
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
  document.querySelectorAll('.showcase-intro,.collection-intro>*,.feature-room strong,.collections .row h2,.materials-grid,.room,.room-side h2,.studio h2,.studio-links a,.visit h2').forEach(node => observer.observe(node))
}
