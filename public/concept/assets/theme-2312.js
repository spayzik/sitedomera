// Pages has no API. Do not let a URL, stale client or form initiate a transaction.
;(()=>{
 const read=window.fetch.bind(window)
 window.fetch=(input,init)=>{
  const req=new Request(input,init)
  const url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==location.origin||!url.pathname.startsWith(new URL('../',documentBase).pathname)||url.pathname.includes('/api/')){
   return Promise.reject(new Error('Preview is read-only'))
  }
  return read(req)
 }
 const documentBase=document.currentScript.src
})()
document.documentElement.dataset.theme='light'
document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#f7f4ef')
;(()=>{
 // The exported pages have a different first-screen layout until React is ready.
 // Show a stable placeholder during that handoff. Keep the static HTML usable on script failure.
 const pending=document.createElement('style')
 pending.textContent=`
 #root{visibility:hidden!important}
 body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:1000;
 background:linear-gradient(#e9e3da 0 0) 5vw 25px/128px 21px no-repeat,
 linear-gradient(#e9e3da 0 0) 5vw 132px/min(66vw,620px) 42px no-repeat,
 linear-gradient(#ede9e2 0 0) 5vw 216px/90vw 42vh no-repeat,#f8f6f1}
 @media(prefers-reduced-motion:no-preference){body::before{animation:waitForLayout 1.45s ease-in-out infinite alternate}@keyframes waitForLayout{to{filter:brightness(.965)}}}
 `
 document.head.append(pending)
 const release=()=>pending.remove()
 window.addEventListener('store-layout',release,{once:true})
 setTimeout(release,1800)

 const base=new URL('../',document.currentScript.src)
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href=new URL('store.css',base)
 document.head.append(css)
 for(const file of ['preview.js','skeleton29.js','materials.js','works.js','store.js']){
   const s=document.createElement('script')
   s.async=false
   s.src=new URL(file,base)
   document.head.append(s)
 }
})()

window.previewParams=()=>{
 const q=new URLSearchParams(location.search)
 const valid=n=>+n>0&&+n<=100
 return valid(q.get('width'))&&valid(q.get('height'))?{
 width:q.get('width'),height:q.get('height'),horizontal:q.get('orientation')==='horizontal',
 profile:['none','silver','dark'].includes(q.get('profile'))?q.get('profile'):'dark'
 }:{}
}
