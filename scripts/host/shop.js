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
