// Reuse a single media element so a child's first tap unlocks subsequent prompts on mobile.
const bunnyVoice=(()=>{
 const player=new Audio()
 function pace(){
  const v=Number(localStorage.getItem('bunny-pace'))
  return [.84,.94,1].includes(v)?v:.94
 }
 let greeted=false,token=0
 function stop(){
  ++token
  player.onended=player.onerror=player.onplaying=null
  player.pause()
 }
 function play(text,start,end,fallback,recording,profile,plain=false){
  stop()
  const current=token, clips=window.viet||{}
  let parts=[text]
  const cart=text.match(/^(.+)\. Xe có (\d+) món rồi!$/)
  if(cart)parts=+cart[2]<=30?[cart[1],'Xe có '+cart[2]+' món rồi!']:[cart[1]+' vào xe rồi!']
  if(!clips[text]&&/^Giỏ của bé có /.test(text))parts=['Mình xem giỏ đồ của bé nhé!']
  if(!clips[text]&&/^Còn \d+ xu/.test(text))parts=['Mình đưa thêm xu nhé!']
  let custom=!plain&&!recording&&playerProfile.personal(text,profile)
  if(!profile&&text==='Bé chơi gì nào?')greeted=true
  if(!greeted&&!plain&&!profile&&!recording&&typeof mode==='number'&&mode>=0&&text===phrase&&!won&&text!==doneLine){
   greeted=true
   const intro=playerProfile.personal('Bé chơi gì nào?')
   if(intro?.queue&&clips[text])custom={queue:[...intro.queue.slice(0,-1),'data:audio/mpeg;base64,'+clips[text]]}
   else if(intro?.spoken)custom={spoken:intro.spoken.replace('chơi gì nào?', '. ')+text}
  }
  const queue=recording?[recording]:custom?.queue||parts.map(p=>clips[p]&&'data:audio/mpeg;base64,'+clips[p])
  let failed=false
  function fail(){
   if(current!==token||failed)return
   failed=true
   stop()
   if(recording||custom)play(text,start,end,fallback,null,profile,true)
   else fallback()
  }
  function next(){
   if(current!==token)return
   if(!queue.length)return end()
   const src=queue.shift()
   if(!src)return fail()
   player.onplaying=start
   player.onerror=fail
   player.onended=next
   player.src=src
   player.preservesPitch=true
   player.playbackRate=recording||!src.startsWith('data:audio/mpeg;')?1:pace()
   player.play().catch(fail)
  }
  if(custom?.spoken){
   const u=new SpeechSynthesisUtterance(custom.spoken)
   u.lang='vi-VN';u.voice=local();u.rate=pace()
   u.onstart=start;u.onend=()=>{if(current===token)end()};u.onerror=fail
   speechSynthesis.speak(u)
  }else next()
 }
 function local(){
  return window.speechSynthesis?.getVoices().find(v=>/^vi(-|_|$)/i.test(v.lang)&&v.localService)
 }
 return {stop,play,local,pace}
})()

