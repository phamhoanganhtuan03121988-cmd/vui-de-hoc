(()=>{
 const note=document.getElementById('offlineState'),install=document.getElementById('installGame')
 function show(msg){if(note)note.textContent=msg}
 if(!window.isSecureContext||!('serviceWorker' in navigator)||location.protocol==='file:')return
 show('Đang tải trò chơi để dùng khi mất mạng…')
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>show('Đã sẵn sàng chơi ngoại tuyến. Giọng đọc trực tuyến cần có mạng.')).catch(()=>show('Chưa lưu được bản ngoại tuyến. Hãy mở lại khi có mạng.'))
 if(install)window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();install.hidden=false
 install.onclick=async()=>{install.hidden=true;await e.prompt()}
 })
})()
