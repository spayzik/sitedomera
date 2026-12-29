window.wallParams=()=>{
 const q=new URLSearchParams(location.search)
 const valid=n=>/^[0-9]{1,3}([.,][0-9]{1,2})?$/.test(n)&&+n.replace(',','.')>0&&+n.replace(',','.')<=100
 return valid(q.get('width'))&&valid(q.get('height'))?{
  width:q.get('width'),height:q.get('height'),horizontal:q.get('orientation')==='horizontal',
  profile:['none','silver','dark'].includes(q.get('profile'))?q.get('profile'):'dark'
 }:{}
}

// Only offer a specialized request the current API advertises.
// Keep arbitrary query parameters and free text out of structured fields.
window.pageInquiry=terms=>{
 const intents={'/opt/':'wholesale','/dizayneram/':'designer','/obraztsy/':'samples',
  '/dostavka/':'delivery','/montazh/':'installation'}
 const intent=intents[location.pathname]
 if(!intent||!terms?.intents?.includes(intent))return {intent:'consultation',context:''}
 const id=new URLSearchParams(location.search).get('material')
 const selected=intent==='samples'&&window.materials?.find(item=>item.id===id)
 return {intent,context:'',...(selected?{items:[{id:selected.id,qty:1}]}:{})}
}
window.inquiryTitle=({intent,items})=>{
 const labels={wholesale:'Обсудим оптовую поставку',designer:'Обсудим проект дизайнера',
  delivery:'Уточнить доставку',installation:'Уточнить условия монтажа',samples:'Запросить образцы'}
 if(items)return 'Запросить образец · '+window.materials.find(x=>x.id===items[0].id).name
 return labels[intent]||'Обсудим ваш проект'
}

// Reserve the decision panel's space before the first paint, even on a slow phone.
try{
 if(!['accepted','rejected'].includes(localStorage.getItem('domera-analytics-consent-v1'))){
  document.documentElement.dataset.pendingConsent=''
  const release=()=>delete document.documentElement.dataset.pendingConsent
  document.addEventListener('click',event=>{
   if(event.target.closest('.analytics-choices button'))release()
  })
  window.addEventListener('storage',event=>{
   if(event.key==='domera-analytics-consent-v1'&&event.newValue)release()
  })
 }
}catch{}

// Let voice-control users address a control by its visible caption.
// Watch only changes to rendered controls, never the text entered into fields.
window.addEventListener('store-ready',()=>{
 const root=document.getElementById('root')
 const controls='.cat-panel,.commerce-card-sample,.store-select-trigger'
 const captions=new WeakMap()
 function label(el){
  if(el.matches('.cat-panel')){
   el.removeAttribute('aria-label')
   return
  }
  const current=el.getAttribute('aria-label')
  if(!current)return
  const last=captions.get(el)
  const purpose=last?.label===current?last.purpose:current
  const visible=el.innerText?.trim().replace(/\s+/g,' ')
  if(!visible||purpose.includes(visible))return
  const value=visible+' · '+purpose
  if(current!==value){
   captions.set(el,{purpose,label:value})
   el.setAttribute('aria-label',value)
  }
 }
 function scan(node){
  if(node.nodeType!==1)return
  if(node.matches(controls))label(node)
  node.querySelectorAll(controls).forEach(label)
 }
 scan(root)
 new MutationObserver(list=>{
  for(const record of list){
   const el=record.target.nodeType===1?record.target:record.target.parentElement
   const control=el?.closest(controls)
   if(control)label(control)
   record.addedNodes.forEach(scan)
  }
 }).observe(root,{childList:true,subtree:true,characterData:true})
},{once:true})
