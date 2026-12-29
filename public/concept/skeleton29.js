// Shared by the storefront and the isolated concept. Resolve paths from this file.
;(()=>{
 const base=new URL('./',document.currentScript.src)
 const css=document.createElement('style')
 css.textContent=`
 img[data-photo-pending]{
  background-color:rgba(151,133,109,.15)!important;
  background-image:linear-gradient(105deg,transparent 35%,rgba(195,177,150,.22) 50%,transparent 65%)!important;
  background-size:240% 100%!important;
  animation:dekoray-loading 1.65s ease-in-out infinite;
 }
 @keyframes dekoray-loading{from{background-position:140% 0}to{background-position:-40% 0}}
 @media(prefers-reduced-motion:reduce){img[data-photo-pending]{animation:none!important}}
 body .document-links{display:flex;flex-wrap:wrap;gap:4px 18px;width:100%;margin:12px 0;align-items:center;font:inherit;color:inherit;grid-column:1/-1}
 body .document-links a{font:inherit;font-size:13px;line-height:1.55;padding-block:4px;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;color:inherit}
 body .document-links a:hover{text-decoration-thickness:2px}
 `
 document.head.append(css)
 function photo(img){
  const pending=!img.complete&&!!(img.getAttribute('src')||img.srcset)
  img.toggleAttribute('data-photo-pending',pending)
 }
 function done(e){
  if(e.target instanceof HTMLImageElement&&e.target.complete)e.target.removeAttribute('data-photo-pending')
 }
 document.addEventListener('load',done,true)
 document.addEventListener('error',done,true)
 const selectors='form.cart-lead-form,form:has(input[type="tel"],input[type="email"],input[name="consent"]),.wrap.brief,.wrap.closing>div:last-child'
 let ready=false
 function addLinks(el){
  if(!ready)return
  if(el.querySelector('.document-links'))return
  const links=document.createElement('div')
  links.className='document-links'
  for(const [path,label] of [['privacy/','Политика конфиденциальности'],['usloviya-priobreteniya/','Условия приобретения']]){
   const link=document.createElement('a')
   link.href=new URL(path,base).href
   link.textContent=label
   link.target='_blank'
   link.rel='noopener'
   links.append(link)
  }
  const consent=el.querySelector('.cart-lead-consent')
  if(consent)consent.after(links)
  else el.append(links)
 }
 function scan(node){
  if(node.nodeType!==1)return
  if(node.matches('img'))photo(node)
  else node.querySelectorAll('img').forEach(photo)
  if(node.matches(selectors))addLinks(node)
  node.querySelectorAll(selectors).forEach(addLinks)
 }
 new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes'){if(r.target instanceof HTMLImageElement)photo(r.target)}
   else r.addedNodes.forEach(scan)
  }
 }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset']})
 scan(document.documentElement)
 // Let React reconcile the server-rendered fields before inserting the document links.
 function attach(){requestAnimationFrame(()=>requestAnimationFrame(()=>{
  ready=true
  document.querySelectorAll(selectors).forEach(addLinks)
 }))}
 if(document.getElementById('root')&&!document.documentElement.dataset.ready)
  window.addEventListener('store-ready',attach,{once:true})
 else if(document.readyState==="complete")attach()
 else window.addEventListener("load",attach,{once:true})
})()
