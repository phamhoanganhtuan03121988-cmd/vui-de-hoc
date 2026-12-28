(()=>{
const Q=Object.keys(window.trailVoice), D=document.createElement('dialog')
D.id='trip';document.body.append(D)
const key='bong-islands-1',icons=[47,38,90,102,112,57,72,125]
let progress={solved:{},last:0},clock=0,serial=0,stage=0,step=0,replay=false,repeat,drag
try{progress=JSON.parse(localStorage.getItem(key))||progress}catch{}
const saveTrip=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
const stars=n=>range(n*4,4).filter(i=>progress.solved[i]).length
const totalStars=()=>range(0,80).filter(i=>stars(i)===4).length
const countIsland=i=>range(i*10,10).filter(j=>stars(j)===4).length
const nextStage=n=>range(0,80).map(i=>(n+i)%80).find(j=>stars(j)<4)??0
const all=range(0,128),animals=[...range(0,8),...range(32,16),...range(112,4)],food=[...range(8,8),...range(48,16),...range(116,4)],cars=[24,25,26,27,...range(64,8)]
const menus=[
 [2,4,2,27,2,7,4,27],
 [3,4,3,7,3,27,3,22],
 [11,2,11,4,11,27,11,21],
 [5,6,37,38,36,39,40,41,42,36],
 [16,13,16,14,16,15,16,13],
 [8,9,10,12,9,12,8,10],
 [24,22,26,21,25,22,26,24],
 [25,21,41,26,22,8,15,12,42,11,9,24,10,14,27,3]
]
function task(index){
 const island=Math.floor(index/40), r=Math.floor(index/4)%10, menu=menus[island]
 let seed=(index+17)*7919
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function mix(a){a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(random()*(j+1));[a[k],a[j]]=[a[j],a[k]]}return a}
 let k=menu[(index%40+Math.floor(r/2))%menu.length]
 const hard=island===7||r>=5
 let [a,b,c,e]=mix(all),cards=[a,b,c],goal=[a],sample=[],mode='one',basket=false,vertical=false
 if(k===2){sample=[a];cards=hard?[a,b,c,e]:[a,b]}
 if(k===3){[a,b,c,e]=mix([...animals,...cars,...food]);sample=[a];goal=[a];cards=hard?[a,b,c,e]:[a,b,c]}
 if(k===4){cards=hard?[a,b,b,b]:[a,b,b]}
 if(k===27||k===7){cards=hard?[a,b,a,c,e,a]:[a,b,a,c];if(k===7)cards=[a,b,a,c];else sample=[a];mode='all';goal=cards.filter(x=>x===a)}
 if(k===11||k===12){
  const pairs=k===11?[[16,80],[17,81],[18,83],[19,82],[88,16],[89,17],[90,86],[91,85],[92,84],[93,87],[94,85],[95,81]]:[[96,20],[97,21],[98,22],[99,23],[100,20],[101,21],[102,22],[103,23],[104,108],[105,109],[106,110],[107,111]]
  const [x,y]=pairs[(r*5+index%4+island)%pairs.length]
  sample=[x];goal=[y]
  const pool=y<20?range(16,4):y<24?range(20,4):y<84?range(80,4):y<88?range(84,4):range(108,4)
  cards=[y,...mix(pool.filter(j=>j!==y)).slice(0,hard?3:2)]
 }
 if([5,6,41,42].includes(k)){cards=[1,2,3];goal=k===5?[3]:k===6?[1]:k===41?[1,2,3]:[3,2,1];mode=k>40?'sequence':'one'}
 if(k>=36&&k<=40){vertical=k>=39;if(vertical)cards=[a,b];goal=[cards[[1,0,2,0,1][k-36]]]}
 if(k===16){
  const max=r<3?3:r<6?4:5,n=r===9?5:1+(r+index%4)%max
  k=15+n;goal=[n];cards=[n,...mix(range(1,max).filter(j=>j!==n)).slice(0,2)]
 }
 if(k===13||k===14||k===15){
  const x=1+Math.floor(random()*(hard?4:2)),y=x+1
  cards=[x,y];goal=[k===13?y:x]
  if(k===15){cards=[x,y,x];goal=[x,x];mode='all'}
 }
 if([8,9,10].includes(k)){
  basket=true;mode='all';const sets=[animals,food,cars]
  goal=mix(sets[k-8]).slice(0,hard?3:2)
  cards=[...goal,...mix(sets.filter((_,i)=>i!==k-8).flat()).slice(0,goal.length)]
 }
 if(k===21){sample=hard?(r%2?[a,b,c,a,b]:[a,a,b,a,a]):[a,b,a,b];goal=[hard?(r%2?c:b):a]}
 if(k===22){sample=hard?[a,b,c,e]:[a,b,c];cards=sample.slice();goal=[mix(cards)[0]]}
 if(k===24||k===25){sample=hard?[a,b,c]:[a,b];goal=sample.slice();mode='sequence'}
 if(k===26){cards=hard?[a,a,b,b,c,c]:[a,a,b,b];mode='pairs'}
 if(k<36||k>40)cards=mix(cards)
 return {k,a,cards,goal,sample,mode,basket,vertical}
}
function halt(){serial++;clearTimeout(clock);stop();drag?.remove();drag=null}
function later(cb,ms){const t=serial;clock=setTimeout(()=>{if(t===serial&&D.open)cb()},ms)}
function speakTrip(lines,cb){
 stop()
 const t=++serial
 const play=i=>{
  if(t!==serial||!D.open)return
  if(muted||i===lines.length){if(cb)later(cb,muted?750:280);return}
  const text=lines[i]
  bunnyVoice.play(text,()=>{},()=>play(i+1),()=>play(i+1),localStorage.getItem('tho:'+text))
 }
 play(0)
}
function shell(title,body,back){
 halt()
 D.innerHTML='<div class="rnav"><button id="rBack" aria-label="Quay lại">‹</button><strong>'+title+'</strong><button id="rHome" aria-label="Về vườn">⌂</button></div>'+body
 $('rHome').onclick=()=>D.close();$('rBack').onclick=back;D.scrollTop=0
}
function atlas(){
 let n=nextStage(progress.last)
 shell('Hành trình • '+totalStars()+'/80 ⭐','<div class="islands">'+icons.map((id,i)=>'<button data-land="'+i+'" style="--land:'+['#ffdd9e','#acf0be','#ffbcdc','#d2c7ff','#94e5fa','#ffe28a','#bcd4ff','#fdc5a4'][i]+'"><b>'+(i+1)+'</b>'+pic(id)+'<strong>'+Q[44+i]+'</strong><small>'+countIsland(i)+'/10 ⭐</small></button>').join('')+'</div><button class="sail" id="sail">▶ '+(totalStars()===80?'Chơi lại':'Đi tiếp')+' · '+Q[44+Math.floor(n/10)]+'</button>',()=>D.close())
 D.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>land(+b.dataset.land))
 $('sail').onclick=()=>enter(n)
 speakTrip([Q[0]])
}
function land(i){
 let n=Math.floor(progress.last/10)===i&&stars(progress.last)<4?progress.last:range(i*10,10).find(x=>stars(x)<4)
 shell(Q[44+i]+' · '+countIsland(i)+'/10 ⭐','<div class="footpath">'+range(0,10).map(j=>{
 let p=i*10+j,h=stars(p)
 return '<button data-stop="'+p+'" class="'+(h===4?'earned':p===n?'current':'')+'"><span>'+(h===4?'⭐':'🐾')+' '+(j+1)+'</span>'+pic(task(p*4).a)+'<small>'+h+'/4</small></button>'
 }).join('')+'</div><button class="sail" id="sail">▶ '+(n==null?'Chơi lại':'Chặng '+(n%10+1))+'</button>',atlas)
 D.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>enter(+b.dataset.stop))
 $('sail').onclick=()=>enter(n??i*10)
 speakTrip([Q[44+i],Q[1]])
}
function enter(n){
 stage=n;progress.last=n;replay=stars(n)===4;step=replay?0:range(0,4).find(j=>!progress.solved[n*4+j])
 saveTrip();question()
}
function reward(){
 const i=Math.floor(stage/10),done=stars(stage)===4,full=totalStars()===80
 let n=done?nextStage((stage+1)%80):stage
 if(done)progress.last=n
 saveTrip()
 shell(Q[44+i],'<div class="trophy"><div>'+(done?'⭐':'🐾')+'</div>'+pic(icons[i])+'<h2>'+(full?'Đủ 80 sao rồi!':done?'Thêm một ngôi sao!':'Còn '+(4-stars(stage))+' thử thách')+'</h2><p>'+totalStars()+' / 80 ⭐</p></div><button class="sail" id="sail">'+(full?'Bản đồ':done?'Đi tiếp →':'Thử lại →')+'</button><button id="rAtlas">8 đảo</button>',()=>land(i))
 $('sail').onclick=()=>full?atlas():enter(n);$('rAtlas').onclick=atlas
 speakTrip([Q[full?35:!done?43:countIsland(i)===10?34:32]])
}
function next(){
 do{step++}while(!replay&&step<4&&progress.solved[stage*4+step])
 if(step===4)reward();else question()
}
function question(){
 const ix=stage*4+step,{k,a,cards,goal,sample,mode,basket,vertical}=task(ix)
 const sized=[5,6,41,42].includes(k),number=k>=13&&k<=20
 const image=i=>sized?'<span style="--sz:'+([0,41,69,100][i])+'%">'+pic(a)+'</span>':number?'<span class="heap n'+i+'">'+pic(a).repeat(i)+'</span>':pic(i)
 const label=i=>sized?['','nhỏ','vừa','to'][i]:number?String(i):labels[i]
 const head=Q[44+Math.floor(stage/10)]+' • '+(stage%10+1)+' / 10'
 shell(head,'<div class="dots">'+range(0,4).map(j=>'<i class="'+(j===step?'here':progress.solved[stage*4+j]?'got':'')+'"></i>').join('')+'</div><button id="rPrompt">'+playerProfile.face()+'<span>'+playerProfile.label(Q[k])+'</span> 🔊</button><div id="rSample"></div><div id="rChoices" class="'+(vertical?'tall':'c'+cards.length)+'">'+cards.map((x,j)=>'<button aria-label="'+(k===26?'Thẻ '+(j+1):label(x))+'" data-choice="'+j+'">'+image(x)+'</button>').join('')+'</div><div class="rbar"><button id="rHelp">💡 Gợi ý</button><button id="rSkip">Đổi câu ↻</button></div>',()=>land(Math.floor(stage/10)))
 const buttons=Array.from($('rChoices').children),strip=$('rSample')
 let busy=false,matched=0,first=null,finished=false
 const show=()=>{strip.innerHTML=basket?'🧺':k===25&&!muted?'👂':sample.map(x=>pic(x)).join('')+(k===21?' ?':'');strip.className=k===3?'shadow':'';strip.hidden=!strip.innerHTML}
 show()
 if(k===26)buttons.forEach(b=>b.classList.add('cover'))
 function prompt(){
  if(busy||finished)return
  if(k===22){
   busy=true;show();$('rChoices').style.visibility='hidden';$('rPrompt').children[1].textContent=Q[22]
   speakTrip([Q[22]],()=>later(()=>{
    strip.innerHTML=sample.map(x=>x===goal[0]?'<b>?</b>':pic(x)).join('')
    $('rChoices').style.visibility='visible';busy=false;$('rPrompt').children[1].textContent=Q[23];speakTrip([Q[23]])
   },900));return
  }
  speakTrip(k===25?[Q[k],...goal.slice(matched).map(x=>labels[x])]:[Q[k]])
 }
 $('rPrompt').onclick=prompt
 $('rSkip').onclick=()=>{if(!finished)next()}
 const clue=()=>{
  if(busy||finished)return
  const j=cards.findIndex((x,j)=>!buttons[j].disabled&&(mode==='pairs'?(first===null||j!==first&&x===cards[first]):mode==='all'?goal.includes(x):goal[matched]===x))
  if(j>=0)buttons[j].animate([{transform:'scale(1)'},{transform:'scale(1.07)',background:'#ffdf71'},{transform:'scale(1)'}],{duration:680,iterations:2})
 }
 $('rHelp').onclick=clue
 function choose(j){
  const b=buttons[j],x=cards[j]
  if(finished||busy||b.disabled||first===j)return
  if(mode==='pairs'){
   b.classList.remove('cover');b.setAttribute('aria-label',labels[x])
   if(first===null){first=j;speakTrip([labels[x]]);return}
   const prev=first;first=null
   if(cards[prev]!==x){
    busy=true;speakTrip([labels[x]])
    later(()=>{for(const z of [prev,j]){buttons[z].classList.add('cover');buttons[z].setAttribute('aria-label','Thẻ '+(z+1))}busy=false},1150);return
   }
   buttons[prev].disabled=true
  }else if(mode==='all'?!goal.includes(x):x!==goal[matched]){
   speakTrip([Q[31]]);clue();return
  }
  b.disabled=true;matched++;tone(630+matched*60,.023)
  if(basket)strip.insertAdjacentHTML('beforeend',pic(x))
  if(mode==='sequence'&&(k===24||k===25&&muted))strip.children[matched-1].style.opacity='.3'
  if(matched<(mode==='pairs'?cards.length/2:goal.length)){
   if(mode!=='sequence')speakTrip([mode==='pairs'?'Một cặp rồi!':labels[x]])
   return
  }
  finished=true;progress.solved[ix]=1;saveTrip()
  const line=praise[state.cheer++%praise.length];save()
  $('rPrompt').children[1].textContent=playerProfile.label(line)
  $('rSkip').textContent='Tiếp →';$('rSkip').onclick=next
  $('rChoices').classList.add('celebrate')
  speakTrip([line],next)
 }
 buttons.forEach((b,j)=>{
  let suppress=false
  b.onclick=()=>{if(!suppress)choose(j);suppress=false}
  if(!basket)return
  b.onpointerdown=e=>{
   if(drag||b.disabled||finished)return
   suppress=false;b.setPointerCapture(e.pointerId)
   const ghost=b.cloneNode(true);ghost.className='carry';ghost.removeAttribute('data-choice');ghost.tabIndex=-1;D.append(ghost);drag=ghost
   const move=e=>{ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
   move(e);b.onpointermove=move
   b.onpointerup=b.onpointercancel=ev=>{
    const box=strip.getBoundingClientRect()
    b.onpointermove=null;ghost.remove();drag=null
    suppress=Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>12
    if(suppress&&ev.type==='pointerup'&&ev.clientX>=box.left-20&&ev.clientX<=box.right+20&&ev.clientY<box.bottom+35&&ev.clientY>box.top-35)choose(j)
   }
  }
 })
 prompt()
}
D.onclose=()=>{halt();if($('journeyBtn'))$('journeyBtn').textContent='🗺️ Hành trình · '+totalStars()+'/80'}
window.openIslands=()=>{D.showModal();atlas()}
window.tripCount=totalStars
if($('journeyBtn'))$('journeyBtn').textContent='🗺️ Hành trình · '+totalStars()+'/80'
})()

