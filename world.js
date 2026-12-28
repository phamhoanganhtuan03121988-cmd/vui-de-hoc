const $=id=>document.getElementById(id),stageEl=$('stage')
const title=['Bản đồ','Nhà thú','Nhà bếp','Siêu thị','Vườn rau'],icons=[0,2,132,131,129],places=[1,4,3,2]
const names={0:'Thỏ Bông',1:'Mèo Mơ',2:'Cún Đốm',3:'Gà Bông',8:'Táo',9:'Chuối',10:'Dâu tây',11:'Nho',57:'Cà rốt',58:'Bông cải',59:'Bí ngô',60:'Bắp',134:'Súp rau củ',135:'Sinh tố',141:'Salad quả',142:'Rau củ hấp'}
const veg=[57,58,59,60],goods=[...veg,8,9,10,11],meals=[134,135,141,142],recipes=[[57,60],[9,10],[8,11],[59,58]]
const storeKey='bong-village-1'
let state={bag:{57:1,60:1,8:1},plots:[0,0,0],crops:[57,10,60],cart:{},pet:0,cooking:null}
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey))||{})}catch{}
let place=0,voice='',silent=false,serial=0,ac,busy=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}}
function pic(id){if(id>=176&&id<192)return greenSprite(id);let j=id%16,file=id>=192?'market':id>=160?'garden':id>=144?'kitchen':id<16?'animals':id>=128?'props':'set'+Math.floor((id-32)/16)
 return '<b aria-hidden="true" class="pic" style="background-image:url('+file+'.png);background-position:'+j%4*100/3+'% '+Math.floor(j/4)*100/3+'%"></b>'}
