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
function halt(){quietClinic();serial++;clearTimeout(clock);stop();drag?.remove();drag=null}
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
 delete D.dataset.room;delete D.dataset.isle;delete D.dataset.view;D.innerHTML='<div class="rnav"><button id="rBack" aria-label="Quay lại">‹</button><strong>'+title+'</strong><button id="rHome" aria-label="Về vườn">⌂</button></div>'+body
 $('rHome').onclick=()=>D.close();$('rBack').onclick=back;D.scrollTop=0
}
const finds=Object.keys(window.isleWords)
progress.gifts??={}
const foundCount=()=>Object.keys(progress.gifts).length
const themeStyle=i=>'--pan:url(isles-'+(i<4?'east':'west')+'.png);--px:'+(i%2*100)+'%;--py:'+(Math.floor(i/2)%2*100)+'%;'
const motion=['scuttle','bob','sailboat','rock','jump','rock','bob','jump','flutter','float','rock','scuttle','jump','rock','float','scuttle','bob','dive','bob','scuttle','jump','rock','bob','scuttle','rock','float','bob','rock','jump','float','float','bob']
function tokenArt(id){
 const cell=Math.floor(id/4)*2+id%2
 return '<i aria-hidden="true" class="trinket '+motion[id]+'" style="background-image:url(isle-'+(id%4<2?'friends':'gifts')+'.png);background-position:'+cell%4*100/3+'% '+Math.floor(cell/4)*100/3+'%"></i>'
}
function landscape(i,view){
 D.dataset.view=view;D.dataset.isle=i
 const particles=range(0,view==='land'?16:7).map(j=>'<i style="left:'+((j*37+4)%99)+'%;top:'+((j*23+12)%85)+'%;--wait:-'+(j*1.81)+'s;--span:'+(5+j%6)+'s"></i>').join('')
 D.insertAdjacentHTML('afterbegin','<div aria-hidden="true" class="panorama" style="'+themeStyle(i)+'"><div class="artwork"></div>'+particles+'</div>')
}
function burst(b){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduce)return
 for(let j=0;j<9;j++){
  const p=document.createElement('i'),t=j*2*Math.PI/9
  p.className='glitter';p.textContent='✦';b.append(p)
  p.animate([{opacity:1,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,offset:.5},{opacity:0,transform:'translate('+Math.cos(t)*70+'px,'+(Math.sin(t)*70-28)+'px) scale(1.5)'}],{duration:720,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
const rooms=['Phòng khám','Xưởng nam châm'],voice=Object.keys(window.studioWords)
progress.studio??={}
const roomCount=r=>range(10*r,10).filter(j=>progress.studio[j]).length
const journeyCount=()=>totalStars()+roomCount(0)+roomCount(1)
const patients=['🐻','🐰','🐱','🐶','🐼','🐯','🐹','🐨','🦊','🐷']
const cases=[[2,4,3],[3,6,7],[4,5,2],[13,6,7],[2,3,6],[3,4,5,7],[2,13,6,7],[4,3,2,7],[3,2,4,5,6],[4,5,2,13,7]]
const toolsFor={2:'🩺',3:'🌡️',4:'🧽',5:'🩹',6:'🥛',7:'🛌',13:'🪥'}
const models=[
 ['Nhà nhỏ',' ▲ ',' ■ '],['Thuyền',' ▲ ','◣■◢'],['Cây thông',' ▲ ','◢■◣',' ■ '],
 ['Tên lửa',' ▲ ',' ■ ','◢■◣',' ▼ '],['Cá con',' ▲  ','◢■■◀',' ▼  '],
 ['Cầu vòm','◢■■◣','■  ■'],['Bướm','◣ ◢','■■■','◤ ◥'],
 ['Rô bốt',' ■■ ','◢■■◣',' ■■ ',' ◢◣ '],['Lâu đài','▲  ▲','■▲▲■','■■■■','■  ■'],
 ['Tàu hỏa',' ▲   ',' ■  ■','■■■■◣',' ▼ ▼ ']]
const pieces=['■','▲','◢','◣','▼','◤','◥','◀']
const paths=['4,4 96,4 96,96 4,96','50,5 96,95 4,95','96,4 96,96 4,96','4,4 96,96 4,96','4,4 96,4 50,95','4,4 96,4 4,96','4,4 96,4 96,96','96,4 96,96 4,50']
function tile(s){
 const j=pieces.indexOf(s),p=paths[j]
 return '<svg viewBox="0 0 100 100" style="color:'+['#11a8bf','#ff647a','#f6a523','#9959e1','#39b987','#e94992','#568afa','#e26738'][j]+'"><polygon points="'+p+'" fill="currentColor" fill-opacity=".65" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><polygon points="'+p+'" fill="none" stroke="white" stroke-width="3" transform="translate(11 11) scale(.78)"/></svg>'
}
function studioLinks(){
 const el=document.createElement('div')
 el.className='studioLinks'
 rooms.forEach((name,r)=>{
  const b=document.createElement('button')
  b.innerHTML='<span>'+(r?'🧲':'🩺')+'</span>'+name+'<small>'+roomCount(r)+'/10 ⭐</small>'
  b.onclick=()=>lobby(r);el.append(b)
 })
 D.querySelector('.islands').before(el)
}
const magneticVoice=Object.keys(window.magnetWords)
function clickTile(){
 if(muted||!window.AudioContext)return
 try{
  ctx??=new AudioContext();ctx.resume().catch(()=>{})
  for(const [dt,f,v] of [[0,1750,.115],[.018,920,.14],[.021,2830,.033]]){
   const t=ctx.currentTime+dt,o=ctx.createOscillator(),g=ctx.createGain()
   o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.46,t+.048)
   g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.067)
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.07)
  }
 }catch{}
}
const builds3=['🎲 Khối hộp','⛺ Lều','🏠 Nhà','🏢 Tòa tháp','🚀 Tên lửa','🎨 Tự do']
progress.magnets??={}
function workshop(){
 shell('Nam châm 3D','<div class="studioGrid"></div>',()=>lobby(1))
 builds3.forEach((name,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<span>'+name.split(' ')[0]+'</span>'+name.slice(2).trim()+(progress.magnets[i]?.won?' ⭐':'')
  b.onclick=()=>assemble(i);D.querySelector('.studioGrid').append(b)
 })
 speakTrip([voice[1]])
}
function pattern3(n){
 const faces=[],h=n===3?3:n===4?2:n===1?0:1
 const ring=y=>[[0,y,0],[1,y,0],[1,y,1],[0,y,1]]
 faces.push(ring(0))
 for(let y=0;y<h;y++){
  const a=ring(y),b=ring(y+1)
  for(let i=0;i<4;i++){const j=(i+1)%4;faces.push([a[i],a[j],b[j],b[i]])}
 }
 const [a,b,c,d]=ring(h)
 if(n===1||n===2){
  const u=[.5,h+Math.sqrt(.75),0],v=[.5,u[1],1]
  faces.push([a,b,u],[d,c,v],[a,d,v,u],[b,c,v,u])
 }else if(n===4){
  const tip=[.5,h+Math.SQRT1_2,.5]
  faces.push([a,b,tip],[b,c,tip],[c,d,tip],[d,a,tip],
   [[0,0,0],[0,1,0],[-.866,.5,0]],[[1,0,0],[1,1,0],[1.866,.5,0]])
 }else faces.push(ring(h))
 return faces
}
const midpoint=points=>points[0].map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length)
function attachedFaces(tiles){
 if(!tiles.length)return [pattern3(0)[0]]
 const key=p=>p.join(','),seen=new Set(tiles.map(t=>key(midpoint(t.face)))),out=[]
 for(const {face} of tiles.slice().reverse())face.forEach((a,i)=>{
  const b=face[(i+1)%4]
  for(let axis=0;axis<3;axis++)if(a[axis]===b[axis])for(const d of [1,-1]){
   const shift=p=>p.map((x,j)=>j===axis?x+d:x)
   const f=[a,b,shift(b),shift(a)],center=key(midpoint(f))
   if(!seen.has(center)&&f.flat().every(v=>Math.abs(v)<=4)){seen.add(center);out.push(f)}
  }
 })
 return out
}
function assemble(n){
 const free=n===5,plan=pattern3(n),state=progress.magnets[n]??={tiles:[]},tiles=state.tiles
 shell(builds3[n],'<div id="model"><canvas id="orbit"></canvas><button id="ear3">🔊</button><output id="count3"></output><div id="tip3"></div></div><div id="parts3"><button id="undo3" aria-label="Gỡ miếng cuối">↶</button><button id="flip3" aria-label="Xoay miếng">⟳</button><button id="mag3" aria-label="Kéo miếng ghép"></button><button id="paint3" aria-label="Đổi màu">🎨</button><button id="redo3" aria-label="Làm lại">↻</button></div>',workshop)
 D.dataset.view='games';D.dataset.room='1'
 const canvas=$('orbit'),g=canvas.getContext('2d'),piece=$('mag3'),tip=$('tip3')
 const colors=['#079abe','#ef5878','#ffab21','#845be2','#16b581','#e653af']
 let yaw=.62,tilt=.47,color=tiles.length%6,turn=0,index=0,options=[],target,selected=-1,regions=[],anchor,unit,gesture,ghost
 function refresh(){
  options=free?attachedFaces(tiles):[plan[tiles.length]].filter(Boolean)
  index=turn=0;selected=-1
  update()
 }
 function update(){
  target=options[index]
  const count=tiles.length
  $('count3').textContent=free?'🧲 '+count:count+' / '+plan.length+(target?'':' ⭐')
  $('undo3').disabled=!count
  piece.innerHTML=target?tile(target.length===3?'▲':'■'):'🎉'
  piece.style.setProperty('--paint',colors[color])
  piece.style.setProperty('--turn',turn*360/(target?.length||4)+'deg')
  piece.disabled=!target
  tip.textContent=target?(free?'⟳ Lật mặt · Kéo vào dấu +':'Kéo vào dấu + · Vuốt để xoay'):'✨ Vuốt để ngắm mô hình'
  draw()
 }
 function draw(){
  if(!canvas.isConnected||!D.open)return
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
  const points=(free?[...tiles.map(t=>t.face),...(target?[target]:[])]:plan).flat()
  const bounds=[0,1,2].map(i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))])
  const center=bounds.map(([a,b])=>(a+b)/2)
  unit=Math.min(w*.82,h*.74)/Math.hypot(...bounds.map(([a,b])=>b-a))
  const project=p=>{
   const [x,y,z]=p.map((v,i)=>v-center[i]),X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw)
   return [w/2+X*unit,h/2+(Z*Math.sin(tilt)-y*Math.cos(tilt))*unit,Z*Math.cos(tilt)+y*Math.sin(tilt)]
  }
  const path=ps=>{const p=new Path2D();ps.forEach(([x,y],j)=>j?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p}
  g.fillStyle='#78472120';g.beginPath();g.ellipse(w/2,h*.87,w*.28,h*.037,0,0,7);g.fill()
  g.lineJoin='round';g.lineCap='round'
  if(!free){
   g.strokeStyle='#79533944';g.lineWidth=1.5;g.setLineDash([4,6])
   for(const f of plan.slice(tiles.length))g.stroke(path(f.map(project)))
   g.setLineDash([])
  }
  regions=tiles.map((t,j)=>({t,j,p:t.face.map(project)})).sort((a,b)=>midpoint(a.p)[2]-midpoint(b.p)[2])
  for(const o of regions){
   const {p,t,j}=o,c=midpoint(p),paint=colors[t.color]
   o.path=path(p)
   g.fillStyle=paint+'94';g.fill(o.path)
   g.strokeStyle=j===selected?'white':'#4d3b5d88';g.lineWidth=Math.max(5,unit*.085);g.stroke(o.path)
   g.strokeStyle=paint;g.lineWidth=Math.max(3,unit*.062);g.stroke(o.path)
   g.strokeStyle='#ffffffbc';g.lineWidth=1.8
   g.stroke(path(p.map(a=>a.map((v,i)=>v*.82+c[i]*.18))))
   for(let l=0;l<p.length;l++){
    const [x,y]=midpoint([p[l],p[(l+1)%p.length]])
    g.fillStyle='#ffe6a4';g.beginPath();g.arc(x,y,Math.max(2,unit*.026),0,7);g.fill()
   }
   const [x,y]=midpoint([c,p[t.rot%p.length]])
   g.fillStyle='white';g.font='bold '+Math.max(11,unit*.17)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★',x,y)
  }
  if(target){
   const ps=target.map(project),p=path(ps)
   anchor=midpoint(ps)
   g.fillStyle=colors[color]+'32';g.fill(p)
   g.lineWidth=5;g.strokeStyle='white';g.stroke(p)
   g.setLineDash([9,6]);g.lineWidth=3;g.strokeStyle='#167d81';g.stroke(p);g.setLineDash([])
   const [sx,sy]=midpoint([midpoint(ps),ps[turn%ps.length]])
   g.fillStyle=colors[color];g.font='bold 20px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('★',sx,sy)
   const [x,y]=anchor
   g.fillStyle='#087971';g.beginPath();g.arc(x,y,18,0,7);g.fill();g.strokeStyle='white';g.stroke()
   g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x,y+8);g.stroke()
   canvas.dataset.goal=[x,y].join(',')
  }else delete canvas.dataset.goal
 }
 const resize=new ResizeObserver(draw);resize.observe(canvas)
 const clean=()=>{resize.disconnect();ghost?.remove()}
 const watcher=new MutationObserver(()=>{if(!canvas.isConnected||!D.open){clean();watcher.disconnect()}})
 watcher.observe(D,{childList:true,attributes:true,attributeFilter:['open']})
 function locate(e){
  const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]
 }
 canvas.onpointerdown=e=>{
  if(gesture||ghost)return
  canvas.setPointerCapture(e.pointerId)
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt}
 }
 canvas.onpointermove=e=>{
  if(gesture?.id!==e.pointerId)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  if(Math.hypot(dx,dy)>5)gesture.moved=true
  yaw=gesture.yaw+dx*.014;tilt=Math.max(-1.47,Math.min(1.47,gesture.tilt+dy*.014));draw()
 }
 canvas.onpointerup=e=>{
  if(gesture?.id!==e.pointerId)return
  if(!gesture.moved){
   const [x,y]=locate(e)
   g.save();g.resetTransform()
   const o=regions.slice().reverse().find(o=>g.isPointInPath(o.path,x,y));g.restore()
   if(o){
    selected=o.j;o.t.rot=(o.t.rot+1)%o.p.length
    if(free){
     options=attachedFaces([...tiles.filter(t=>t!==o.t),o.t]);index=0
    }
    saveTrip();update()
   }
  }
  gesture=null
 }
 canvas.onpointercancel=()=>gesture=null
 $('flip3').onclick=()=>{
  if(!target||ghost)return
  turn=(turn+1)%target.length
  if(free)index=(index+1)%options.length
  update()
 }
 $('paint3').onclick=()=>{color=(color+1)%colors.length;update()}
 $('undo3').onclick=()=>{tiles.pop();saveTrip();refresh()}
 $('redo3').onclick=()=>{tiles.length=0;saveTrip();refresh()}
 $('ear3').onclick=()=>speakTrip([magneticVoice[target?free?1:0:2]])
 piece.onpointerdown=e=>{
  if(!target||ghost||gesture)return
  e.preventDefault();piece.setPointerCapture(e.pointerId)
  ghost=piece.cloneNode(true);ghost.removeAttribute('id');ghost.className='magGhost';$('model').append(ghost)
  function move(ev){
   const [x,y]=locate(ev)
   ghost.style.left=x+'px';ghost.style.top=y+'px'
   const close=Math.hypot(x-anchor[0],y-anchor[1])<Math.max(48,unit*.56)
   ghost.classList.toggle('snapping',close)
   return close
  }
  move(e)
  piece.onpointermove=ev=>{if(ghost&&ev.pointerId===e.pointerId)move(ev)}
  piece.onpointerup=piece.onpointercancel=piece.onlostpointercapture=ev=>{
   if(!ghost||ev.pointerId!==e.pointerId)return
   const snap=ev.type==='pointerup'&&move(ev)
   ghost.remove();ghost=null
   if(snap){
    tiles.push({face:target,color,rot:turn});clickTile();color=(color+1)%colors.length
    const spark=document.createElement('span');spark.style.cssText='position:absolute;pointer-events:none;left:'+anchor[0]+'px;top:'+anchor[1]+'px'
    $('model').append(spark);burst(spark);setTimeout(()=>spark.remove(),800)
    refresh()
    if(!target&&!free){state.won=true;speakTrip([magneticVoice[2]])}
    saveTrip()
   }
  }
 }
 refresh();$('ear3').click()
}

