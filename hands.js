let grip=null
// Short filtered noise bursts for the bite, followed by a softer second crunch.
function crunch(){
 if(silent||!ac)return
 for(let j=0;j<2;j++){
 const len=Math.floor(ac.sampleRate*.11),buffer=ac.createBuffer(1,len,ac.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)
 const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),volume=ac.createGain()
 source.buffer=buffer;filter.type='bandpass';filter.frequency.value=j?1050:2100;volume.gain.value=j?.065:.11
 source.connect(filter);filter.connect(volume);volume.connect(ac.destination);source.start(ac.currentTime+j*.09)
 }
}
const findAct=a=>stageEl.querySelector('[data-act="'+a+'"]')
function grab(el,id,goal){
 el.dataset.grab=id
 el.dataset.goal=goal
}
function prepareHands(){
 if(place===1){
 for(let [key,id] of [['play',138],['feed',[57,59,57,60][state.pet]]]){
 grab(findAct(key==='feed'?key+':'+id:key),id,'#friend')
 }
 findAct('wash').classList.add('groom');findAct('brush').classList.add('groom');return 'Kéo thức ăn đến miệng '+names[state.pet]+' nhé!'
 }
 const c=state.cooking
 if(place!==2||!c)return
 let recipe=(c.order||recipes[c.k]).map(sliceId),d=$('dish')
 if(c.step===2&&[0,2].includes(c.k)){
 d.classList.add('mix')
 d.insertAdjacentHTML('beforeend','<span class="plate">'+recipe.map(pic).join('')+'</span><span id="orbit"></span><span id="wand">'+pic(133)+'</span>')
 grab(d,133,'mix');grab(stageEl.querySelector('.tools [data-act="stir"]'),133,'mix')
 paintMix(0)
 return 'Cầm thìa, khuấy tròn một vòng nào!'
 }
}
function ghost(id,w){
 let el=document.createElement('div')
 el.className='ghost';el.innerHTML=pic(id);el.style.width=w+'px';document.body.appendChild(el)
 return el
}
function move(g,x,y,rotate=0){g.style.transform='translate('+(x-g.offsetWidth/2)+'px,'+(y-g.offsetWidth/2)+'px) rotate('+rotate+'deg)'}
async function pour(el){
 let [x,y]=point(el),w=Math.min(130,innerWidth*.22),can=ghost(129,w)
 move(can,x+w*.48,y-w*.7,30)
 drops(el);for(let k=0;k<6;k++)tone(520+Math.random()*340,k*.1)
 await anim(can,[{rotate:'0deg'},{rotate:'5deg'},{rotate:'0deg'}],730)
 can.remove()
}
async function eat(face,id,from,pet){
 const mouth=[[.614,.542],[.59,.54],[.56,.54],[.56,.5]][pet]
 face.classList.add('eating')
 const r=face.getBoundingClientRect(),goal=[r.left+r.width*mouth[0],r.top+r.height*mouth[1]]
 await launch(id,from,goal,340,r.width*.4,18)
 if(!pet)face.insertAdjacentHTML('beforeend','<span class="muzzle"><em></em></span>')
 const bite=document.createElement('span')
 bite.className='bite';bite.innerHTML=pic(id);bite.style.left=mouth[0]*100-19+'%';bite.style.top=mouth[1]*100+'%'
 face.appendChild(bite)
 const jaw=face.querySelector('em')
 const bites=id>=152?1:3
 for(let n=0;n<bites;n++){
  const size=1-n*.29
  if(jaw)anim(jaw,[{scale:'1 1'},{scale:'1 .18',offset:.42},{scale:'1 .22',offset:.7},{scale:'1 .94'}],520)
  anim(face,[{translate:'0 0'},{translate:'0 3%'},{translate:'0 -1%'},{translate:'0 0'}],520)
  for(let i=0;i<4&&!reduced;i++){
   let crumb=document.createElement('span');crumb.className='crumb';face.appendChild(crumb)
   crumb.style.background=id===57?'#ffa334':id===60?'#ffdf50':'#fff0c0'
   anim(crumb,[{translate:'0 0'},{translate:(i-1.5)*14+'px -6px'},{translate:(i-1.5)*24+'px 32px',opacity:0}],500).then(()=>crumb.remove())
  }
  crunch()
  await anim(bite,[{transform:'scale('+size+')'},{transform:'translateY(-12%) rotate(-8deg) scale('+size+')'},{transform:'scale('+(n===bites-1?0:size-.29)+')'}],520)
 }
 bite.remove()
 if(jaw){jaw.style.scale='1 .15';await anim(face,[{translate:'0 0'},{translate:'0 -5%'},{translate:'0 0'}],330);jaw.parentElement.remove()}
 face.classList.remove('eating')
}
const circle=Math.PI*2
function paintMix(a){
 const wand=$('wand'),c=state.cooking
 if(!wand)return
 wand.style.left=(39+24*Math.cos(a))+'%'
 wand.style.top=(-2+14*Math.sin(a))+'%'
 wand.style.transform='rotate('+(Math.cos(a)*15-15)+'deg)'
 $('orbit').style.setProperty('--progress',Math.min(100,(c.turn||0)/circle*100)+'%')
 $('dish').querySelector('.plate').style.transform='rotate('+a+'rad)'
}
async function autoMix(){
 for(let j=0;j<=32;j++){state.cooking.turn=circle*j/32;paintMix(state.cooking.turn);await wait(34)}
 state.cooking.step=3;draw();hearts($('source'))
}
function inside(el,x,y,pad){
 const b=el.getBoundingClientRect()
 return x>b.left-pad&&x<b.right+pad&&y>b.top-pad&&y<b.bottom+pad
}
function stir(g,x,y){
 let d=$('dish'),[cx,cy]=point(d),r=d.offsetWidth/2,dist=Math.hypot(x-cx,y-cy)
 if(dist<r*.15||dist>r*1.55){g.angle=null;return}
 let angle=Math.atan2(y-cy,x-cx),c=state.cooking
 if(g.angle!=null){
 let t=angle-g.angle,delta=Math.atan2(Math.sin(t),Math.cos(t))
 if(Math.abs(delta)<1.5){
 g.arc+=delta
 c.turn=g.base+Math.abs(g.arc)
 if(Math.floor(c.turn/1.57)>g.tick){g.tick++;tone(450+g.tick*90)}
 }
 }
 g.angle=angle;paintMix(angle)
}
stageEl.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-grab]')
 if(!b||busy||grip||e.button!==0)return
 const mix=b.dataset.goal==='mix'
 grip={b,p:e.pointerId,x:e.clientX,y:e.clientY,mix,targets:mix?[]:[...document.querySelectorAll(b.dataset.goal)],base:state.cooking?.turn||0,arc:0,tick:0}
 b.setPointerCapture(e.pointerId)
 if(mix)stir(grip,e.clientX,e.clientY)
})
stageEl.addEventListener('pointermove',e=>{
 let g=grip
 if(!g||g.p!==e.pointerId)return
 let x=e.clientX,y=e.clientY
 if(!g.active){
 if(Math.hypot(x-g.x,y-g.y)<6)return
 g.active=true
 if(!g.mix){
 g.el=ghost(+g.b.dataset.grab,Math.min(115,innerWidth*.2))
 g.b.classList.add('holding');g.targets.forEach(t=>t.classList.add('aim'))
 }
 }
 if(g.mix){stir(g,x,y);return}
 let target=g.targets.find(t=>inside(t,x,y,16))
 g.targets.forEach(t=>t.classList.toggle('near',t===target))
 move(g.el,x,y-12,0)
})
let suppress=null
async function release(e,cancel=false){
 const g=grip
 if(!g||g.p!==e.pointerId)return
 grip=null
 if(!g.active)return
 suppress=g.b;setTimeout(()=>{if(suppress===g.b)suppress=null},450)
 g.b.classList.remove('holding');g.targets.forEach(t=>t.classList.remove('aim','near'))
 busy=true
 try{
 if(g.mix){
 save()
 if(!cancel&&state.cooking.turn>=circle*.88)await act($('dish'),[e.clientX,e.clientY])
 else if(!cancel)speak('Khuấy thêm một chút nữa nhé!')
 return
 }
 const t=!cancel&&g.targets.find(o=>inside(o,e.clientX,e.clientY,18))
 if(!t){
 let [x,y]=point(g.b)
 await anim(g.el,[{translate:'0 0'},{translate:(x-e.clientX)+'px '+(y-e.clientY)+'px',opacity:.3}],250)
 if(!cancel)speak('Bé kéo đến chỗ sáng nhé!')
 return
 }
 g.el.remove()
 await act(g.b,[e.clientX,e.clientY])
 }finally{g.el?.remove();busy=false}
}
stageEl.addEventListener('pointerup',e=>release(e))
for(let name of ['pointercancel','lostpointercapture'])stageEl.addEventListener(name,e=>release(e,true))
document.addEventListener('click',e=>{
 let b=e.target.closest('button')
 if(b&&b===suppress){suppress=null;e.stopImmediatePropagation();return}
},true)
draw('',true)




