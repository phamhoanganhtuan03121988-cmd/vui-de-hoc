const cropsById={
 57:{fruit:166,stages:[164,165,166],hint:'Nắm lá, nhổ cà rốt lên rồi kéo vào giỏ nhé!'},
 10:{fruit:171,stages:[164,168,169,170],hint:'Dâu đỏ rồi! Hái từng quả bỏ vào giỏ nhé!'},
 60:{fruit:174,stages:[164,172,173],hint:'Bắp chín rồi! Bẻ bắp cho vào giỏ nhé!'},
 59:{fruit:179,stages:[164,176,177,178],hint:'Bí ngô chín rồi! Kéo quả bí vào giỏ nhé!'},
 58:{fruit:183,stages:[164,180,181,182],hint:'Bông cải lớn rồi! Hái cho vào giỏ nhé!'}
}
function greenSprite(id){
 let j=id-176
 return '<b aria-hidden="true" class="pic" style="background-image:url(greens.png);background-size:400% 200%;background-position:'+j%4*100/3+'% '+Math.floor(j/4)*100+'%"></b>'
}
state.beds??=state.plots.map((old,i)=>({phase:[0,3,5][old],id:state.crops[i],picked:[],loose:[]}))
let fieldHand=null,growthTimer,focusBed=0,chosenTool=null
function stopGarden(){
 clearTimeout(growthTimer)
 if(fieldHand)fieldHand.icon.remove()
 fieldHand=null;chosenTool=null
}
const bedAt=i=>$('bed'+i)
function gardenHint(i=focusBed){
 let b=state.beds[i]
 return ['Cầm xẻng kéo vào đất để đào hố nhé!','Bé chọn hạt rồi kéo vào hố nhé!','Kéo đất lấp hạt lại nào!','Kéo bình tưới đến luống của bé nhé!','Mầm xanh đang lớn dần!',cropsById[b.id].hint][b.phase]
}
function bedView(b,i){
 let p=b.phase,info=cropsById[b.id],plant='',label=['Đào đất','Gieo hạt','Lấp đất','Tưới','Đang lớn',b.id===57?'Nhổ lên':'Thu hoạch'][p]
 if(p===0)plant='<span class="digmark">＋</span>'
 if(p===1||p===2)plant='<span class="earth">'+pic(162)+'</span>'
 if(p===2)plant+='<span class="seeded">'+pic(163)+'</span>'
 if(p>=3)plant='<span class="earth mound">'+pic(161)+'</span>'
 if(p===4){
 let j=Math.min(info.stages.length-1,Math.max(0,Math.floor((Date.now()-b.start)/1650)))
 plant+='<span class="crop age'+j+(b.id===57&&j===2?' rooted':'')+'">'+pic(info.stages[j])+'</span>'
 label=j===0?'Nảy mầm':j===1?'Lớn lên':b.id===57?'Củ lớn dần':b.id===58?'Ra bông':j===2?'Ra hoa':'Kết trái'
 }
 if(p===5){
 if(b.id!==57)plant+='<span class="crop mature">'+pic(({10:168,60:173,59:177,58:181})[b.id])+'</span>'
 let n=b.id===10?3:b.id===57?2:1
 for(let k=0;k<n;k++)if(!b.picked.includes(k)){
 let root=b.id===57&&!b.loose.includes(k)
 plant+='<span data-pick="'+k+'" class="harvest fruit'+b.id+' part'+k+(root?' rooted':'')+'">'+pic(info.fruit)+'</span>'
 }
 if(b.id===57&&b.picked.length+b.loose.filter(n=>!b.picked.includes(n)).length<2)label='↑ Nhổ lên'
 else if(b.loose.length)label='Cho vào giỏ'
 }
 return '<div class="gardenPlant">'+plant+'</div><span class="bedLabel">'+label+'</span>'
}
function farmButton(action,id,text){
 return '<button data-farm="'+action+'">'+pic(id)+text+'</button>'
}
function gardenScene(){
 stageEl.classList.add('garden')
 const beds=state.beds.map((b,i)=>'<button class="plain bed" id="bed'+i+'" data-bed="'+i+'">'+bedView(b,i)+'</button>').join('')
 const seeds=state.beds.some(b=>b.phase===1)

 const shelf=seeds?'<div class="seeds">'+[57,10,60,59,58].map(id=>farmButton('seed'+id,cropsById[id].fruit,names[id])).join('')+'</div>':''
 const tools=farmButton('dig',160,'Đào')+farmButton('cover',161,'Lấp đất')+farmButton('water',175,'Tưới')+'<button id="harvestBasket" data-farm="basket">'+pic(167)+'Giỏ · '+total(state.bag)+'</button>'
 growthTimer=setTimeout(updateGarden,60)
 return shelf+'<div class="gardenBeds">'+beds+'</div><div class="tools">'+tools+'</div>'
}
function updateGarden(){
 if(place!==4)return
 let growing=false
 state.beds.forEach((b,i)=>{
 if(b.phase!==4)return
 let step=Math.floor((Date.now()-b.start)/1650),end=cropsById[b.id].stages.length
 if(step>=end){
 b.phase=5;save();bedAt(i).innerHTML=bedView(b,i);tone(810);tone(1020,.17)
 if(!fieldHand&&!$('basket').open){focusBed=i;speak(gardenHint(i))}
 }else{
 growing=true
 if(b.frame!==step){
 b.frame=step;bedAt(i).innerHTML=bedView(b,i);tone(500+step*95)
 if(!fieldHand&&!$('basket').open&&step===2&&[10,59].includes(b.id))speak('Nhìn kìa! Cây ra hoa rồi!')
 }
 }
 })
 if(growing)growthTimer=setTimeout(updateGarden,160)
}
function farmDust(el){
 const [x,y]=point(el)
 for(let k=-3;k<=3;k++)launch(161,[x,y],[x+k*14,y+8],450,25,28+Math.random()*35)
}
function toolPhase(a){return a.startsWith('seed')?1:({dig:0,cover:2,water:3,pick:5})[a]}
function setTool(a){
 chosenTool=a
 stageEl.querySelectorAll('[data-farm]').forEach(b=>b.classList.toggle('chosen',b.dataset.farm===a))
 state.beds.forEach((b,i)=>bedAt(i).classList.toggle('waiting',toolPhase(a)===b.phase))
}
async function farmDo(a,i,from){
 const b=state.beds[i],bed=bedAt(i)
 if(b.phase!==toolPhase(a))return speak(gardenHint(i))
 focusBed=i;busy=true
 try{
 if(a==='dig'){
 await launch(160,from,point(bed),340,88,15);farmDust(bed);crunch()
 b.picked=[];b.loose=[]
 }else if(a.startsWith('seed')){
 b.id=+a.slice(4)
 await launch(163,from,point(bed),390,58,38)
 }else if(a==='cover'){
 await launch(161,from,point(bed),300,92,20);farmDust(bed);crunch()
 }else if(a==='water'){await pour(bed);b.start=Date.now();b.frame=-1}
 b.phase++;tone(720);draw()
 }finally{busy=false}
}
function farmDown(e){
 if(place!==4||busy||fieldHand||grip||e.button!==0)return
 let el=e.target.closest('[data-farm],[data-bed]')
 if(!el)return
 let action=el.dataset.farm,i=Number(el.dataset.bed),b=state.beds[i]
 if(action==='basket')return
 let fruit=e.target.closest('[data-pick]')
 if(b&&b.phase===5&&!fruit)fruit=el.querySelector('[data-pick]')
 if(fruit)action='pick'
 if(!action)action=chosenTool&&toolPhase(chosenTool)===b.phase?chosenTool:['dig',null,'cover','water'][b.phase]
 if(!action){focusBed=i;speak(gardenHint(i));return}
 const id=action==='pick'?cropsById[b.id].fruit:action.startsWith('seed')?163:({dig:160,cover:161,water:175})[action]
 const icon=ghost(id,Math.min(115,innerWidth*.21));icon.style.visibility='hidden'
 fieldHand={p:e.pointerId,el,action,i,fruit,icon,x:e.clientX,y:e.clientY,pulled:fruit&&(b.id!==57||b.loose.includes(+fruit.dataset.pick))}
 el.setPointerCapture(e.pointerId)
 if(action!=='pick')setTool(action)
 else $('harvestBasket').classList.add('aim')
}
function farmMove(e){
 let g=fieldHand
 if(!g||g.p!==e.pointerId)return
 let x=e.clientX,y=e.clientY
 if(!g.drag&&Math.hypot(x-g.x,y-g.y)<5)return
 g.drag=true
 if(g.fruit){
 if(!g.pulled){
 const up=Math.max(0,g.y-y)
 g.fruit.style.translate='0 -'+up+'px'
 if(up<Math.min(48,stageEl.clientWidth*.085)){g.fruit.style.clipPath='inset(0 0 '+Math.max(0,40-up)+'%)';return}
 g.pulled=true
 state.beds[g.i].loose.push(+g.fruit.dataset.pick);save()
 farmDust(g.fruit);tone(795)
 }
 g.fruit.style.visibility='hidden'
 $('harvestBasket').classList.toggle('near',inside($('harvestBasket'),x,y,24))
 }else state.beds.forEach((b,i)=>bedAt(i).classList.toggle('near',b.phase===toolPhase(g.action)&&inside(bedAt(i),x,y,5)))
 g.icon.style.visibility='visible'
 move(g.icon,x,y-12,g.action==='water'?26:g.action==='dig'?-15:0)
}
async function farmEnd(e){
 let g=fieldHand
 if(!g||g.p!==e.pointerId)return
 fieldHand=null;g.icon.remove()
 let {action:a,i,el,fruit}=g,x=e.clientX,y=e.clientY
 $('harvestBasket').classList.remove('aim','near')
 stageEl.querySelectorAll('.bed').forEach(b=>b.classList.remove('near'))
 if(fruit){
 fruit.style.visibility='';fruit.style.translate=''
 let b=state.beds[i]
 if(e.type==='pointerup'&&g.pulled&&(inside($('harvestBasket'),x,y,24)||inside($('bag'),x,y,22))&&g.drag){
 b.picked.push(+fruit.dataset.pick)
 add(b.id,1);tone(780);tone(995,.12)
 const id=b.id,finished=b.picked.length===(id===10?3:id===57?2:1)
 if(finished)state.beds[i]={phase:0,id,picked:[],loose:[]}
 draw(names[id]+' vào giỏ rồi! '+(finished?'Bé trồng thêm nhé!':'Còn nữa kìa!'))
 anim($('harvestBasket'),[{scale:1},{scale:1.15},{scale:1}],350)
 }else{
 bedAt(i).innerHTML=bedView(b,i)
 speak(g.pulled?'Kéo vào giỏ bên dưới nhé!':gardenHint(i))
 }
 return
 }
 if(e.type!=='pointerup'){setTool(null);return}
 if(!g.drag&&el.dataset.farm){
 if(!state.beds.some(b=>b.phase===toolPhase(a)))speak(gardenHint())
 else speak(a.startsWith('seed')?'Hạt '+names[+a.slice(4)]+'. Kéo vào hố nhé!':'Bé kéo tới ô sáng nhé!')
 return
 }
 let target=state.beds.findIndex((b,j)=>b.phase===toolPhase(a)&&inside(bedAt(j),x,y,8))
 if(target<0){speak(gardenHint());return}
 await farmDo(a,target,g.drag?[x,y]:point(stageEl.querySelector('.chosen')||el))
}
stageEl.addEventListener('pointerdown',farmDown)
stageEl.addEventListener('pointermove',farmMove)
for(let type of ['pointerup','pointercancel','lostpointercapture'])stageEl.addEventListener(type,farmEnd)
stageEl.addEventListener('click',e=>{if(e.target.closest('#harvestBasket'))$('bag').click()})
