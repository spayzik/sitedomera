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
let pending=false
window.addEventListener('load',()=>{
new MutationObserver(()=>{
  if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}
}).observe(document.querySelector('#root'),{childList:true,subtree:true})
update()
})
