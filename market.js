const aisles=[[57,58,59,60],[8,9,10,11],[200,201,202,203]]
const aisleNames=['Rau củ','Trái cây','Bánh và sữa']
Object.assign(names,{200:'Sữa tươi',201:'Bánh mì',202:'Phô mai',203:'Sữa chua'})
goods.push(...aisles[2])
const newTrip=()=>({aisle:0,step:'browse',items:[],coins:0})
if(!state.trip){
 state.trip=newTrip()
 for(const [id,n] of Object.entries(state.cart))for(let j=0;j<n;j++)state.trip.items.push({id:+id})
 state.cart={}
}
let shopHand=null
function stopMarket(){
 if(shopHand)shopHand.sprite?.remove()
 shopHand=null
}
const needScale=item=>item.id<200&&!item.weighed
const marketJobs={
 weigh:{verb:'Cân hàng',target:193,match:needScale,hint:'Kéo từng món lên cân để nhận tem nhé!'},
 scan:{verb:'Quét mã',target:194,match:item=>!item.scanned,hint:'Đưa từng mã qua vạch đỏ. Bíp!'},
 pay:{verb:'Trả xu',target:195,hint:'Mỗi món một xu. Bé đưa từng xu cho bác Gấu nhé!'},
 pack:{verb:'Xếp túi',target:196,match:item=>!item.packed,hint:'Xếp từng món vào túi giấy nhé!'},
 home:{verb:'Mang về',target:0,hint:'Kéo túi hàng đến Thỏ Bông để mang về nhà nhé!'}
}
function marketHint(){
 let t=state.trip
 return t.step==='browse'?aisleNames[t.aisle]+'. Kéo đồ vào xe, rồi đẩy xe sang phải nhé!':marketJobs[t.step].hint
}
function shopButton(command,html,cls='',attr=''){
 return '<button data-shop="'+command+'" class="'+cls+'" '+attr+'>'+html+'</button>'
}
function barcode(){return '<span class="codeSticker">'+pic(199)+'</span>'}
function marketScene(){
 const t=state.trip,n=t.items.length
 stageEl.classList.add('market')
 if(t.step==='browse'){
 stageEl.style.backgroundImage='url(shelves.png)'
 const rows=aisles.map((ids,i)=>'<div class="goodsRow">'+ids.map(id=>{
 let qty=t.items.filter(x=>x.id===id).length
 return shopButton('pick:'+id,pic(id)+'<span>'+names[id]+'</span>'+(qty?'<b class="stock">'+qty+'</b>':''),'plain grocery',i===t.aisle?'':'inert')
 }).join('')+'</div>').join('')
 const strip='<div id="goodsStrip" style="transform:translateX(-'+t.aisle*100+'%)">'+rows+'</div>'
 const head='<div class="shopTitle">'+shopButton('previous','‹','','aria-label="Quầy trước"')+'<span>'+aisleNames[t.aisle]+' · '+(t.aisle+1)+'/3</span>'+shopButton('next','›','','aria-label="Quầy tiếp theo"')+'</div>'
 const inside=t.items.slice(-4).map(item=>pic(item.id)).join('')
 const cart=shopButton('push',pic(192)+'<span class="cartGoods">'+inside+'</span><b class="stock">'+n+'</b>','plain','id="trolley" aria-label="Đẩy xe"')
 return head+strip+cart+'<div id="laneButtons">'+(n?shopButton('undo','↶ Bỏ bớt'):'')+shopButton('checkout',pic(204)+'Tính tiền →','gold')+'</div>'
 }
 const job=marketJobs[t.step],remaining=t.items.map((item,i)=>({...item,i})).filter(job.match||(()=>false))
 let count=t.step==='pay'?t.coins:t.step==='home'?1:t.step==='weigh'?t.items.filter(x=>x.weighed).length:n-remaining.length
 let max=t.step==='home'?1:t.step==='weigh'?t.items.filter(x=>x.id<200).length:n
 let head='<div class="shopTitle"><span>'+job.verb+' · '+count+' / '+max+'</span><span class="shopMeter"><b style="width:'+count/max*100+'%"></b></span></div>'
 let source='',label='',targetExtras=''
 if(t.step==='pay'){
 source=shopButton('give',pic(197)+'<span>× '+(n-t.coins)+'</span>','plain coinSource','aria-label="Đưa một xu"')
 label='Còn '+(n-t.coins)+' xu'
 }else if(t.step==='home'){
 source=shopButton('take',pic(196)+'<span class="bagTop">'+t.items.slice(-3).map(i=>pic(i.id)).join('')+'</span>','plain fullBag','aria-label="Túi đã đầy"')
 label='Mang về'
 }else{
 source=remaining.slice(0,4).map(x=>shopButton('item:'+x.i,pic(x.id)+(t.step==='scan'?barcode():''),'plain counterItem','aria-label="'+names[x.id]+'"')).join('')
 label=remaining.length>4?'Còn '+remaining.length+' món':t.step==='weigh'?'Đưa lên cân':t.step==='scan'?'Đưa qua vạch':'Bỏ vào túi'
 }
 if(t.step==='scan')targetExtras='<span class="beam"></span>'
 if(t.step==='pack')targetExtras='<span class="bagTop">'+t.items.filter(i=>i.packed).slice(-3).map(i=>pic(i.id)).join('')+'</span>'
 const left='<div class="shopQueue qa'+Math.min(remaining.length,4)+'">'+source+'</div>'
 const right='<div id="counterTarget" class="station-'+t.step+'">'+pic(job.target)+targetExtras+'</div>'
 return head+left+right+'<div class="counterLabel">'+label+' →</div>'+(t.step==='home'?'':'<div class="cashier">'+pic(204)+'</div>')+
 (['weigh','scan'].includes(t.step)||t.step==='pay'&&t.coins===0?shopButton('more','‹ Mua thêm','shopBack'):'')+
 '<div id="marketTalk" aria-live="polite"></div>'
}
function rollMarket(dx){
 let strip=$('goodsStrip'),cart=$('trolley')
 if(!cart)return
 const w=stageEl.clientWidth
 const x=Math.max(-w*.12,Math.min(dx,w*.27))
 cart.style.transform='translateX('+x+'px) rotate('+Math.sin(dx/12)*2+'deg)'
 strip.style.transform='translateX('+(-100*state.trip.aisle-x/w*145)+'%)'
 stageEl.style.backgroundPosition='calc(50% - '+x*.45+'px) center'
}
async function switchAisle(dir){
 let t=state.trip,next=t.aisle+dir
 if(next>2&&t.items.length)return checkout()
 if(next>2)next=0
 if(next<0)next=2
 busy=true
 try{
 let cart=$('trolley'),strip=$('goodsStrip')
 tone(430);tone(570,.13)
 await Promise.all([anim(cart,[{transform:getComputedStyle(cart).transform},{transform:'translateX('+dir*stageEl.clientWidth*.22+'px)'},{transform:'translateX(0)'}],460),
 anim(strip,[{transform:getComputedStyle(strip).transform},{transform:'translateX(-'+next*100+'%)'}],460)])
 t.aisle=next;rollMarket(0);stageEl.style.backgroundPosition='';draw()
 }finally{busy=false}
}
function checkout(){
 let t=state.trip
 if(!t.items.length)return speak('Mình chọn một món trước nhé!')
 t.step=t.items.some(needScale)?'weigh':t.items.some(i=>!i.scanned)?'scan':'pay'
 stageEl.style.backgroundPosition=''
 draw()
}
function marketPress(e){
 if(place!==3||busy||shopHand||grip||e.button!==0)return
 const el=e.target.closest('[data-shop]')
 if(!el)return
 const [cmd,key]=el.dataset.shop.split(':')
 if(!['push','pick','give','take','item'].includes(cmd))return
 const id=cmd==='pick'?+key:cmd==='give'?197:cmd==='take'?196:state.trip.items[+key]?.id
 shopHand={step:state.trip.step,p:e.pointerId,el,cmd,key:+key,id,x:e.clientX,y:e.clientY,target:cmd==='pick'?$('trolley'):$('counterTarget')}
 el.setPointerCapture(e.pointerId)
}
function marketMove(e){
 const g=shopHand
 if(!g||g.p!==e.pointerId)return
 const x=e.clientX,y=e.clientY,dx=x-g.x
 if(!g.drag&&Math.hypot(dx,y-g.y)<6)return
 g.drag=true
 if(g.cmd==='push')return rollMarket(dx)
 if(!g.sprite){
 g.sprite=ghost(g.id,Math.min(104,innerWidth*.2));g.el.style.opacity=.4
 if(state.trip.step==='scan')g.sprite.insertAdjacentHTML('beforeend',barcode())
 g.target.classList.add('aim')
 }
 move(g.sprite,x,y-8)
 g.target.classList.toggle('near',inside(g.target,x,y,20))
}
function marketRelease(e){
 const g=shopHand
 if(!g||g.p!==e.pointerId)return
 shopHand=null;g.sprite?.remove();g.el.style.opacity=''
 g.target?.classList.remove('aim','near')
 const x=e.clientX,y=e.clientY
 if(g.cmd==='push'){
 let dx=x-g.x
 if(e.type==='pointerup'&&(!g.drag||Math.abs(dx)>stageEl.clientWidth*.11))return switchAisle(dx< -6?-1:1)
 rollMarket(0);return
 }
 if(e.type!=='pointerup')return
 if(g.drag&&!inside(g.target,x,y,23))return speak(marketHint())
 doMarket(g,g.drag?[x,y]:point(g.el))
}
async function doMarket(g,from){
 if(busy)return
 const t=state.trip,n=t.items.length
 busy=true
 try{
 const item=t.items[g.key],id=g.id,where=point(g.target)
 tone(560)
 if(g.cmd==='pick'){
 t.items.push({id})
 if(!g.drag)await launch(id,from,where,380,60,40)
 draw(names[id]+'. Xe có '+(n+1)+' món rồi!')
 return await anim($('trolley'),[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'0deg'}],250)
 }
 const report=text=>{if($('marketTalk'))$('marketTalk').textContent=text}
 if(!g.drag)await launch(id,from,where,350,68,36)
 if(t.step==='weigh'){
 const product=document.createElement('div');product.className='onScale';product.innerHTML=pic(id)
 g.target.appendChild(product)
 await anim(g.target,[{translate:'0 0'},{translate:'0 9px'},{translate:'0 0'}],310)
 product.insertAdjacentHTML('beforeend',barcode());tone(970)
 report('✓ Đã cân '+names[id].toLowerCase())
 await wait(520);item.weighed=true
 if(!t.items.some(needScale))t.step='scan'
 }else if(t.step==='scan'){
 g.target.classList.add('scanned');tone(1150,.04)
 report('✓ '+names[id]+' · 1 xu')
 await wait(450);item.scanned=true
 if(t.items.every(x=>x.scanned))t.step='pay'
 }else if(t.step==='pay'){
 tone(860,.08);tone(1130,.2)
 await anim(g.target,[{translate:'0 0'},{translate:'0 -8px'},{translate:'0 0'}],340)
 t.coins++
 if(t.coins===n)t.step='pack'
 }else if(t.step==='pack'){
 await anim(g.target,[{scale:1},{scale:1.14},{scale:1}],330)
 item.packed=true
 if(t.items.every(x=>x.packed))t.step='home'
 }else if(t.step==='home'){
 for(let it of t.items)add(it.id)
 state.trip=newTrip();place=0;draw('Mình về nhà rồi! Bé mang đồ vào bếp nhé!');hearts($('bunny'));return
 }
 const same={weigh:'Cân tiếp nào!',scan:'Quét tiếp nào!',pay:'Còn '+(n-t.coins)+' xu nữa!',pack:'Bỏ thêm vào túi nhé!'}
 draw(g.step===t.step?same[t.step]:'')
 }finally{busy=false}
}
stageEl.addEventListener('pointerdown',marketPress)
stageEl.addEventListener('pointermove',marketMove)
for(const type of ['pointerup','pointercancel','lostpointercapture'])stageEl.addEventListener(type,marketRelease)
stageEl.addEventListener('click',e=>{
 const b=e.target.closest('[data-shop]')
 if(!b||busy||shopHand)return
 const cmd=b.dataset.shop,t=state.trip
 if(cmd==='previous'||cmd==='next')return switchAisle(cmd==='previous'?-1:1)
 if(cmd==='undo'){let removed=t.items.pop();draw('Đã trả '+names[removed.id]+' lên kệ.')}
 if(cmd==='checkout')checkout()
 if(cmd==='more'){t.step='browse';draw()}
})
