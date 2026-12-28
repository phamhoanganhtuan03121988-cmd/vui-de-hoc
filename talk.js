// Reuse a single media element so a child's first tap unlocks subsequent prompts on mobile.
const bunnyVoice=(()=>{
 const player=new Audio()
 let token=0
 function stop(){
  ++token
  player.onended=player.onerror=player.onplaying=null
  player.pause()
 }
 function play(text,start,end,fallback,recording){
  stop()
  const current=token, clips=window.viet||{}
  let parts=[text]
  const cart=text.match(/^(.+)\. Xe có (\d+) món rồi!$/)
  if(cart)parts=+cart[2]<=30?[cart[1],'Xe có '+cart[2]+' món rồi!']:[cart[1]+' vào xe rồi!']
  if(!clips[text]&&/^Giỏ của bé có /.test(text))parts=['Mình xem giỏ đồ của bé nhé!']
  if(!clips[text]&&/^Còn \d+ xu/.test(text))parts=['Mình đưa thêm xu nhé!']
  const queue=recording?[recording]:parts.map(p=>clips[p]&&'data:audio/mpeg;base64,'+clips[p])
  let failed=false
  function fail(){
   if(current!==token||failed)return
   failed=true
   stop()
   if(recording)play(text,start,end,fallback)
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
   player.playbackRate=recording?1:.86
   player.play().catch(fail)
  }
  next()
 }
 function local(){
  return window.speechSynthesis?.getVoices().find(v=>/^vi(-|_|$)/i.test(v.lang)&&v.localService)
 }
 return {stop,play,local}
})()