function lobby(r){
 shell(rooms[r]+' · '+roomCount(r)+'/10 ⭐','<div class="studioGrid"></div>',atlas)
 D.dataset.view='lobby'
 const grid=D.querySelector('.studioGrid')
 if(r){
  const b=document.createElement('button')
  b.id='work3';b.textContent='🧲 Lắp ráp 3D ✨';b.onclick=workshop;grid.before(b)
 }
 range(0,r?11:10).forEach(n=>{
  const b=document.createElement('button')
  b.innerHTML='<span>'+(r?(n===10?'🎨':['🏠','⛵','🌲','🚀','🐟','🌉','🦋','🤖','🏰','🚂'][n]):patients[n])+'</span>'+(n===10?'Tự do':(progress.studio[r*10+n]?'⭐ ':'')+(n+1)+' · '+(r?models[n][0]:cases[n].map(k=>toolsFor[k]).join('')))
  b.onclick=()=>studio(r,n);grid.append(b)
 })
 speakTrip([voice[r]])
}
let pulseBus
function quietClinic(){if(pulseBus){pulseBus.disconnect();pulseBus=null}}
function clinicSound(heart){
 quietClinic()
 if(muted||!window.AudioContext)return
 try{
  ctx??=new AudioContext()
  ctx.resume().catch(()=>{})
  const bus=pulseBus=ctx.createGain()
  bus.connect(ctx.destination)
  function note(delay,freq,end,length,vol){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay
   osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+length)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.014);gain.gain.exponentialRampToValueAtTime(.0001,t+length)
   osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+length+.01)
  }
  if(heart)for(const t of [0,.78,1.56]){
   note(t,155,63,.24,.28);note(t,310,128,.12,.052)
   note(t+.21,180,84,.18,.21);note(t+.21,360,160,.105,.04)
  }
  else note(1.22,880,880,.16,.045)
 }catch{quietClinic()}
}
function plush(n){
 const fur=['#bc794e','#fff9ed','#ffbb65','#f8d696','#fffbf2','#ff973f','#ebb57f','#a6bad1','#ec783b','#ffacb6'][n]
 const dark='#543b47',ear=[4,7].includes(n)?(n===4?dark:'#879bb6'):fur
 const side=sign=>'<g transform="translate(50 0) scale('+sign+' 1)">'+(
 n===1?'<ellipse cx="19" cy="26" rx="11" ry="25" fill="'+fur+'"/><ellipse cx="19" cy="24" rx="5" ry="16" fill="#ffb1bb" stroke="none"/>':
 [2,8,9].includes(n)?'<path d="M8 36Q35 3 37 21L39 50Z" fill="'+fur+'"/><path d="M20 34L33 22L35 39Z" stroke="none" fill="#ffb0ae"/>':
 n===3?'<path d="M17 30Q48 16 48 62Q42 85 28 68Z" fill="#976045"/>':
 '<circle cx="30" cy="34" r="'+(n===7?18:13)+'" fill="'+ear+'"/><circle cx="30" cy="34" r="8" fill="#ffb7ad" stroke="none"/>')+'</g>'
 const cheek=s=>'<g transform="translate(50 0) scale('+s+' 1)">'+
 (n===4||n===3&&s===1?'<ellipse cx="17" cy="55" rx="12" ry="14" fill="#634b53"/>':'')+
 ([5,2].includes(n)?'<path d="M38 50L28 48L38 44M38 60L31 56L39 55" fill="#995238"/>':'')+
 ([6,8].includes(n)?'<path d="M0 81Q18 56 37 61Q38 79 0 85Z" fill="#fff6e2"/>':'')+
 '<ellipse cx="25" cy="65" rx="7" ry="4" fill="#ff868c" opacity=".68"/>'+
 '<g class="openEye"><ellipse cx="16" cy="55" rx="5.6" ry="7.1" fill="#392c40" stroke="white" stroke-width=".8"/><circle cx="14" cy="52" r="2" fill="white"/></g>'+
 '<path class="brow" d="M10 42Q15 47 22 46" fill="none" stroke="'+dark+'" stroke-width="2.5"/>'+
 '<path class="closedEye" d="M10 56Q16 49 22 56" stroke="'+dark+'" stroke-width="3" fill="none"/></g>'
 return '<svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round"><g stroke="#754937" stroke-width="1.6">'+side(1)+side(-1)+
 '<path d="M11 58C11 9 89 9 89 58C92 98 8 98 11 58Z" fill="'+fur+'"/></g>'+
 '<path d="M18 45Q26 25 50 26" fill="none" stroke="#fff" opacity=".4" stroke-width="4"/>'+
 cheek(1)+cheek(-1)+
 (n===9?'<ellipse cx="50" cy="62" rx="10" ry="6" fill="#ef738e"/><path d="M46 61v2M54 61v2" stroke="#974057" stroke-width="3"/>':
 '<path d="M45 60Q50 57 55 60Q55 64 50 65Q45 64 45 60" fill="'+dark+'"/>')+
 '<path class="ouch" d="M44 75Q50 68 56 75" stroke="'+dark+'" stroke-width="2.5" fill="none"/><ellipse class="ooh" cx="50" cy="73" rx="4" ry="5" fill="'+dark+'"/><path class="yay" d="M40 70Q50 73 60 70Q51 88 40 70Z" fill="#ec6480" stroke="'+dark+'" stroke-width="2"/><path class="tear" d="M26 58Q17 71 26 71Q35 71 26 58" fill="#7edfff" stroke="white"/></svg>'
}

