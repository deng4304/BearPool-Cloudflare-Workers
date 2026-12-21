'use strict'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const paths={
 off:'M12 2v10M6.4 5.4a9 9 0 1 0 11.2 0',
 wifi:'M2 8Q12-1 22 8M5 12Q12 5.5 19 12M8.5 16Q12 13 15.5 16M12 20h.01',
 help:'M8 8a4 4 0 1 1 6 3.5Q12 12 12 15M12 19h.01',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6M19 5q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6M16 15l6-6',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
 exit:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
 aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5m-10 0h.01',
 cue:'M2 19L18 4l2 2L5 22ZM13 9l2 2M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19L19 5',
 reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='help'?3.2:2.4}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
$$('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const canvas=$('#game'),c=canvas.getContext('2d'),slider=$('#power'),dlg=$('dialog'),names=['蜜糖','可可']
let state=Pool.rack(),angle=0,movie=null,room=null,pending=false,drag=null,noticeTimer,audio,muted=false,mode='',start=0
function read(k,session=false){try{return (session?sessionStorage:localStorage).getItem(k)}catch{return null}}
function save(k,v,session=false){try{(session?sessionStorage:localStorage).setItem(k,v)}catch{}}
function pop(kind,title,body){
 mode=kind;$('#panel').innerHTML='<h2>'+title+'</h2>'+body+'<p id="err"></p>'
 if(!dlg.open)dlg.showModal()
}
function closePanel(){dlg.close();mode=''}
$('#close').onclick=closePanel
dlg.oncancel=()=>mode=''
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}}
function note(msg,time=2000){
 clearTimeout(noticeTimer);$('#notice').hidden=!msg;$('#notice').textContent=msg
 if(time)noticeTimer=setTimeout(()=>$('#notice').hidden=true,time)
}
function face(i){
 const el=$$('.bear')[i],pic=read('bear'+i)
 if(pic){const img=new Image();img.src=pic;el.replaceChildren(img)}
 else el.innerHTML=portrait(i)
 el.onclick=()=>{
  pop('face',names[i]+'的头像','<p>选择一张本机图片。自定义头像仅在当前浏览器显示。</p><button class="gold" id="pick">选择图片</button><button id="original">恢复默认头像</button>')
  $('#original').onclick=()=>{save('bear'+i,'');face(i);closePanel()}
  $('#pick').onclick=()=>{$('#upload').value='';$('#upload').click()}
  $('#upload').onchange=async e=>{
   const file=e.target.files[0];if(!file)return
   try{
    const img=await createImageBitmap(file),d=Math.min(img.width,img.height),a=document.createElement('canvas')
    a.width=a.height=240;a.getContext('2d').drawImage(img,(img.width-d)/2,(img.height-d)/2,d,d,0,0,240,240)
    save('bear'+i,a.toDataURL('image/webp',.9));face(i);closePanel()
   }catch{note('无法读取图片');closePanel()}
  }
 }
}
document.addEventListener('pointerdown',wake)
function wake(){
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(type,v=1){
 if(!audio||muted)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 let f={pot:350,hit:1060,rail:210,cue:680,win:800}[type],len=type==='win'?.32:type==='pot'?.17:.057
 o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(type==='win'?1200:f*.36,t+len)
 g.gain.setValueAtTime(v*.24,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+len)
}
function soundUI(){
 $('#audio').innerHTML=icon(muted?'mute':'sound');$('#audio').title=muted?'开启音效':'关闭音效'
}
$('#audio').onclick=()=>{muted=!muted;save('mute',String(+muted));soundUI();tone('hit')}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('当前浏览器不支持全屏')}}
document.onfullscreenchange=()=>{$('#full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('#full').title=document.fullscreenElement?'退出全屏':'全屏'}
$('#rules').onclick=()=>{
 pop('rules','休闲黑八 · 玩法',`<p><strong>瞄准与击球</strong>　点按球桌选择方向，拖动可调整角度。用左右箭头微调，滑动设置力度，再点击击球或按空格键。</p>
 <p><strong>分组</strong>　蜜糖与可可轮流出杆。首次有效进球决定分组，1～7 为全色，9～15 为花色。打进本组球可以继续。</p>
 <p><strong>犯规</strong>　白球落袋、未碰球、先碰错球，或碰球后无球进袋也无球碰库，对方可拖动白球自由摆放。</p>
 <p><strong>胜负</strong>　清空本组球后，下一杆合法打进黑八即获胜，不限袋口。提前进黑八或进黑八时犯规均判负，开球也适用。</p><button class="gold" id="ok">知道了</button>`)
 $('#ok').onclick=closePanel
}
function playable(){return !movie&&!pending&&state.winner===null&&(!room||room.paired&&room.online&&room.seat===state.turn)}
function ui(){
 if($('#stopped'))return
 $$('.player').forEach((el,i)=>{
   const active=state.winner===null?i===state.turn:state.winner===i,g=state.groups[i]
   el.classList.toggle('active',active)
   el.querySelector('small').textContent=state.winner!==null?(active?'获胜':'落败'):room&&!room.paired?(i?'待加入':'房主'):active?(movie?'已出杆':state.hand?'自由球':'击球中'):(g===null?'未分组':g?'花色':'全色')
   const ns=state.balls.map(b=>b.n).filter(n=>Pool.group(n)===g&&n&&n!==8).sort((a,b)=>a-b)
   if(!ns.length&&g!==null&&state.balls.some(b=>b.n===8))ns.push(8)
   el.querySelector('.rack').innerHTML=Array.from({length:7},(_,j)=>ns[j]?`<i class="ball ${ns[j]>8?'stripe':''}" style="--c:${colors[ns[j]]}">${ns[j]}</i>`:'<i></i>').join('')
 })
 $('#strike').disabled=state.winner!==null?!!room?.seat:!playable()
 $('#strike').innerHTML=state.winner!==null?'再来一局':icon('cue')+'击球'
 $('#reset').disabled=!!movie||pending||!!room?.seat||!!room&&!room.paired
 $('#lan span').textContent=room?'房间 '+room.code:'好友对战'
 $('#lan').title=$('#lan span').textContent
 $('#tips').textContent=room?'你是'+names[room.seat]+' · '+(!room.paired?'等待好友加入':!room.online?'等待对方重连':state.winner!==null?'本局结束':room.seat===state.turn?'你的回合':'对方回合'):state.hand?'拖动白球自由摆放':'点击或拖动球桌瞄准'
 $('#keytip').textContent=matchMedia('(max-width:540px) and (orientation:portrait)').matches?'横屏视野更大':matchMedia('(pointer:coarse)').matches?'左右箭头微调方向':'按空格键击球'
 for(let el of [slider,$('#plus'),$('#minus')])el.disabled=!playable()
}
function draw(balls=state.balls){
 c.setTransform(2,0,0,2,440,120);c.clearRect(-220,-60,1440,620)
 if(!movie&&state.winner===null)aimLine(c,balls,angle,+slider.value,state.hand)
 for(let b of balls)ball(c,b)
}
function direction(){
 const [cue,...others]=state.balls,own=state.groups[state.turn]
 const legal=others.filter(b=>b.n!==8&&(own===null||Pool.group(b.n)===own))
 const t=(legal.length?legal:others).sort((a,b)=>Math.hypot(a.x-cue.x,a.y-cue.y)-Math.hypot(b.x-cue.x,b.y-cue.y))[0]
 angle=t?Math.atan2(t.y-cue.y,t.x-cue.x):0
}
function finish(s,announce=true){
 movie=null;state=s;drag=null;direction();ui();draw()
 if(s.winner!==null){
   tone('win');note(names[s.winner]+'获胜！',0)
   pop('end',names[s.winner]+'获胜！','<p>'+s.msg+'。本局共 '+s.shots+' 杆。</p>'+(room?.seat?'<p>等待房主重新开局。</p>':'<button class="gold" id="again">再来一局</button>'))
   if($('#again'))$('#again').onclick=resetGame
 }else if(announce)note(s.msg+' · '+names[s.turn],s.hand?2900:1600)
 else note('')
}
function animate(result,elapsed=0){
 drag=null;movie=result;ui();note('')
 const t=performance.now()-elapsed
 let i=0
 if(elapsed<100)tone('cue')
 function frame(now){
   if(movie!==result)return
   let ms=now-t
   if(ms>=result.duration){finish(result.state);return}
   while(i<result.sounds.length&&result.sounds[i][0]*1000<=ms){
     let [at,type,v]=result.sounds[i++];if(ms-at*1000<40)tone(type,v)
   }
   draw(result.frames[Math.min(result.frames.length-1,Math.max(0,Math.floor(ms*.06)))])
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function strike(){
 if(state.winner!==null){if(!room?.seat)resetGame();return}
 if(!playable()||drag)return
 wake()
 const power=+slider.value,pos=state.hand?{x:state.balls[0].x,y:state.balls[0].y}:null
 if(room)send('shot',{angle,power,pos})
 else animate(Pool.shoot(state,angle,power,pos))
}
$('#strike').onclick=strike
function resetGame(){
 closePanel()
 if(room)send('reset')
 else{start=1-start;finish(Pool.rack(start))}
}
$('#reset').onclick=()=>{
 pop('reset','重新开局？','<p>当前球局将结束，下一局交换开球顺序。</p><button class="gold" id="yes">重新开局</button><button id="no">继续本局</button>')
 $('#yes').onclick=resetGame;$('#no').onclick=closePanel
}
slider.oninput=()=>{slider.style.setProperty('--p',slider.value+'%');$('output').textContent=slider.value+'%';if(!movie)draw()}
function turn(delta){if(playable()){angle=Math.atan2(Math.sin(angle+delta),Math.cos(angle+delta));draw()}}
for(let [id,delta] of [['minus',-.002],['plus',.002]]){
 const b=$('#'+id);let timer
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);turn(delta);timer=setTimeout(()=>timer=setInterval(()=>turn(delta*2),32),330)}
 b.onlostpointercapture=()=>clearTimeout(timer)
 b.onclick=e=>{if(!e.detail)turn(delta)}
}
document.onkeydown=e=>{
 if(dlg.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)strike()}
 if(['ArrowLeft','ArrowRight'].includes(e.code)&&e.target!==slider){
   e.preventDefault();turn((e.code==='ArrowLeft'?-1:1)*(e.shiftKey?.0005:.003))
 }
}
function point(e){
 const r=$('#board').getBoundingClientRect()
 return {x:(e.clientX-r.left)*1120/r.width-60,y:(e.clientY-r.top)*620/r.height-60}
}
function aim(e){
 if(drag?.id!==e.pointerId||!playable())return
 const {x,y}=point(e),b=state.balls[0]
 if(drag.move){if(Pool.fits(state.balls,x,y)){b.x=x;b.y=y}}
 else if(Math.hypot(x-b.x,y-b.y)>5)angle=Math.atan2(y-b.y,x-b.x)
 draw()
}
canvas.onpointerdown=e=>{
 if(!playable()||drag||e.button!==0)return
 const {x,y}=point(e),b=state.balls[0]
 canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,move:state.hand&&Math.hypot(x-b.x,y-b.y)<32};aim(e)
}
canvas.onpointermove=aim
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
async function api(data){
 const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('联机服务未就绪，请检查 Workers 部署')
 const reply=await response.json()
 if(reply.error)throw Error(reply.error)
 return reply
}
function accept(r,d){
 if(room!==r||d.rev<r.rev)return
 const joined=!r.paired&&d.paired,changed=r.online!==d.online
 Object.assign(r,{paired:d.paired,online:d.online,rev:d.rev})
 if(joined&&mode==='room')closePanel()
 if(d.state&&r.rendered!==d.rev){
   r.rendered=d.rev
   if(mode==='end'||mode==='reset')closePanel()
   if(d.play){
     const p=d.play;state=p.state
     const result=Pool.shoot(state,p.angle,p.power,p.pos)
     result.state=d.state;animate(result,p.elapsed)
   }else finish(d.state,false)
 }
 if(joined)note('对战开始 · 你是'+names[r.seat])
 else if(!r.paired)note('等待好友加入 · '+r.code,0)
 else if(changed)note(r.online?'连接已恢复':'等待对方重连',r.online?1500:0)
 if(d.state||changed)ui()
}
async function send(op,extra={}){
 const r=room
 if(!r||pending)return
 if(op!=='poll'){pending=true;ui()}
 try{
  const d=await api({op,code:r.code,rev:r.rev,key:r.key,...extra})
  accept(r,d)
 }catch(e){
  if(room!==r)return
  if(/不存在|重新加入/.test(e.message)){localGame();note('房间已关闭，已回到同屏模式')}
  else if(op!=='poll'){note(e.message);setTimeout(()=>{if(r===room)send('poll')},400)}
  else if(r.online){r.online=false;ui();note('正在重新连接主机…',0)}
 }finally{if(op!=='poll'){pending=false;ui()}}
}
function subscribe(r){
 if(room!==r)return
 const url=new URL('/socket',location.href)
 url.protocol=location.protocol==='https:'?'wss:':'ws:'
 url.searchParams.set('room',r.code)
 const ws=new WebSocket(url,['bearpool',r.key])
 r.socket=ws
 ws.onmessage=event=>{
   if(room!==r||r.socket!==ws)return
   const data=JSON.parse(event.data)
   if(data.closed){localGame();note('房间已关闭，已回到同屏模式');return}
   accept(r,data)
 }
 ws.onclose=()=>{
   if(room!==r||r.socket!==ws)return
   r.socket=null
   send('poll')
   setTimeout(()=>subscribe(r),5000)
 }
}
async function loop(){
 const r=room
 if(r&&(!r.socket||r.socket.readyState!==1||Date.now()-(r.checked||0)>30000)){
   r.checked=Date.now()
   await send('poll')
 }
 setTimeout(loop,2000)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room)send('poll')})
