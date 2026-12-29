(()=>{
 function preview(){
  const notice=document.createElement('aside')
  document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true)
  notice.className='preview-notice'
  notice.setAttribute('aria-label','Предпросмотр')
  notice.innerHTML='<span>Предпросмотр · Заявки не отправляются. Цены и наличие уточняйте у менеджера.</span><button type="button" aria-label="Закрыть уведомление">×</button>'
  notice.querySelector('button').onclick=()=>{
   try{sessionStorage.setItem('dekoray-preview-seen','1')}catch{}
   notice.remove()
  }
  try{if(!sessionStorage.getItem('dekoray-preview-seen'))document.body.append(notice)}catch{}
  const dialog=document.createElement('dialog')
  dialog.className='test-result'
  dialog.setAttribute('aria-label','Проверка действия')
  dialog.innerHTML='<h2>Предпросмотр</h2><p>Отправка и переход к менеджеру отключены. Заявка не создана.</p><button type="button">Вернуться</button>'
  dialog.querySelector('button').onclick=()=>dialog.close()
  document.body.append(dialog)
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]')
   if(!a)return
   if(a.origin!==location.origin){
    a.rel='noreferrer noopener'
    if(/^(tel:|mailto:|https:\/\/(t\.me|wa\.me|max\.ru)\/)/i.test(a.href)){
     e.preventDefault()
     e.stopImmediatePropagation()
     dialog.showModal()
    }
   }
  },true)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',preview,{once:true})
 else preview()
})()