function studio(r,n){
 const free=n===10
 shell(r?(free?'Ghép tự do':models[n][0]):'Bác sĩ nhí · '+(n+1),'<div id="bench"><div id="mat"></div><div id="tray"></div></div><div id="gamebar"><button id="tell"></button><button id="again">↻</button></div>',()=>lobby(r))
 D.dataset.view='games';D.dataset.room=r
 const mat=$('mat'),tray=$('tray'),tell=$('tell')
 $('again').onclick=()=>studio(r,n)
 function say(j){
  tell.textContent='🔊 '+voice[j]
  tell.onclick=()=>speakTrip([voice[j]])
  tell.click()
 }
 function finish(){
  progress.studio[10*r+n]=true;saveTrip()
  burst(mat);say(r?(n?10:12):8)
  const b=document.createElement('button')
  b.id='nextToy';b.textContent=n===9?(r?'🎨 Tự do':'🧲 Lắp ráp'):'Tiếp →'
  b.onclick=()=>n===9&&!r?lobby(1):studio(r,n+1)
  $('gamebar').append(b)
 }
 let holding
 function handle(art,label,onMove,onEnd){
  const b=document.createElement('button')
  b.innerHTML=art;b.setAttribute('aria-label',label);tray.append(b)
  b.onpointerdown=e=>{
   if(holding)return
   e.preventDefault();b.setPointerCapture(e.pointerId)
   const ghost=document.createElement('div')
   ghost.innerHTML=art;ghost.className='carry';mat.append(ghost);holding=ghost
   function track(ev,end){
    if(holding!==ghost||ev.pointerId!==e.pointerId)return
    const m=mat.getBoundingClientRect(),x=(ev.clientX-m.left)/m.width*100,y=(ev.clientY-m.top)/m.height*100
    ghost.style.left=x+'%';ghost.style.top=y+'%'
    if(end||onMove?.(x,y)){
     ghost.remove();holding=null
     if(ev.type!=='pointercancel'&&ev.type!=='lostpointercapture')onEnd(x,y)
    }
   }
   b.onpointermove=a=>track(a,false)
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=a=>track(a,true)
   track(e,false)
  }
 }
 if(!r){
  let step=0
  mat.dataset.mood='hurt'
  mat.innerHTML='<div class="patient">'+plush(n)+'</div><div class="coat">💗</div><div class="result"></div>'
  const result=mat.querySelector('.result')
  const screen=document.createElement('output')
  screen.className='vitals';screen.setAttribute('aria-live','polite')
  mat.append(screen)
  function exam(){
   mat.dataset.mood=step?'calm':'hurt'
   const k=cases[n][step],rub=k===4||k===13
   const [x,y,icon]=({2:[50,78,'💗'],3:[50,27,'💦'],4:[30,49,'🟤'],5:[72,51,'💥'],6:[50,55,'💧'],7:[50,77,'💤'],13:[50,55,'🦷']})[k]
   let strokes=0,last=null
   const mark=document.createElement('div')
   mark.className='examSpot';mark.style.left=x+'%';mark.style.top=y+'%';mark.textContent=icon;mat.append(mark)
   const near=(a,b)=>Math.hypot(a-x,b-y)<19
   say(k)
   handle(toolsFor[k],voice[k],(a,b)=>{
    if(!near(a,b)){last=null;return}
    mat.dataset.mood='exam'
    if(!rub)return true
    if(last)strokes+=Math.min(12,Math.hypot(a-last[0],b-last[1]))
    last=[a,b];mark.style.opacity=Math.max(.25,1-strokes/50)
    return strokes>=38
   },(a,b)=>{
    last=null
    if(!near(a,b)||rub&&strokes<38){mat.dataset.mood=step?'calm':'hurt';return}
    tray.replaceChildren();mark.remove();burst(mat)
    tell.disabled=true;stop()
    mat.dataset.mood='exam'
    result.textContent=toolsFor[k]
    result.style.left=x+'%';result.style.top=y+'%'
    if(k===7)mat.querySelector('.coat').classList.add('quilt')
    const temp=['36,7','36,8','36,6','36,9'][n%4]
    screen.className='vitals'
    screen.textContent=''
    if(k===2){
     clinicSound(true)
     screen.innerHTML='<span>♥</span> <svg viewBox="0 0 90 30"><path d="M0 15H20L26 9L31 22L38 2L46 28L52 15H90" fill="none" stroke="#89ffcc" stroke-width="3"/></svg>'
     mat.classList.add('listening')
    }
    if(k===3){
     clinicSound(false)
     screen.textContent='··· °C'
     screen.animate([{opacity:.45},{opacity:1}],{duration:400,iterations:3})
    }
    function relief(){
     mat.classList.remove('listening')
     if(k===3)screen.textContent=temp+' °C'
     mat.dataset.mood='happy'
     result.textContent=({2:'💓',3:'✅',4:'✨',5:'🩹',6:'😋',7:'💤',13:'✨'})[k]
     mat.querySelector('.patient').animate([{rotate:'-7deg'},{rotate:'7deg'},{rotate:'0deg'}],{duration:550})
     if(++step===cases[n].length){
      tell.disabled=false
      result.textContent=k===7?'💤':'💕'
      result.style.left='86%';result.style.top='22%'
      finish()
     }else later(()=>{tell.disabled=false;result.textContent='';exam()},k===3?1850:800)
    }
    later(relief,k===2?2260:k===3?1220:550)
   })
  }
  exam()
 }else{
  const rows=free?Array(5).fill('     '):models[n].slice(1)
  const size=Math.max(3,rows.length,...rows.map(a=>a.length)),unit=92/size
  let slots=[]
  rows.forEach((row,j)=>[...row].forEach((s,h)=>{
   if(!free&&s===' ')return
   const a=document.createElement('div')
   a.className='socket';a.dataset.shape=s
   a.x=50+(h-(row.length-1)/2)*unit;a.y=50+(j-(rows.length-1)/2)*unit
   a.style.cssText='width:'+unit+'%;left:'+a.x+'%;top:'+a.y+'%'
   if(!free)a.innerHTML=tile(s)
   mat.append(a);slots.push(a)
  }))
  const palette=free?pieces.slice(0,5):[...new Set(slots.map(a=>a.dataset.shape))]
  const history=[]
  function remember(){
   progress.build=history.map(a=>[slots.indexOf(a),a.dataset.shape,a.turn||0])
   saveTrip()
  }
  if(free)for(const [pos,s,rot=0] of progress.build||[]){
   const a=slots[pos]
   if(!a||a.filled||!palette.includes(s))continue
   a.filled=true;a.dataset.shape=s;a.classList.add('locked');a.innerHTML=tile(s);a.turn=rot;a.firstChild.style.rotate=rot+'deg';history.push(a)
  }
  for(const s of palette){
   handle(tile(s),'Mảnh '+s,null,(x,y)=>{
    const dist=a=>Math.hypot(a.x-x,a.y-y)
    const a=slots.filter(a=>!a.filled&&(free||a.dataset.shape===s)).sort((a,b)=>dist(a)-dist(b))[0]
    if(!a||dist(a)>unit*(free?.75:1.05))return
    a.filled=true;a.classList.add('locked');a.innerHTML=tile(s);history.push(a);clickTile();if(free){a.dataset.shape=s;remember()}burst(a)
    a.animate([{scale:1.22},{scale:1}],{duration:220})
    if(!free&&history.length===slots.length){tray.replaceChildren();finish()}
   })
  }
  if(free){
   for(const a of slots)a.onclick=()=>{
    if(!a.filled)return
    a.turn=((a.turn||0)+90)%360
    a.firstChild.style.rotate=a.turn+'deg';remember()
   }
   const undo=document.createElement('button');undo.textContent='↶'
   undo.onclick=()=>{const a=history.pop();if(a){a.filled=false;a.turn=0;a.classList.remove('locked');a.replaceChildren();remember()}}
   tray.append(undo)
  }
  say(free?11:9)
 }
}