function btn(action,body,css='',attr=''){return '<button class="'+css+'" data-act="'+action+'" '+attr+'>'+body+'</button>'}
const tool=(action,id,label,css='')=>btn(action,(id==null?'':pic(id))+label,css)
function tone(freq=550,delay=0){
 if(silent||!window.AudioContext)return
 ac??=new AudioContext()
 const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay
 osc.frequency.value=freq;osc.connect(gain);gain.connect(ac.destination);gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.4);osc.start(t);osc.stop(t+.4)
}
function speak(text,quiet=false){
 voice=text;$('speech').innerHTML=pic(0)+'<span>'+text+'</span>'
 let s=window.speechSynthesis,id=++serial
 if(!s)return
 s.cancel();if(quiet||silent)return
 function read(k){
 if(serial!==id)return
 let vs=s.getVoices().filter(v=>/^vi/i.test(v.lang)),v=vs.find(x=>/Hoài My|HoaiMy/i.test(x.name))||vs[0]
 if(!v&&k<12)return setTimeout(()=>read(k+1),160)
 if(!v){$('sound').textContent='🔈?';return}
 let u=new SpeechSynthesisUtterance(text);u.voice=v;u.rate=.88;u.pitch=1.14;u.lang='vi-VN'
 u.onerror=()=>{if(serial===id)$('sound').textContent='🔈?'}
 u.onstart=()=>{if(serial===id)$('sound').textContent='🔊'}
 s.speak(u)
 }
 read(0)
}
window.speechSynthesis?.getVoices()
$('speech').onclick=()=>speak(voice)
$('sound').onclick=()=>{silent=!silent;$('sound').textContent=silent?'🔇':'🔊';speak(voice)}
const total=obj=>Object.values(obj).reduce((sum,n)=>sum+n,0)
function add(id,n=1){state.bag[id]=(state.bag[id]||0)+n}
function point(el){let r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
function anim(el,frames,ms=650){return el.animate(frames,{duration:reduced?1:ms,easing:'ease-in-out'}).finished.catch(()=>{})}
function launch(id,from,to,ms=680,size=68,jump=70){
 if(reduced)return
 let e=document.createElement('div');e.className='particle';e.style.width=size+'px';e.innerHTML=pic(id);document.body.append(e)
 let [x,y]=from,[u,v]=to
 let frames=Array.from({length:25},(_,i)=>{let t=i/24;return {transform:'translate('+(x+(u-x)*t-size/2)+'px,'+(y+(v-y)*t-4*jump*t*(1-t)-size/2)+'px) rotate('+Math.sin(t*Math.PI)*20+'deg) scale('+(1-.4*t)+')',opacity:Math.min(1,5*(1-t))}})
 return anim(e,frames,ms).then(()=>e.remove())
}
function hearts(el){let [x,y]=point(el);for(let i=-2;i<=2;i++)launch(139,[x,y],[x+45*i,y-85],650+Math.random()*480,38,35);tone(740);tone(988,.18)}
function drops(el,bath=false){
 if(reduced)return
 let [x,y]=point(el)
 for(let i=0;i<24;i++){
 let p=document.createElement('div'),d=bath?12+Math.random()*25:7
 p.className='particle';p.style.cssText='width:'+d+'px;height:'+d+'px;border-radius:50%;background:radial-gradient(circle at 30% 22%,white,#83dafa99);border:1px solid white;left:'+(x+(Math.random()-.5)*(bath?170:86))+'px;top:'+(y+(bath?40:-90))+'px'
 document.body.appendChild(p)
 anim(p,[{opacity:0},{opacity:1,offset:.3},{transform:'translateY('+(bath?-165:120)+'px)',opacity:0}],440+Math.random()*740).then(()=>p.remove())
 }
}
function go(n,quiet=false){if(busy)return;place=n;draw('',quiet)}
function draw(message='',quiet=false){stopCare();stopChef();stopGarden();stopMarket()
 save()
 $('bag').innerHTML=pic(131)+' '+total(state.bag)
 $('links').innerHTML=(place?[0,...places.filter(i=>i!==place)]:[]).map(i=>tool('go:'+i,icons[i],title[i],!i?'gold':'')).join('')
 stageEl.style.backgroundImage='url(scene'+place+'.png)'
 stageEl.className=place?'room':'map'
 let body='',note=''
 if(place===0){
 note='Bé muốn đi đâu cùng Thỏ Bông?'
 body=places.map((id,j)=>btn('go:'+id,'<span class="tag">'+pic(icons[id])+title[id]+'</span>','spot','style="left:'+(j%2?52:2)+'%;top:'+(j>1?51:1)+'%"')).join('')+btn('hello',pic(0),'plain','id="bunny" aria-label="Thỏ Bông"')
 }
 if(place===1){
 let p=state.pet,food=[57,59,57,60][p]
 note='Chạm vào '+names[p]+' để vuốt ve nhé!'
 body='<div class="line petList">'+[0,1,2,3].map(i=>btn('pet:'+i,pic(i),p===i?'selected':'','aria-label="'+names[i]+'"')).join('')+'</div>'+btn('hug',pic(p),'hero plain','id="friend" aria-label="'+names[p]+'"')+'<div class="tools">'+tool('wash',136,'Tắm')+tool('brush',137,'Chải')+tool('play',138,'Chơi')+tool('feed:'+food,food,'Mời ăn')+'</div>'
 }
 if(place===4){body=gardenScene();note=gardenHint()}
 if(place===3){body=marketScene();note=marketHint()}
 if(place===2){
 let c=state.cooking
 if(!c){
 note='Hôm nay bé muốn làm món gì?'
 body='<div class="line recipe">'+meals.map((id,k)=>btn('cook:'+k,pic(id)+names[id]+'<div class="line">'+recipes[k].map(pic).join('')+'</div>','choice')).join('')+'</div>'
 }else{

 if(c.step!==2){body=chefScene(c);note=chefHint(c)}
 else{
 let k=c.k,recipe=c.order||recipes[k],device=[132,140,141,132][k],action=['Khuấy súp','Xay nhé','Trộn nhé','Hấp rau'][k]
 note=action+'!'
 body='<div class="tag" id="need">'+names[meals[k]]+recipe.map(i=>'<span class="line">'+pic(i)+'✓</span>').join('')+'</div>'+btn('stir',pic(device),'hero plain','id="dish" aria-label="'+note+'"')+'<div class="tools">'+tool('stir',k===1?140:133,action,'gold')+tool('cancel',null,'Đổi món')+'</div>'
 }
 }
 }
 stageEl.innerHTML=body+([0,1,4].includes(place)?'<div class="fly">'+pic(place===4?112:90)+'</div>':'')
 let guide=prepareHands();speak(message||guide||note,quiet)
}
$('bag').onclick=()=>{
 if(busy)return
 $('items').innerHTML=goods.filter(i=>state.bag[i]).map(i=>btn('read:'+i,pic(i)+names[i]+'<span class="qty">'+state.bag[i]+'</span>')).join('')||'<p>Giỏ trống rồi!</p>'
 $('basket').showModal();speak('Giỏ của bé có '+total(state.bag)+' món.')
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced?1:ms))
async function act(b,drop=null){
 const [a,id]=b.dataset.act.split(':'),i=Number(id),from=point(b),f=$('friend'),d=$('dish'),bag=point($('bag'))
 tone()
 if(a==='read')return speak(names[i])
 if(a==='hello'){hearts(b);return speak('Xin chào bé! Mình cùng đi chơi nào!')}
 if(a==='go'){
 if(!place){
 let bunny=$('bunny'),[x,y]=point(bunny),dx=from[0]-x,dy=from[1]-y
 await anim(bunny,[0,.25,.5,.75,1].map(t=>({transform:'translate('+dx*t+'px,'+(dy*t-(t===.25||t===.75?28:0))+'px)'})),570)
 }
 place=i;return draw()
 }
 if(a==='pet'){state.pet=i;return draw('Xin chào! Mình là '+names[i]+'!')}
 if(a==='wash'||a==='brush')return enterCare(a==='wash'?0:3)
 if(a==='hug'||a==='play'||a==='feed'){
 const [x,y]=point(f)
 if(a==='feed'){
 if(!state.bag[i])return speak('Hết '+names[i]+' rồi. Mình ra vườn hoặc đi siêu thị nhé!')
 add(i,-1);save();await eat(f,i,drop||from,state.pet);$('bag').innerHTML=pic(131)+' '+total(state.bag)
 }
 
 if(a==='play'){await launch(138,from,[x,y],550);launch(138,[x,y],from,610)}
 
 hearts(f);speak(['Thích quá!','Tắm mát quá!','Lông mượt rồi!','Bắt bóng nào!','Ngon quá, cảm ơn bé!'][['hug','wash','brush','play','feed'].indexOf(a)])
 return anim(f.querySelector('b'),[{rotate:'0deg'},{rotate:'-9deg',translate:'0 -15px'},{rotate:'9deg'},{rotate:'0deg'}])
 }
 if(a==='cook'){state.cooking={k:i,step:0};return draw()}
 let c=state.cooking
 if(!c)return
 let recipe=c.order||recipes[c.k]
 if(a==='cancel'){if(!c.eaten)recipe.slice(0,c.step).forEach(n=>add(n));state.cooking=null;return draw()}
 if(a==='stir'){
 if(c.step<2)return speak('Bé thêm '+names[recipe[c.step]]+' vào nhé!')
 let [x,y]=point(d)
 if(c.k===3){drops(d,true);await wait(900)}else if(c.k!==1){if(!drop)return autoMix()}
 else await anim(d.querySelector('b'),Array.from({length:18},(_,j)=>({translate:(j%2?4:-4)+'px 0'})),1100)
 c.step=3;draw();hearts($('source'))
 }
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-act]')
 if(!b||busy||grip)return
 busy=true
 try{await act(b)}finally{busy=false}
})






