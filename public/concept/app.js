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

const drawer=get('#drawer')
get('#menu').onclick=()=>drawer.showModal()
drawer.onclick=()=>drawer.close()
const scenes=[...document.querySelectorAll('.scene img')]
const materials=[['soft-touch','Софт-тач'],['derevo','Под дерево'],['tkan','Под ткань']]
let active=0
document.querySelectorAll('.slide button').forEach((b,i)=>b.onclick=()=>{
 scenes[active].hidden=true
 active=(active+(i?1:2))%3
 scenes[active].hidden=false
 get('output').textContent='0'+(active+1)+' / 03'
 get('.spot').href='./catalog/'+materials[active][0]+'/'
 get('.spot span').textContent=materials[active][1]
})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.animate([{opacity:0,transform:'translateY(35px)'},{opacity:1,transform:'none'}],{duration:850,easing:'ease-out'});reveal.unobserve(e.target)}
 }))
 document.querySelectorAll('figure,.film,.tools a').forEach(el=>reveal.observe(el))
}
