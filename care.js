let care=null,stroke=null
const careNames=['Xà phòng','Vòi sen','Khăn lau','Bàn chải']
const prompts=['Xoa xà phòng qua lại cho nổi bọt nào!','Kéo vòi sen qua lớp bọt để rửa sạch nhé!','Bé lấy khăn lau qua lại cho khô nào!','Vuốt bàn chải qua rồi vuốt lại nhé!']
function bathIcon(k){return '<span class="bathIcon" style="background-position:'+(k%2*100)+'% '+(k>1?100:0)+'%"></span>'}
function stopCare(){
 if(stroke)stroke.tool.remove()
 stroke=null
 if(care)clearTimeout(care.timer)
 care=null
 stageEl.classList.remove('caring')
}
function happyFace(p){
 const [a,b,x,y,color]=[[47,49,70,42,'#f8e4d6'],[45,46,68,41,'#f28737'],[40,42,65,36,'#fbdfb8'],[42,46,68,41,'#ffcf38']][p]
 return '<div class="smile" style="--fur:'+color+'">'+[[a,b],[x,y]].map(([u,v],i)=>'<span class="eye" style="left:'+u+'%;top:'+v+'%"></span><span class="pink" style="left:'+(u+(i?5:-5))+'%;top:'+(v+9)+'%"></span>').join('')+'<strong class="joy">♥</strong></div>'
}
function enterCare(k){
 if(care)return
 const f=$('friend')
 care={k,friend:f,finished:false}
 stageEl.classList.add('caring')
 f.insertAdjacentHTML('beforeend',happyFace(state.pet)+'<div class="coat"></div>')
 stageEl.insertAdjacentHTML('beforeend','<div id="careMeter"><span></span><div id="meterTrack"><b></b></div></div>')
 care.coat=f.querySelector('.coat')
 care.bar=$('meterTrack').firstElementChild
 nextTool(k)
}
function nextTool(k){
 Object.assign(care,{k,distance:0,turns:0,vx:0,vy:0,lastFx:0,lastTone:0,finished:false})
 care.bar.style.width='0'
 $('careMeter').firstElementChild.textContent=['Xoa tạo bọt','Rửa sạch','Lau khô','Chải lông'][k]+' ↔'
 stageEl.querySelector('.tools').innerHTML=(k===3?[3]:[0,1,2]).map(j=>'<button class="kit '+(j===k?'current':j<k?'done':'future')+'" data-kit="'+j+'">'+bathIcon(j)+careNames[j]+'</button>').join('')+'<button id="careExit">Quay lại</button>'
 speak(prompts[k])
}
function feelGood(dir){
 const c=care,f=c.friend
 f.classList.add('enjoy');f.style.rotate=dir>0?'4deg':'-4deg'
 clearTimeout(c.timer)
 c.timer=setTimeout(()=>{f.classList.remove('enjoy');f.style.rotate=''},950)
}
function fleck(type,x,y,size){
 let el=document.createElement('span')
 el.className=type;el.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+size+'%'
 if(type==='shine')el.textContent='✦'
 care.coat.append(el)
 return el
}
function effect(x,y){
 let c=care,k=c.k
 if(k===0){
 for(let j=0;j<4;j++){
 let u=Math.max(.17,Math.min(.83,x+(Math.random()-.5)*.19)),v=Math.max(.17,Math.min(.88,y+(Math.random()-.5)*.14))
 if(v>.30&&v<.53&&u>.32&&u<.8)v=.6
 fleck('foam',u,v,6+Math.random()*10)
 }
 }else if(k===1||k===2){
 const spots=[...c.coat.querySelectorAll(k===1?'.foam':'.wet')]
 spots.sort((a,b)=>distance(a)-distance(b))
 function distance(s){return Math.hypot(parseFloat(s.style.left)/100-x,parseFloat(s.style.top)/100-y)}
 const remaining=Math.ceil(c.initialSpots*(1-Math.min(1,c.distance/(k===1?1.15:1.35))))
 spots.slice(0,Math.max(0,spots.length-remaining)).forEach(s=>s.remove())
 if(k===1){
 let dot=fleck('wet',x,Math.min(.91,y+.1),5)
 anim(dot,[{translate:'0 -25px',opacity:.2},{translate:'0 0',opacity:1}],200)
 for(let i=0;i<5;i++){
 let rain=fleck('wet',x+(Math.random()-.5)*.19,y,2.7)
 rain.className='wet rain'
 anim(rain,[{translate:'25px -45px'},{translate:'-10px 14px',opacity:0}],300).then(()=>rain.remove())
 }
 }
 }else{
 let star=fleck('shine',x,y,6)
 anim(star,[{translate:'0 0'},{translate:'0 -38px',opacity:0}],520).then(()=>star.remove())
 }
 while(c.coat.childElementCount>110)c.coat.firstChild.remove()
}
function finishPass(){
 let c=care
 c.finished=true
 if(c.k===1){
 c.coat.replaceChildren()
 for(let j=0;j<16;j++)fleck('wet',.21+Math.random()*.57,.56+Math.random()*.32,4+Math.random()*2)
 }else if(c.k===2)c.coat.replaceChildren()
 tone(830);tone(1040,.15)
 feelGood(1)
 if(c.k<2){
 c.initialSpots=c.coat.querySelectorAll(c.k===0?'.foam':'.wet').length;nextTool(c.k+1)
 }else{
 hearts(c.friend)
 $('careMeter').firstElementChild.textContent=c.k===2?'Sạch thơm rồi!':'Mượt quá!'
 let replies=['Thỏ Bông thích quá!','Meo meo, thích quá!','Gâu gâu, vui quá!','Chíp chíp, thích quá!']
 speak(replies[state.pet]+' Cảm ơn bé nhé!')
 stageEl.querySelector('.tools').innerHTML='<button class="kit gold" data-kit="'+(c.k===2?3:0)+'">'+bathIcon(c.k===2?3:0)+(c.k===2?'Chải lông':'Tắm')+'</button><button id="careExit">Chơi tiếp</button>'
 }
}
function rub(e){
 const g=stroke,c=care
 if(!g||g.id!==e.pointerId||!c)return
 let r=c.friend.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 let dx=x-g.x,dy=y-g.y,ds=Math.hypot(dx,dy)
 let contact=Math.hypot(x-.5,y-.54)<.49
 let shift=c.k===1?32:0
 move(g.tool,e.clientX+shift,e.clientY-shift,dx>0?9:-9)
 const active=contact&&g.inside
 g.x=x;g.y=y;g.inside=contact
 if(!active||ds<.001)return
 const span=Math.hypot(c.vx,c.vy)
 if(span>.15&&(c.vx*dx+c.vy*dy)<-span*ds*.35){
 c.turns++;c.vx=0;c.vy=0
 }
 c.vx+=dx;c.vy+=dy;c.distance+=Math.min(.22,ds)
 let progress=Math.min(1,c.distance/[1.45,1.15,1.35,1.85][c.k],c.k===3?(1+c.turns)/3:1)
 c.bar.style.width=progress*100+'%'
 if(c.distance-c.lastFx>.045){
 c.lastFx=c.distance;effect(x,y);feelGood(dx)
 if(performance.now()-c.lastTone>220){
 c.lastTone=performance.now();tone([690,520,430,610][c.k]+Math.random()*110)
 }
 }
 if(progress>=1){
 endRub(e);finishPass()
 }
}
function endRub(e){
 if(!stroke||stroke.id!==e.pointerId)return
 stroke.tool.remove();stroke=null
}
stageEl.addEventListener('pointerdown',e=>{
 if(place!==1||busy||grip||stroke||e.button!==0)return
 const b=e.target.closest('button')
 if(!b)return
 let a=b.dataset.act
 if(a==='wash'||a==='brush'){
 stageEl.setPointerCapture(e.pointerId)
 enterCare(a==='wash'?0:3)
 }else if(care&&(b.id==='friend'||b.hasAttribute('data-kit'))){
 if(care.finished){
 if(!b.hasAttribute('data-kit')){feelGood(1);return}
 stageEl.setPointerCapture(e.pointerId)
 nextTool(+b.dataset.kit)
 }else if(b.id!=='friend'&&+b.dataset.kit!==care.k){
 speak(prompts[care.k]);return
 }else stageEl.setPointerCapture(e.pointerId)
 }else return
 e.preventDefault()
 const tool=document.createElement('div')
 tool.className='pickup';tool.innerHTML=bathIcon(care.k)
 document.body.appendChild(tool)
 stroke={tool,id:e.pointerId,x:0,y:0,inside:false}
 rub(e)
},true)
stageEl.addEventListener('pointermove',rub)
for(let type of ['pointerup','pointercancel','lostpointercapture'])stageEl.addEventListener(type,endRub)
stageEl.addEventListener('click',e=>{
 if(!care)return
 e.stopImmediatePropagation()
 if(e.target.closest('#careExit')){draw('Bé muốn chơi gì tiếp nào?');return}
 if(!e.detail&&e.target.closest('[data-kit]')&&care.finished)nextTool(+e.target.closest('[data-kit]').dataset.kit)
},true)

