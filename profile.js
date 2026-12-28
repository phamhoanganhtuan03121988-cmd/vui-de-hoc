const playerProfile=(()=>{
 const key='tho-bong-player-v1',get=id=>document.getElementById(id)
 let data={},draft='',pending=0
 function load(){
  try{data=JSON.parse(localStorage.getItem(key))||{}}catch{data={}}
  if(typeof data.clip!=='string'||!/^data:(audio|video)\//.test(data.clip))data.clip=''
  if(typeof data.name!=='string')data.name=''
  if(!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(data.photo))data.photo=''
 }
 load()
 const normalize=s=>s.trim().normalize('NFC').toLowerCase().replace(/[-\s]+/g,' ')
 function method(n,clip){
  if(!n.trim())return ''
  if(clip)return 'record'
  if(normalize(n).split(' ').every(p=>typeof window.nameSounds?.[p]==='string'))return 'pack'
  return bunnyVoice.local()?'local':''
 }
 function personal(text,profile=data){
  const {name,clip}=profile
  const bank=window.nameSounds||{}
  const form={
   'Bé chơi gì nào?':['Xin chào','@','chơi gì nào?'],
   'Xin chào bé! Mình cùng đi chơi nào!':['Xin chào','@','Mình cùng đi chơi nào!'],
   'Bé muốn đi đâu cùng Thỏ Bông?':['@','muốn đi đâu cùng Thỏ Bông?'],
   'Ôi, bé giỏi quá!':['Ôi!','@','giỏi quá!'],
   'Đúng rồi, bé ơi!':['Đúng rồi!','@','ơi!'],
   'Hoan hô bé nhé!':['Hoan hô','@','nhé!'],
   'Hoan hô bé nhé! Thỏ Bông vui quá!':['Hoan hô','@','nhé!','Thỏ Bông vui quá!'],
   'Ôi, bé tinh mắt quá!':['Ôi!','@','tinh mắt quá!'],
   'Bé giỏi quá!':['@','giỏi quá!'],
   'Đúng rồi! Bé giỏi quá!':['Đúng rồi!','@','giỏi quá!'],
   'Mình tìm thấy rồi!':['@','ơi!',text],
   'Ôi, mình tìm thấy rồi!':[text,'@','ơi!'],
   'Đúng rồi! Thỏ Bông vui quá!':['Đúng rồi!','@','ơi!','Thỏ Bông vui quá!'],
   'Thỏ Bông vui quá!':['@','ơi!',text],
   'Hết một vòng rồi! Bé muốn chơi nữa không?':['@','ơi!',text]
  }[text]
  if(!form||!name)return
  const type=method(name,clip)
  if(!type)return
  if(type==='local')return {spoken:form.map(p=>p==='@'?name:p).join(' ')}
  const mp3=p=>'data:audio/mpeg;base64,'+(bank[p]||window.viet[p])
  return {queue:form.flatMap(p=>p!=='@'?[mp3(p)]:clip?[clip]:normalize(name).split(' ').map(mp3))}
 }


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
   <label>Tốc độ đọc <select id="voicePace">
    <option value="0.84">Chậm</option><option value="0.94">Vừa</option><option value="1">Tự nhiên</option>
   </select></label>
   <button id="samplePace">Nghe thử lời khen</button>
   <br>
   <button id="listenName">Nghe Thỏ chào</button> <button id="recordName">Thu tên</button> <button id="eraseName">Bỏ bản thu tên</button>
   <p role="status" id="nameHint"></p>
   <button id="applyPlayer">Lưu thay đổi</button> <button id="resetPlayer">Về mặc định</button>
   <p id="playerMsg" role="status"></p>
   <p>Tên, bản thu và ảnh chỉ lưu trong trình duyệt này. Mọi người dùng chung trình duyệt đều nhìn thấy.</p>
  </section>`)
  const name=get('playerName'),file=get('playerFile'),msg=get('playerMsg'),apply=get('applyPlayer')
  const pace=get('voicePace')
  pace.value=String(bunnyVoice.pace())
  get('samplePace').onclick=()=>{
   if(name.disabled)return
   stop()
   bunnyVoice.play('Ôi, bé giỏi quá!',()=>{},()=>{},()=>{msg.textContent='Chưa nghe được. Hãy thử lại.'},null,{name:name.value.trim(),clip})
  }
  pace.onchange=()=>{
   localStorage.setItem('bunny-pace',pace.value)
   get('samplePace').click()
  }
  let clip='',mic,session=0,limit
  const listenName=get('listenName'),recordName=get('recordName'),eraseName=get('eraseName'),hint=get('nameHint')
  function status(){
   const n=name.value.trim(),type=method(n,clip)
   hint.textContent=!n?'Nhập tên để Thỏ gọi bé.':({pack:'Thỏ có thể gọi tên này khi tắt mạng.',local:'Tên này dùng giọng Việt trên máy. Có thể thu lại nếu đọc chưa đúng.',record:'Dùng bản thu tên của gia đình.'})[type]||'Chưa có cách đọc tên này. Hãy thu tên để nghe khi tắt mạng. Nếu bỏ qua, Thỏ sẽ gọi “bé”.'
   listenName.disabled=!type;recordName.disabled=!n;eraseName.hidden=!clip
  }
  function cancelMic(){
   session++;clearTimeout(limit);mic?.stream.getTracks().forEach(t=>t.stop());mic=null
   name.disabled=false;get('record').disabled=false;recordName.textContent='Thu tên'
  }
  listenName.onclick=()=>{
   stop()
   bunnyVoice.play('Bé chơi gì nào?',()=>{},()=>{},()=>{hint.textContent='Chưa phát được. Thử thu lại tên nhé.'},null,{name:name.value.trim(),clip})
  }
  eraseName.onclick=()=>{stop();clip='';status();msg.textContent='Nhấn Lưu thay đổi để bỏ bản thu.'}
  recordName.onclick=async()=>{
   if(mic?.state==='recording'){mic.stop();return}
   if(!name.value.trim())return
   stop()
   const id=++session
   name.disabled=listenName.disabled=recordName.disabled=get('record').disabled=true
   hint.textContent='Đang mở mic…'
   let stream
   try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true})
    if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
    const r=mic=new MediaRecorder(stream),chunks=[]
    r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    r.onstop=async()=>{
     stream.getTracks().forEach(t=>t.stop())
     if(id!==session)return
     const reader=new FileReader()
     reader.onloadend=()=>{
      if(id!==session)return
      cancelMic()
      if(chunks.length&&reader.result)clip=reader.result
      status();msg.textContent=chunks.length?'Nghe thử rồi nhấn Lưu thay đổi.':'Chưa thu được. Mời thử lại.'
     }
     reader.readAsDataURL(new Blob(chunks,{type:r.mimeType||'audio/webm'}))
    }
    r.start();recordName.disabled=false;recordName.textContent='Dừng thu'
    hint.textContent='Đọc riêng tên bé rồi nhấn Dừng thu (tối đa 4 giây).'
    limit=setTimeout(()=>{if(r.state==='recording')r.stop()},4000)
   }catch{
    stream?.getTracks().forEach(t=>t.stop())
    if(id===session){cancelMic();status();hint.textContent='Không mở được mic. Kiểm tra quyền thu âm nhé.'}
   }
  }


  function sample(){get('playerSample').textContent='Xin chào, '+(name.value.trim()||'bé')+'!'}
  function preview(){get('playerPreview').innerHTML=face(draft);get('removePlayer').hidden=!draft;sample()}
  function begin(){cancelMic();clip=data.clip;pending++;apply.disabled=false;name.value=data.name;status();draft=data.photo;msg.textContent='';preview()}
  begin()
  get('parent').addEventListener('click',begin)
  panel.addEventListener('close',begin)
  name.oninput=()=>{stop();clip=normalize(name.value)===normalize(data.name)?data.clip:'';status();msg.textContent='';sample()}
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
  apply.onclick=()=>{
   if(mic||name.disabled){msg.textContent='Đợi thu xong rồi lưu nhé.';return}
   stop();savePlayer({name:name.value.trim(),photo:draft,clip})
   if(data.name&&method(data.name,data.clip))listenName.click()
  }
  get('resetPlayer').onclick=()=>{stop();localStorage.removeItem('bunny-pace');pace.value='0.94';savePlayer({name:'',photo:''})}
 }
 window.addEventListener('DOMContentLoaded',editor)
 window.addEventListener('pageshow',()=>{load();refresh()})
 window.addEventListener('storage',e=>{if(e.key===key){load();refresh()}})
 return {personal,face,label,showSpeech,greeting:()=>data.name?'Xin chào, '+data.name+'!':'Xin chào, mình là Thỏ Bông!',thanks:()=>'Thỏ cảm ơn '+(data.name||'bé')+'!'}
})()