function atlas(){
 const n=nextStage(progress.last)
 shell('Hành trình • '+journeyCount()+'/100 ⭐','<div class="islands">'+icons.map((_,i)=>'<button data-land="'+i+'" style="'+themeStyle(i)+'"><div class="postcard">'+tokenArt(i*4)+'<b>'+(i+1)+'</b><small>'+countIsland(i)+'/10 ⭐</small></div><strong>'+Q[44+i]+'</strong></button>').join('')+'</div><div class="expedition"><button id="shelf">🎒 '+foundCount()+'/32</button><button class="sail" id="sail">▶ '+(totalStars()===80?'Chơi lại':'Đi tiếp')+' · '+Q[44+Math.floor(n/10)]+'</button></div>',()=>D.close())
 D.dataset.view='atlas';studioLinks()
 D.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>land(+b.dataset.land))
 $('shelf').onclick=()=>journal(atlas)
 if(totalStars()===80&&journeyCount()<100){const r=roomCount(0)<10?0:1;$('sail').textContent='▶ '+rooms[r];$('sail').onclick=()=>lobby(r)}else $('sail').onclick=()=>enter(n)
 speakTrip([Q[0]])
}
function journal(back){
 shell('Túi khám phá · '+foundCount()+'/32','<div class="journal">'+icons.map((_,i)=>'<div><button class="bookmark" data-bookmark="'+i+'" style="'+themeStyle(i)+'">'+Q[44+i]+'</button>'+range(4*i,4).map(id=>'<button data-treasure="'+id+'" aria-label="'+(progress.gifts[id]?finds[id]:'Tìm ở '+Q[44+i])+'">'+(progress.gifts[id]?tokenArt(id):'？')+'</button>').join('')+'</div>').join('')+'</div>',back)
 D.dataset.view='journal'
 D.querySelectorAll('[data-bookmark]').forEach(b=>b.onclick=()=>land(+b.dataset.bookmark))
 D.querySelectorAll('[data-treasure]').forEach(b=>b.onclick=()=>{
  const id=+b.dataset.treasure
  if(!progress.gifts[id])return land(Math.floor(id/4))
  burst(b);speakTrip([finds[id]])
 })
 speakTrip([finds[34]])
}
const activities=[[0,1],[2,3],[4],[5],[6],[7],[9],[10]]
const titles=['🎣 Câu cá','🏖️ Xây lâu đài','🍄 Hái nấm','🦋 Bắt bướm','🐝 Tìm mật','🌬️ Chong chóng','🦆 Vịt về nhà','🍎 Hứng táo','','🌟 Nối sao','🌈 Tô cầu vồng']
function playground(i,k){
 const lines=Object.keys(window.gameWords)
 shell(titles[k],'<div id="yard"></div><div id="gamebar"><button id="tell"></button><button id="again">↻</button></div>',()=>land(i))
 landscape(i,'games')
 const board=$('yard'),tell=$('tell'),low=matchMedia('(prefers-reduced-motion:reduce)').matches
 let done=false,count=0,active=null,move,up,down,guide
 const place=(a,x,y)=>{a.x=x;a.y=y;a.style.left=x+'%';a.style.top=y+'%';return a}
 function toy(art,x,y,sz=20,cls=''){
  const a=document.createElement('div')
  a.className='playtoy '+cls
  a.innerHTML=typeof art==='number'?tokenArt(art):art
  a.style.setProperty('--size',sz)
  board.append(a)
  return place(a,x,y)
 }
 function point(x,y){
  const b=board.getBoundingClientRect()
  return [100*(x-b.left)/b.width,100*(y-b.top)/b.height].map(v=>Math.min(98,Math.max(2,v)))
 }
 function near(a,x,y){
  const b=a.getBoundingClientRect(),r=board.getBoundingClientRect()
  return Math.hypot((x-a.x)*r.width/100,(y-a.y)*r.height/100)<Math.max(42,b.width*.84)
 }
 function hint(a,b){
  guide?.remove()
  guide=toy('👆',a.x,a.y,11,'tutorial')
  if(!low)guide.animate([{opacity:0},{opacity:1,offset:.15},{left:b.x+'%',top:b.y+'%',opacity:1,offset:.8},{left:b.x+'%',top:b.y+'%',opacity:0}],{duration:2200,iterations:Infinity})
 }
 function say(n){
  tell.textContent='🔊 '+lines[n]
  tell.onclick=()=>speakTrip([lines[n]])
  tell.click()
 }
 function score(a,total){
  burst(a)
  if(++count<total)return false
  done=true;guide?.remove()
  progress.games??={};progress.games[k]=true;saveTrip()
  say(11)
  $('again').textContent='↻ Chơi lại'
  const next=activities[i].find(t=>t>k)??activities[(i+1)%8][0]
  const go=document.createElement('button')
  go.id='nextToy';go.textContent=titles[next]+' ›'
  go.onclick=()=>playground(activities.findIndex(list=>list.includes(next)),next)
  $('gamebar').append(go)
  return true
 }
 $('again').onclick=()=>playground(i,k)
 board.onpointerdown=e=>{
  if(done||active!==null)return
  e.preventDefault()
  board.setPointerCapture(e.pointerId);active=e.pointerId
  down?.(...point(e.clientX,e.clientY))
 }
 board.onpointermove=e=>{if(!done&&active===e.pointerId)move?.(...point(e.clientX,e.clientY))}
 board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
  if(active!==e.pointerId)return
  active=null
  if(!done)up?.(...point(e.clientX,e.clientY))
 }
 say(k)
 if([0,3,4,6].includes(k)){
  const fish=k===0,duck=k===6
  if(fish)board.classList.add('sea')
  const spots=duck?[[73,76],[32,53],[68,31],[34,12]]:[[20,fish?62:29],[50,fish?84:59],[80,fish?53:23]]
  const targets=spots.map(([x,y],j)=>{
   const a=toy(fish?17:duck?(j===3?16:18):k===3?8:10,x,y,duck&&j===3?27:21,'floating')
   if(!duck)a.firstChild.style.filter='hue-rotate('+j*65+'deg)'
   if(!low&&(fish||k===3))a.animate([{transform:'translate(-20%,10%)'},{transform:'translate(20%,-10%)'}],{duration:2000+j*300,direction:'alternate',iterations:Infinity})
   return a
  })
  const net='<svg viewBox="0 0 100 100"><path d="M44 48L88 94" stroke="#89491f" stroke-width="10" stroke-linecap="round"/><circle cx="41" cy="41" r="34" fill="#deffff99" stroke="#ff687c" stroke-width="7"/><path d="M15 30H67M9 47H73M24 63H58M25 13V69M42 7V74M58 13V69" stroke="white" stroke-width="2"/></svg>'
  const tool=toy(fish?'<div class="bobber"></div>':duck?16:k===3?net:9,duck?16:50,fish?19:85,fish?14:23,'handtoy')
  let hooked
  function show(){if(duck)targets[0].classList.add('glowtoy');hint(tool,targets[0])}
  show()
  down=move=(x,y)=>{
   place(tool,x,y)
   if(hooked){
    place(hooked,x,y+6)
    if(y>34)return
    hooked.classList.add('caught');place(hooked,17+count*32,13);hooked=null
    if(!score(tool,3))show()
    return
   }
   const t=targets.find((a,j)=>(!duck||j===0)&&near(a,x,y))
   if(!t)return
   targets.splice(targets.indexOf(t),1)
   t.getAnimations().forEach(m=>m.cancel())
   if(fish){hooked=t;burst(t);hint(tool,{x,y:15});return}
   t.classList.remove('glowtoy')
   if(k===3){place(t,18+count*32,12);t.classList.add('caught')}
   else if(!duck)t.innerHTML='🌻'
   else if(!targets.length)place(tool,54,17)
   if(!score(t,duck?4:3))show()
  }
 }else if(k===1||k===2){
  const sand=k===1
  const tower='<svg viewBox="0 0 100 100"><path d="M50 31V2L85 12L50 22" fill="#ff5362" stroke="#b04f33" stroke-width="3"/><path d="M10 96L16 51H9V30H24V40H41V30H59V40H76V30H91V51H84L90 96Z" fill="#ffcf74" stroke="#b97133" stroke-width="4"/><path d="M36 96V77A14 14 0 0 1 64 77V96" fill="#a45a38"/><path d="M15 54H85" stroke="#fff2b7" stroke-width="6"/></svg>'
  const basket=sand?null:toy('🧺',50,81,31)
  const slots=[23,50,77].map((x,j)=>sand?toy(tower,x,j===1?31:36,j===1?36:28,'slottoy'):basket)
  const parts=[17,50,83].map((x,j)=>toy(sand?tower:5,x,sand?78:42+j%2*12,25))
  let held,home
  hint(parts[0],slots[0])
  down=(x,y)=>{
   held=parts.find(a=>near(a,x,y))
   if(held){home=[held.x,held.y];held.classList.add('handtoy');guide.remove()}
  }
  move=(x,y)=>{if(held)place(held,x,y)}
  up=(x,y)=>{
   if(!held)return
   held.classList.remove('handtoy')
   const target=slots.find(a=>near(a,x,y))
   if(target){
    slots.splice(slots.indexOf(target),1);parts.splice(parts.indexOf(held),1)
    if(sand){target.classList.remove('slottoy');held.remove()}
    else{place(held,39+count*11,73-count%2*5);held.style.setProperty('--size',14)}
    score(target,3)
   }else place(held,...home)
   held=null
   if(parts.length)hint(parts[0],slots[0])
  }
 }else if(k===5){
  toy('<div style="background:#bb7336;width:8%;height:100%;border-radius:20px"></div>',50,73,48)
  const wheel=toy('<svg viewBox="0 0 100 100">'+['#ff6175','#ffa923','#19d8ba','#7780ff'].map((c,j)=>'<path transform="rotate('+j*90+' 50 50)" d="M50 50Q6 12 50 2L92 8Q62 8 50 50" fill="'+c+'" stroke="white" stroke-width="2"/>').join('')+'<circle cx="50" cy="50" r="7" fill="#ffdc56" stroke="white" stroke-width="3"/></svg>',50,46,76)
  let angle,total=0,turn=0
  hint({x:22,y:46},{x:50,y:21})
  down=(x,y)=>angle=Math.atan2(y-46,x-50)
  move=(x,y)=>{
   const next=Math.atan2(y-46,x-50),delta=Math.atan2(Math.sin(next-angle),Math.cos(next-angle))
   angle=next;turn+=delta;total+=Math.abs(delta)
   wheel.style.rotate=turn+'rad'
   if(total>(count+1)*Math.PI){
    toy(14,17+count*33,12,17)
    if(score(wheel,3)&&!low)wheel.animate([{rotate:turn+'rad'},{rotate:(turn+15)+'rad'}],{duration:3300,easing:'ease-out'})
   }
  }
 }else if(k===7){
  const tree=toy('🌳',50,32,57),basket=toy(22,50,86,26)
  const apples=[28,71,49].map((x,j)=>toy('🍎',x,21+j*7,14))
  let prev,shake=0,fall=false
  hint({x:27,y:32},{x:72,y:32})
  function drop(){
   const a=apples[count]
   hint(basket,{x:a.x,y:86})
   let start
   function tick(now){
    if(!board.isConnected||!D.open||done)return
    start??=now
    place(a,a.x,Math.min(81,32+(now-start)/55))
    if(a.y>=77&&Math.abs(a.x-basket.x)<16){
     a.remove();if(!score(basket,3))drop()
    }else requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
  }
  down=x=>{prev=x;if(fall)place(basket,x,86)}
  move=x=>{
   if(fall)return place(basket,x,86)
   shake+=Math.abs(x-prev);prev=x
   tree.style.rotate=(x-50)/3+'deg'
   if(shake>90){tree.style.rotate='0deg';fall=true;say(8);drop()}
  }
 }else{
  const stars=k===9
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none')
  board.append(svg)
  const colors=stars?['#ffe674']:['#ff6180','#ffbd37','#43d5ab','#798aff']
  let dots,j
  function row(){
   j=0
   const coords=stars?[[13,65],[35,38],[50,73],[66,32],[87,52]]:range(0,7).map(n=>[12+n*76/6,72-(55-count*11)*Math.sin(n*Math.PI/6)])
   dots=coords.map(([x,y])=>toy(stars?'⭐':'',x,y,stars?15:8,'stardot'))
   dots[0].classList.add('glowtoy')
   hint(dots[0],dots[1])
  }
  row()
  down=move=(x,y)=>{
   const a=dots[j]
   if(!near(a,x,y))return
   if(j){
    const p=dots[j-1]
    svg.insertAdjacentHTML('beforeend','<line x1="'+p.x+'" y1="'+p.y+'" x2="'+a.x+'" y2="'+a.y+'" stroke="'+colors[count]+'" stroke-width="'+(stars?1:4)+'" stroke-linecap="round"/>')
   }
   a.classList.remove('glowtoy')
   if(!stars)a.style.opacity=0
   else burst(a)
   if(++j===dots.length){
    if(!score(a,colors.length)){dots.forEach(d=>d.remove());row()}
   }else{
    dots[j].classList.add('glowtoy');hint(a,dots[j])
   }
  }
 }
}
function land(i){
 let n=Math.floor(progress.last/10)===i&&stars(progress.last)<4?progress.last:range(i*10,10).find(x=>stars(x)<4)
 const positions=[[10,27],[30,14],[50,26],[70,14],[90,27],[90,74],[70,87],[50,74],[30,87],[10,74]]
 const dots=positions.map(([x,y],j)=>{
 const p=i*10+j,h=stars(p)
 return '<button data-stop="'+p+'" aria-label="Chặng '+(j+1)+', '+h+' trên 4" style="left:'+x+'%;top:'+y+'%" class="'+(h===4?'earned':p===n?'current':'')+'">'+(h===4?'⭐':j+1)+(h>0&&h<4?'<small>'+'•'.repeat(h)+'</small>':'')+'</button>'
 }).join('')
 const cast=range(i*4,4).map((id,j)=>'<button class="friend" data-find="'+id+'" aria-label="'+finds[id]+'" style="left:'+[14,39,64,86][j]+'%;top:'+[[74,86,47,80],[69,78,39,62],[44,63,77,56],[75,55,30,76],[78,59,72,83],[71,81,62,73],[52,36,69,54],[70,46,28,74]][i][j]+'%">'+tokenArt(id)+'</button>').join('')
 shell(Q[44+i]+' · '+countIsland(i)+'/10 ⭐','<div class="habitat">'+cast+'<output id="tagline" aria-live="polite"></output></div><div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+positions.map(p=>p.join(',')).join(' ')+'"/></svg>'+dots+'</div><div class="expedition"><button id="shelf">🎒 '+foundCount()+'/32</button><button class="sail" id="sail">▶ '+(n==null?'Chơi lại':'Chặng '+(n%10+1))+'</button><button id="tour" aria-label="Tìm theo tiếng gọi">🔎</button></div>',atlas)
 landscape(i,'land')
 const list=document.createElement('div')
 list.className='toylist'
 for(const k of activities[i]){
  const b=document.createElement('button')
  b.textContent=titles[k]+(progress.games?.[k]?' ✓':'')
  b.onclick=()=>playground(i,k)
  list.append(b)
 }
 D.append(list)
 const friends=[...D.querySelectorAll('[data-find]')]
 let hunt=[]
 function nameIt(){
  $('tagline').textContent='🔎 '+finds[hunt[0]];if(muted)$('tagline').insertAdjacentHTML('afterbegin',tokenArt(hunt[0]))
  speakTrip([finds[hunt[0]]])
 }
 $('tour').onclick=()=>{hunt=shuffle(range(i*4,4));nameIt()}
 for(const b of friends){
  const id=+b.dataset.find
  b.classList.toggle('saved',!!progress.gifts[id])
  b.onclick=()=>{
   if(hunt.length&&hunt[0]!==id){
    speakTrip([finds[id],finds[hunt[0]]])
    friends[hunt[0]%4].classList.add('nudge')
    return
   }
   friends.forEach(el=>el.classList.remove('nudge'))
   const fresh=!progress.gifts[id]
   progress.gifts[id]=true;saveTrip();burst(b);b.classList.add('saved')
   $('shelf').textContent='🎒 '+foundCount()+'/32'
   $('tagline').textContent=(fresh?'🎒 +1 · ':'')+finds[id]
   if(hunt.length){
    hunt.shift()
    if(hunt.length){nameIt();return}
    $('tagline').textContent='⭐ 4 / 4'
    return speakTrip([finds[33]])
   }
   speakTrip([finds[id]])
  }
 }
 D.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>enter(+b.dataset.stop))
 $('sail').onclick=()=>enter(n??i*10)
 $('shelf').onclick=()=>journal(()=>land(i))
 speakTrip([Q[44+i],finds[32],Q[1]])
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
 shell(Q[44+i],'<div class="trophy"><div>'+(done?'⭐':'🐾')+'</div>'+tokenArt(i*4+stage%4)+'<h2>'+(full?'Đủ 80 sao trên 8 đảo!':done?'Thêm một ngôi sao!':'Còn '+(4-stars(stage))+' thử thách')+'</h2><p>'+journeyCount()+' / 100 ⭐</p></div><button class="sail" id="sail">'+(full?'Bản đồ':done?'Đi tiếp →':'Thử lại →')+'</button><button id="rAtlas">8 đảo</button>',()=>land(i))
 landscape(i,'prize')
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
 landscape(Math.floor(stage/10),'play')
 D.insertAdjacentHTML('beforeend','<div class="trailPal" aria-hidden="true">'+tokenArt(Math.floor(stage/10)*4+step)+'</div>')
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
  D.querySelector('.trailPal').classList.add('happy');burst(b);finished=true;progress.solved[ix]=1;saveTrip()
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
D.onclose=()=>{halt();if($('journeyBtn'))$('journeyBtn').textContent='🗺️ Hành trình · '+journeyCount()+'/100'}
window.openIslands=()=>{D.showModal();atlas()}
window.tripCount=journeyCount
if($('journeyBtn'))$('journeyBtn').textContent='🗺️ Hành trình · '+journeyCount()+'/100'
})()





