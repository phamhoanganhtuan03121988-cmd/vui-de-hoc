const playerProfile=(()=>{
 const key='tho-bong-player-v1',get=id=>document.getElementById(id)
 let data={},draft='',pending=0
 function load(){
  try{data=JSON.parse(localStorage.getItem(key))||{}}catch{data={}}
  if(typeof data.name!=='string')data.name=''
  if(!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(data.photo))data.photo=''
 }
 load()
 function face(photo=data.photo){
  return photo?'<b class="pic portrait" aria-hidden="true" style="background-image:url('+photo+');background-size:cover;background-position:center;clip-path:circle(49%);border-radius:50%;box-shadow:inset 0 0 0 5px #fff4ce"></b>':pic(0)
 }
 function label(text){
  if(!data.name)return text
  return text.replace(/\b[Bb]é(?= |[!?,.]|$)/,()=>data.name)
 }
 function refresh(){
  if(get('rabbit')){
   get('rabbit').innerHTML=face()
   if(mode<0)get('hint').textContent=data.name?'Xin chào, '+data.name+'!':'Xin chào, mình là Thỏ Bông!'
   if(get('again'))get('again').innerHTML=face()+'Chơi tiếp →'
   else get('title').textContent=label(phrase)
   if(won&&!get('again'))get('hint').textContent='Thỏ cảm ơn '+(data.name||'bé')+'!'
  }else{
   if(get('bunny'))get('bunny').innerHTML=face()
   if(get('speech')?.querySelector('span'))showSpeech(voice)
  }
 }
 function showSpeech(text){
  get('speech').innerHTML=face()+'<span></span>'
  get('speech').lastElementChild.textContent=label(text)
 }
 function editor(){
  const panel=get('panel')
  if(!panel)return
  panel.querySelector('h2').insertAdjacentHTML('afterend',`
  <style>
  #profileBox{background:#eff9f5;border:1px solid #c6e8dc;border-radius:22px;padding:16px;line-height:1.4;font-size:15px;text-align:left}
  #profileBox p{font-size:14px;margin:7px 0}
  #profileBox button{font:inherit;font-weight:bold;margin:3px 0;box-shadow:none;padding:9px 12px;background:white;color:#23635c}
  #profileBox #applyPlayer{background:#167467;color:white}
  #profileBox input[type=text]{font:inherit;width:100%;min-width:0;box-sizing:border-box;padding:10px;border:1px solid #98cfc3;border-radius:12px;margin:5px 0;font-size:16px}
  #playerPreview .pic{width:84px;height:84px}
  #playerMsg{color:#155b52;font-weight:bold}
  #bubble h1,#hint,#speech span{overflow-wrap:anywhere}
  </style>
  <section id="profileBox" style="display:block;width:auto;height:auto;min-height:0">
   <strong>Người chơi của hôm nay</strong>
   <p>Đặt tên, chọn ảnh hoặc giữ nguyên Thỏ Bông.</p>
   <div style="display:flex;align-items:center;gap:12px">
    <div id="playerPreview"></div>
    <div><button id="pickPlayer">Chọn ảnh</button> <button id="removePlayer">Bỏ ảnh</button></div>
   </div>
   <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/heic,image/heif" id="playerFile">
   <label>Tên bé<input id="playerName" type="text" maxlength="20" autocomplete="off" placeholder="Ví dụ: Bắp"></label>
   <p id="playerSample"></p>
   <button id="applyPlayer">Lưu thay đổi</button> <button id="resetPlayer">Về mặc định</button>
   <p id="playerMsg" role="status"></p>
   <p>Tên và ảnh chỉ lưu trong trình duyệt này. Mọi người dùng chung trình duyệt đều nhìn thấy. Giọng đọc vẫn gọi “bé”.</p>
  </section>`)
  const name=get('playerName'),file=get('playerFile'),msg=get('playerMsg'),apply=get('applyPlayer')
  function sample(){get('playerSample').textContent='Xin chào, '+(name.value.trim()||'bé')+'!'}
  function preview(){get('playerPreview').innerHTML=face(draft);get('removePlayer').hidden=!draft;sample()}
  function begin(){pending++;apply.disabled=false;name.value=data.name;draft=data.photo;msg.textContent='';preview()}
  begin()
  get('parent').addEventListener('click',begin)
  panel.addEventListener('close',begin)
  name.oninput=()=>{msg.textContent='';sample()}
  get('pickPlayer').onclick=()=>file.click()
  get('removePlayer').onclick=()=>{pending++;apply.disabled=false;draft='';preview();msg.textContent='Nhấn Lưu thay đổi để dùng lại hình Thỏ.'}
  file.onchange=async()=>{
   const f=file.files[0];file.value=''
   if(!f)return
   const id=++pending,url=URL.createObjectURL(f)
   apply.disabled=true;msg.textContent='Đang chuẩn bị ảnh…'
   try{
    if(f.type==='image/svg+xml')throw Error()
    const img=new Image();img.src=url;await img.decode()
    if(id!==pending)return
    const c=document.createElement('canvas');c.width=c.height=384
    const ctx=c.getContext('2d'),w=img.naturalWidth,h=img.naturalHeight,z=Math.min(w,h)
    ctx.fillStyle='#fff4ce';ctx.fillRect(0,0,384,384)
    ctx.drawImage(img,(w-z)/2,(h-z)/2,z,z,0,0,384,384)
    draft=c.toDataURL('image/jpeg',.88);preview();msg.textContent='Ảnh xem trước. Nhấn Lưu thay đổi để dùng ảnh này.'
   }catch{if(id===pending)msg.textContent='Không mở được ảnh. Anh chị thử ảnh JPG hoặc PNG nhé.'}
   finally{URL.revokeObjectURL(url);if(id===pending)apply.disabled=false}
  }
  function savePlayer(next){
   try{
    if(next.name||next.photo)localStorage.setItem(key,JSON.stringify(next))
    else localStorage.removeItem(key)
   }catch{msg.textContent='Không lưu được. Hãy kiểm tra dung lượng trình duyệt.';return}
   load();begin();refresh();msg.textContent=data.name||data.photo?'Đã lưu trên máy này.':'Đã trở về Thỏ Bông.'
  }
  apply.onclick=()=>savePlayer({name:name.value.trim(),photo:draft})
  get('resetPlayer').onclick=()=>savePlayer({name:'',photo:''})
 }
 window.addEventListener('DOMContentLoaded',editor)
 window.addEventListener('pageshow',()=>{load();refresh()})
 window.addEventListener('storage',e=>{if(e.key===key){load();refresh()}})
 return {face,label,showSpeech,greeting:()=>data.name?'Xin chào, '+data.name+'!':'Xin chào, mình là Thỏ Bông!',thanks:()=>'Thỏ cảm ơn '+(data.name||'bé')+'!'}
})()
