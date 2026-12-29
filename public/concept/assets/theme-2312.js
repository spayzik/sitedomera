document.documentElement.dataset.theme='light'
document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#f7f4ef')
;(()=>{
 const base=new URL('../',document.currentScript.src)
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href=new URL('store.css',base)
 document.head.append(css)
 for(const file of ['materials.js','works.js','store.js']){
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
