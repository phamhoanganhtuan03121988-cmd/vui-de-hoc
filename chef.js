let cookingHand=null
const sliceId=id=>152+[57,60,9,10,8,11,59,58].indexOf(id)
const orderFor=c=>c.order||recipes[c.k]
const currentRaw=c=>orderFor(c)[c.step]
const phase=c=>c.step===3?(c.served===3?'feed':'ladle'):c.prep||'choose'
function stopChef(){cookingHand?.el.remove();cookingHand=null}
function chefHint(c){
 const n=names[currentRaw(c)]?.toLowerCase()
 return {choose:c.step?'Rửa tiếp '+n+' nhé! Kéo vào chậu nào!':'Kéo một món vào chậu để rửa nhé!',wash:'Xoa qua lại cho '+n+' sạch nào!',cut:'Vuốt dao đồ chơi xuống để cắt từng miếng nhé!',put:'Bé thả từng miếng vào '+['nồi','máy xay','tô','nồi'][c.k]+' nhé!',ladle:'Kéo muôi từ món vừa làm sang tô nhé!',feed:'Múc một thìa từ tô rồi đưa đến miệng Thỏ nhé!'}[phase(c)]
}
function chefScene(c){
 stageEl.classList.add('chef')
 const p=phase(c),food=currentRaw(c),list=orderFor(c),vessel=[147,140,148,147][c.k]
 let panel='',bar='',count=0,goal=3
 const piece=(id,kind,body,desc)=>'<button id="'+id+'" data-chef="'+kind+'" class="plain prop" aria-label="'+desc+'">'+body+'</button>'
 const container=(id,sprite,ids,desc)=>piece(id,id,pic(sprite)+'<span class="fill meal'+c.k+' level'+ids.length+'">'+ids.map(pic).join('')+'</span>',desc)
 const portions=n=>Array.from({length:n},(_,i)=>sliceId(list[i%2]))
 if(p==='choose'||p==='wash'){
 panel=piece('sink',p,pic(144)+'<span class="tap">'+pic(151)+'</span>'+(p==='wash'?'<span class="produce">'+pic(food)+'<span class="dirt"></span></span>':''),'Chậu rửa')
 if(p==='choose'){
 bar=list.slice(c.step).map(id=>'<button data-chef="raw" data-food="'+id+'">'+pic(id)+names[id]+' · '+(state.bag[id]||0)+'</button>').join('')
 if(list.slice(c.step).some(id=>!state.bag[id]))bar+=tool('go:3',131,'Đi chợ','gold')
 }else{count=c.rub||0;goal=1.2;bar='<span class="cue">↔ Xoa sạch</span>'}
 }else if(p==='cut'){
 count=c.cuts||0;goal=2
 panel=piece('board','cut',pic(145)+'<span class="produce" style="width:'+(49-count*13)+'%">'+pic(food)+'</span><span class="guide">↓</span><span class="offcut">'+Array.from({length:count},()=>pic(sliceId(food))).join('')+'</span>','Thớt và '+names[food])
 bar=piece('blade','cut',pic(146),'Dao đồ chơi')
 }else if(p==='put'){
 count=c.pieces.length
 let contents=(c.step? [sliceId(list[0]),sliceId(list[0])]:[]).concat(c.pieces.map(()=>sliceId(food)))
 panel=container('cooker',vessel,contents,'Thả vào đây')
 bar=[0,1,2].map(i=>c.pieces.includes(i)?'<span class="slot">✓</span>':piece('chunk'+i,'put',pic(sliceId(food)),'Miếng '+(i+1))).join('')
 }else{
 const feeding=p==='feed'
 count=feeding?c.eaten||0:c.served||0
 panel=container('bowl',148,portions(feeding?3-count:count),'Tô của bé')
 if(feeding){
 panel+=piece('guest','guest',pic(0),'Thỏ Bông')
 }else{
 panel+=container('source',[132,140,141,142][c.k],portions(3-count),names[meals[c.k]])
 if(c.k===0||c.k===3)panel+='<div class="steam"><i></i><i></i><i></i></div>'
 }
 bar=piece('scoop',p,pic(feeding?150:149),feeding?'Muỗng nhỏ':'Muôi')+'<span class="cue">'+count+' / 3</span>'
 }
 const word={choose:'Chọn món',wash:'Rửa sạch',cut:'Cắt miếng',put:'Thả vào',ladle:'Múc ra tô',feed:'Mời Thỏ'}[p]
 return '<div id="chefLabel">'+word+'<span id="cookTrack"><b style="width:'+100*count/goal+'%"></b></span></div>'+panel+'<div class="tools">'+bar+tool('cancel',null,'Đổi món')+'</div>'
}
function beginPrep(c,id){
 if(!state.bag[id])return speak('Mình đi siêu thị lấy '+names[id]+' nhé!')
 if(id!==currentRaw(c))c.order=orderFor(c).slice().reverse()
 c.prep='wash';c.rub=0;draw()
}
function waterFx(el,x,y){
 let dot=document.createElement('span');dot.className='rinseDrop'
 dot.style.left=x+'px';dot.style.top=y+'px';document.body.appendChild(dot)
 anim(dot,[{translate:'0px 0px'},{translate:(Math.random()*110-55)+'px -35px'},{translate:(Math.random()*130-65)+'px 30px',opacity:0}],410).then(()=>dot.remove())
}
async function transfer(c,p,to){
 const feeding=p==='feed',from=feeding?$('bowl'):$('source'),target=feeding?$('guest'):$('bowl')
 let idx=feeding?c.eaten||0:c.served||0,id=sliceId(orderFor(c)[idx%2])
 if(feeding){
 target.classList.add('delighted');const portion=$('bowl').querySelector('.fill .pic');if(portion)portion.style.visibility='hidden'
 target.insertAdjacentHTML('beforeend',happyFace(0))
 target.classList.add('enjoy')
 await eat(target,id,to||point(from),0)
 if(place!==2||state.cooking!==c)return
 c.eaten=idx+1
 if(c.eaten===3){
 hearts(target);save();await wait(600);state.cooking=null
 draw('Thỏ no rồi, ngon quá! Cảm ơn đầu bếp nhỏ nhé!');return
 }
 }else{
 await launch(id,to||point(from),point(target),to?220:530,55,35)
 c.served=idx+1
 }
 tone(720+idx*80)
 draw(idx===2?'':feeding?['Ngon quá! Thêm một thìa nào!','Còn một thìa nữa thôi!'][idx]:['Một muôi rồi! Múc tiếp nhé!','Hai muôi rồi, thêm một muôi nữa!'][idx])
}
function chefStart(e){
 let b=e.target.closest('[data-chef]'),c=state.cooking
 if(!b||!c||busy||grip||cookingHand||e.button!==0)return
 let p=phase(c),kind=b.dataset.chef,id=Number(b.dataset.food)
 if(p==='choose'&&kind!=='raw'||p==='put'&&kind!=='put'||p==='feed'&&kind==='guest'||p==='ladle'&&kind==='bowl')return
 let feeding=p==='feed',scoop=feeding||p==='ladle'
 let icon={choose:id,wash:currentRaw(c),cut:146,put:sliceId(currentRaw(c)),ladle:149,feed:150}[p]
 let goal={choose:'sink',wash:'sink',cut:'board',put:'cooker',ladle:'bowl',feed:'guest'}[p]
 let el=ghost(icon,Math.min(110,innerWidth*.23));el.style.visibility='hidden'
 let source=scoop?$(feeding?'bowl':'source'):null
 cookingHand={b,c,p,id,goal:$(goal),el,source,loaded:source===b,x:e.clientX,y:e.clientY,dist:0,started:false}
 b.setPointerCapture(e.pointerId);cookingHand.pointer=e.pointerId
}
function chefMove(e){
 let g=cookingHand
 if(!g||e.pointerId!==g.pointer)return
 let {b,c,p,el,goal,source}=g,x=e.clientX,y=e.clientY,dx=x-g.x,dy=y-g.y
 if(!g.started&&Math.hypot(dx,dy)<5)return
 g.started=true;g.x=x;g.y=y
 if(p==='wash'){
 if(!inside(goal,x,y,14)){g.contact=false;return}
 let r=goal.getBoundingClientRect()
 let u=goal.querySelector('.produce')
 u.style.translate=Math.max(-r.width*.21,Math.min(r.width*.21,x-r.left-r.width/2))+'px '+Math.max(-20,Math.min(20,y-r.top-r.height*.5))+'px'
 if(g.contact)c.rub+=Math.min(.15,Math.hypot(dx,dy)/r.width)
 g.contact=true
 goal.querySelector('.dirt').style.opacity=Math.max(0,1-c.rub/1.2)
 if(!g.last||performance.now()-g.last>55){g.last=performance.now();waterFx(goal,x,y);tone(540+Math.random()*290)}
 $('cookTrack').firstChild.style.width=Math.min(100,c.rub/1.2*100)+'%'
 if(c.rub>=1.2){stopChef();c.prep='cut';c.cuts=0;draw();tone(945)}
 return
 }
 el.style.visibility='visible'
 if(p==='choose'||p==='put')b.style.opacity=.25
 if(p==='cut'){
 const rect=goal.getBoundingClientRect()
 if(inside(goal,x,y,10)){
 if(g.onBoard)g.dist=Math.max(0,g.dist+dy)
 g.onBoard=true
 if(g.dist>rect.height*.21){
 stopChef();crunch();c.cuts++
 if(c.cuts===2){c.prep='put';c.pieces=[]}
 draw(c.cuts===1?'Một nhát nữa nhé!':'');return
 }
 }else g.onBoard=false
 move(el,x+20,y-20);return
 }
 if(source){
 if(!g.loaded&&inside(source,x,y,14)){g.loaded=true;tone(600)}
 if(g.loaded&&!g.mark){
 g.mark=true
 el.insertAdjacentHTML('beforeend','<span class="spoonful">'+pic(sliceId(orderFor(c)[(p==='feed'?c.eaten||0:c.served||0)%2]))+'</span>')
 }
 source.classList.toggle('aim',!g.loaded)
 }
 goal.classList.toggle('aim',!source||g.loaded)
 goal.classList.toggle('near',inside(goal,x,y,18)&&(!source||g.loaded))
 move(el,x+(source?22:0),y-(source?22:8))
}
async function chefEnd(e){
 const g=cookingHand
 if(!g||e.pointerId!==g.pointer)return
 const {c,b,p,id,goal,source}=g
 b.style.opacity='';goal.classList.remove('aim','near');source?.classList.remove('aim')
 stopChef();save()
 if(e.type!=='pointerup')return
 const to=[e.clientX,e.clientY]
 if(p==='wash'||p==='cut'){if(!g.started)speak(chefHint(c));return}
 if(g.started&&!inside(goal,...to,20))return
 if(source&&(!g.loaded||!g.started))return speak(p==='feed'?'Kéo muỗng từ tô đến miệng Thỏ nhé!':'Đưa muôi qua món ăn rồi kéo sang tô nhé!')
 busy=true
 try{
 if(p==='choose')beginPrep(c,id)
 if(p==='put'){
 let food=currentRaw(c)
 if(!state.bag[food])return speak('Hết '+names[food]+' rồi. Ghé siêu thị nhé!')
 await launch(sliceId(food),g.started?to:point(b),point(goal),320,58,20)
 c.pieces.push(+b.id.slice(-1))
 if(c.pieces.length===3){add(food,-1);c.step++;c.prep='choose';c.pieces=[]}
 tone(770);draw()
 }
 if(source)await transfer(c,p,to)
 }finally{busy=false}
}
stageEl.addEventListener('pointerdown',chefStart)
stageEl.addEventListener('pointermove',chefMove)
for(let event of ['pointerup','pointercancel','lostpointercapture'])stageEl.addEventListener(event,chefEnd)