function localGame(){
 const old=room
 room=null;old?.socket?.close();closePanel();history.replaceState(null,'',location.pathname);finish(Pool.rack(),false)
}
function lobby(code=''){
 if(room)return invite()
 if(location.protocol==='file:'){
   pop('offline','开启好友对战','<p>当前可在同一台设备上轮流击球。跨设备对战请打开已部署的游戏网址。</p>');return
 }
 pop('lobby','好友对战',`<p>房主创建房间，好友扫码或在游戏网页输入房号即可加入。进入房间将替换当前球局。</p>
 <button class="gold" id="create">创建房间</button><hr>
 <form class="row"><input id="code" inputmode="numeric" maxlength="6" placeholder="6 位房号" aria-label="房号"><button id="join">加入</button></form>`)
 $('#code').value=code
 $('#create').onclick=()=>enter('')
 $('form').onsubmit=e=>{e.preventDefault();const val=$('#code').value.trim();if(/^\d{6}$/.test(val))enter(val);else $('#err').textContent='请输入 6 位房号'}
}
async function enter(code){
 if(pending||room)return
 pending=true;ui()
 try{
   const d=await api({op:code?'join':'create',code,key:read('seat'+code,true)})
   const key=d.key||read('seat'+code,true);save('seat'+d.code,key,true)
   room={code:d.code,key,seat:d.seat,rev:0,checked:Date.now()}
   history.replaceState(null,'','?room='+d.code)
   closePanel();accept(room,d)
   subscribe(room)
   if(!d.paired)invite()
 }catch(e){if(!dlg.open)lobby(code);if($('#err'))$('#err').textContent=e.message}
 finally{pending=false;ui()}
}
function invite(){
 const r=room
 pop('room','房间 '+r.code,`<p>${r.paired?'已配对':'请好友扫码加入'} · 你是${names[r.seat]}</p>
 <div id="qr"></div>
 <div class="row"><input readonly id="link" aria-label="邀请链接"><button id="copy">复制</button></div>
 <p>退出房间将结束双方的对战。一小时没有加入、击球或重开，房间会自动关闭。</p>
 <button id="leave">退出房间</button>`)
 const link=location.origin+'/?room='+r.code;$('#link').value=link
 let qr=qrcode(0,'M');qr.addData(link);qr.make();$('#qr').innerHTML=qr.createSvgTag(5,20)
 $('#copy').onclick=async()=>{
   const el=$('#link');el.select()
   try{if(navigator.clipboard)await navigator.clipboard.writeText(el.value);else if(!document.execCommand('copy'))throw Error()
     $('#copy').textContent='已复制'
   }catch{$('#err').textContent='请长按链接复制'}
 }
 $('#leave').onclick=()=>{
   pop('leave','结束房间？','<p>双方将回到同屏模式。</p><button id="confirm">确认退出</button><button class="gold" id="back">返回</button>')
   $('#confirm').onclick=()=>{api({op:'leave',code:r.code,key:r.key}).catch(()=>{});localGame()}
   $('#back').onclick=invite
 }
}
$('#lan').onclick=()=>lobby()
decorate();table();face(0);face(1);muted=read('mute')==='1';soundUI();ui();slider.oninput()
const initial=new URLSearchParams(location.search).get('room')
if(/^\d{6}$/.test(initial)&&location.protocol!=='file:')enter(initial)
loop()
window.addEventListener('resize',ui)
