'use strict'
function portrait(p){
 const fur=p?'#bc794b':'#ffcf7e',light=p?'#e4a369':'#ffe4a5',inner=p?'#814632':'#ee965c'
 return `<svg viewBox="0 0 120 116" xmlns="http://www.w3.org/2000/svg">
 <g stroke="#45261f" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round" fill="${fur}">
 <path d="M24 102Q25 70 60 72T96 102Z"/>
 <path fill="${p?'#5accb2':'#f56045'}" d="M21 79L60 108L98 78Z"/>
 <g transform="rotate(${p?6:-6} 60 62)">
 <circle cx="26" cy="35" r="17"/><circle cx="94" cy="35" r="17"/>
 <g fill="${inner}" stroke="none"><circle cx="26" cy="35" r="10"/><circle cx="94" cy="35" r="10"/></g>
 <path d="M12 64C12 33 35 19 60 19S108 36 108 64C112 104 8 104 12 64Z"/>
 <path d="M19 53Q31 23 68 25" stroke="${light}" fill="none" stroke-width="5"/>
 ${p?`<path fill="#47c7aa" d="M34 31Q37 2 68 8Q88 11 90 33Z"/><path d="M32 27Q16 26 14 34Q13 39 28 37Q67 29 90 35Q85 21 32 27Z" fill="#81e3bc"/>
 <path fill="#ffdc55" stroke-width="1.8" d="M57 10l3 5 6 1-4 4 1 5-6-2-5 2 1-6-4-4 6-1Z"/>`
 :`<path fill="#95c552" d="M62 21Q60 4 40 6Q44 21 62 21Q80 22 82 6Q65 5 62 21Z"/>`}
 <g transform="translate(${p?-4:4} 0)" stroke="none">
 <ellipse fill="#ffebc6" cx="60" cy="70" rx="19" ry="15"/>
 <g fill="#40221d"><ellipse cx="39" cy="57" rx="5" ry="6.3"/><ellipse cx="81" cy="57" rx="5" ry="6.3"/>
 <path d="M54 62Q60 59 66 62Q68 65 60 69Q52 66 54 62"/></g>
 <g fill="#fff"><circle cx="40" cy="55" r="1.7"/><circle cx="82" cy="55" r="1.7"/></g>
 <path stroke="#43231d" stroke-width="2.6" fill="none" d="M60 67v3m-8 1q3 6 8-1q5 6 8 1"/>
 <g fill="#ff8b73"><ellipse cx="29" cy="70" rx="8" ry="5"/><ellipse cx="91" cy="70" rx="8" ry="5"/></g>
 </g></g>
 ${[0,1].map(i=>`<g transform="translate(${i?85:31} 99) rotate(${i?15:-15})"><ellipse rx="15" ry="12"/><path d="M-5 7V4M3 8V5" stroke-width="2.3"/></g>`).join('')}
 </g></svg>`
}
const colors=['#fffdf5','#ffcc14','#2872e8','#fa4543','#8951cf','#ff8321','#1fab67','#ab2944','#272633','#ffcb13','#2872e8','#fa4543','#8951cf','#ff8321','#19ab67','#ab2944']
const tau=Math.PI*2
function circle(c,x,y,r,fill,stroke,w=1){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function box(c,x,y,w,h,r,fill,stroke,l=1){
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
}
function line(c,pts,stroke,w,fill){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function decorate(){
 const paw='<ellipse cx="50" cy="62" rx="27" ry="21"/><ellipse cx="15" cy="43" rx="10" ry="13"/><ellipse cx="36" cy="22" rx="11" ry="15"/><ellipse cx="65" cy="22" rx="11" ry="15"/><ellipse cx="85" cy="43" rx="10" ry="13"/>'
 const star='<path d="M50 7Q57 45 88 49Q57 55 50 92Q43 55 12 49Q43 43 50 7Z" stroke="#794624" stroke-width="6" stroke-linejoin="round"/>'
 const curl='<path d="M5 67C25 18 48 78 50 41C52 11 8 60 96 34" stroke="#ebbb81" stroke-width="7" stroke-linecap="round" fill="none"/>'
 document.querySelector('#decor').innerHTML=[[10,23,0,-27,1],[4,62,1,-12,.56],[13,79,0,20,1.1],[86,18,1,12,.62],[91,41,0,24,1.15],[85,80,2,-9,.95],[20,12,1,5,.41],[7,42,2,-30,.82],[94,71,1,0,.35],[73,88,0,-17,.7],[22,86,1,10,.42],[76,9,2,-30,.7]].map(([x,y,k,a,s])=>`<svg style="left:${x}%;top:${y}%;transform:rotate(${a}deg) scale(${s});opacity:${k===1?.84:.54}" fill="${k?'#ffcf48':'#f1c788'}" viewBox="0 0 100 100">${[paw,star,curl][k]}</svg>`).join('')
}
function table(){
 const c=document.querySelector('#cloth').getContext('2d'),ink='#43261e'
 c.setTransform(2,0,0,2,120,120);c.lineJoin='round';c.lineCap='round'
 box(c,-56,-44,1112,601,60,'#9a4b29',ink,7)
 box(c,-56,-50,1112,597,59,'#cb6d35','#703318',3)
 box(c,-56,-55,1112,599,58,'#e5954b',ink,6)
 box(c,-50,-49,1100,586,51,'#eaa155','#ffcf7a',5)
 let seed=782
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 // Carved grain in the maple surround
 c.save();c.clip()
 for(let i=0;i<1080;i++){
   const v=i>720, a=rand()*1100-50,b=rand()*32-49
   c.save();if(v){c.translate(i%2?0:1000,0);c.rotate(i%2?-Math.PI/2:Math.PI/2)}
   else if(i%2)c.translate(0,561)
   const x=v?(i%2?-a:a):a
   c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+20,b-3,x+rand()*96,b+rand()*3)
   c.strokeStyle=i%3?'#b552242b':'#ffe89a4d';c.lineWidth=.8+rand()*1.6;c.stroke();c.restore()
 }
 c.restore()
 box(c,-22,-22,1044,544,28,'#075b4c','#7e411f',8)
 box(c,-20,-20,1040,540,25,'#128367','#35271c',3)
 box(c,0,0,1000,500,14,'#229975')
 const cloth=c.createRadialGradient(490,220,12,500,250,593)
 cloth.addColorStop(0,'#30b590');cloth.addColorStop(.72,'#1ea784');cloth.addColorStop(1,'#128261')
 box(c,0,0,1000,500,12,cloth)
 const texture=c.getImageData(120,120,2000,1000),data=texture.data
 for(let i=0;i<data.length;i+=4){
   const grain=rand()*17-8
   data[i]+=grain;data[i+1]+=grain;data[i+2]+=grain
 }
 c.putImageData(texture,120,120)
 c.save();c.beginPath();c.rect(0,0,1000,500);c.clip()
 c.shadowColor='#08392f99';c.shadowBlur=26;c.shadowOffsetY=8;box(c,-10,-10,1020,520,12,null,'#074a3d',20);c.restore()
 line(c,[[250,0],[250,500]],'#fffdd83d',2)
 c.beginPath();c.arc(250,250,93,Math.PI*.5,Math.PI*1.5);c.stroke()
 circle(c,714,250,4,'#ffffff70')
 c.save();c.translate(500,250);c.rotate(-.18)
 for(let [x,y,w,h,r] of [[0,12,27,21,0],[-34,-6,9,13,-.45],[-13,-25,10,14,-.18],[13,-25,10,14,.18],[34,-6,9,13,.45]]){
   c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fillStyle='#00543d23';c.fill()
 }
 c.restore()
 for(let side=0;side<4;side++){
   c.save()
   const [x,y]=[[0,0],[1000,0],[1000,500],[0,500]][side]
   c.translate(x,y);c.rotate(side*Math.PI/2)
   for(let j=0;j<(side%2?1:2);j++){
     c.save();c.translate(j*500,0)
     line(c,[[22,-18],[478,-18],[464,0],[36,0]],'#094739',2.8,'#128568')
     line(c,[[35,-15],[465,-15]],'#54c89c',3)
     line(c,[[38,-3],[462,-3]],'#0a6755',4)
     for(let d of [125,250,375]){
       line(c,[[d,-42],[d+6,-35],[d,-28],[d-6,-35]],'#924d27',1.8,'#ffedb2')
     }
     c.restore()
   }
   c.restore()
 }
 for(let [x,y] of Pool.pockets){
    c.save();c.translate(x,y);if(y>250)c.scale(1,-1)
    if(x===500){
      box(c,-34,-48,68,44,10,'#72402d',ink,4)
      box(c,-27,-45,54,36,8,'#ad6840','#d39456',2)
    }else{
      if(x>500)c.scale(-1,1)
      c.beginPath();c.moveTo(-55,38);c.lineTo(-55,1);c.arcTo(-55,-54,0,-54,55);c.lineTo(38,-54);c.lineTo(38,-22);c.lineTo(-22,38);c.closePath()
      c.fillStyle='#79422d';c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke()
      c.beginPath();c.moveTo(-48,25);c.lineTo(-48,0);c.arcTo(-48,-47,0,-47,47);c.lineTo(27,-47);c.strokeStyle='#b67148';c.stroke()
      for(let [a,b] of [[26,-37],[-37,26]])circle(c,a,b,4,'#ffcf74',ink,1.5)
    }
    const r=x===500?31:34
    circle(c,0,0,r+2,'#65402e','#38251b',3)
    circle(c,0,0,r-1,'#21191c','#ae7047',2)
    circle(c,0,-3,r-5,'#140f15')
    c.beginPath();c.arc(0,0,r-5,.25*Math.PI,.77*Math.PI);c.lineWidth=3;c.strokeStyle='#503737';c.stroke()
    c.restore()
 }
}
function ball(c,b){
 const {x,y,n}=b,r=Pool.R
 c.save();c.translate(x,y)
 c.shadowColor='#12302599';c.shadowOffsetY=6;c.shadowBlur=7
 circle(c,0,0,r,n>8?colors[0]:colors[n],'#302220',1.9)
 c.shadowColor='transparent'
 c.save();c.clip()
 if(n>8){c.save();c.rotate((n%5-2)*.45);c.fillStyle=colors[n];c.fillRect(-18,-10,36,20);c.restore()}
 if(n){
   circle(c,.8,-.7,9.25,'#fffdf4')
   c.fillStyle='#221e23';c.textAlign='center';c.textBaseline='middle';c.font='900 '+(n<10?14:12)+'px Arial';c.fillText(n,.8,0)
 }
 const g=c.createRadialGradient(-5,-7,2,0,0,r)
 g.addColorStop(0,'#fffffc25');g.addColorStop(.54,'#fff0');g.addColorStop(.86,'#28112635');g.addColorStop(1,'#21071866')
 circle(c,0,0,r,g)
 c.beginPath();c.ellipse(-7,-10,5,2.5,-.56,0,tau);c.fillStyle='#ffffffba';c.fill()
 c.restore();c.restore()
}
function aimLine(c,balls,angle,power,hand){
 const cue=balls[0],end=Pool.guide(balls,angle)
 c.save();c.lineCap='round'
 c.setLineDash([7,8]);line(c,[[cue.x,cue.y],[end.x,end.y]],'#fffff1dd',2.6);c.setLineDash([])
 circle(c,end.x,end.y,17,'#ffffff24','#fffff1df',2.4)
 if(end.target){
   let t=end.target
   line(c,[[t.x,t.y],[t.x+(t.x-end.x)*2,t.y+(t.y-end.y)*2]],'#fff8bc95',2.4)
 }
 c.translate(cue.x,cue.y)
 if(hand)circle(c,0,0,26,null,'#ffdd56',3)
 c.rotate(angle);c.translate(-26-power*.17,0)
 c.shadowColor='#14231e64';c.shadowOffsetY=5;c.shadowBlur=4
 line(c,[[0,-4],[-359,-9],[-359,9],[0,4]],'#402619',2.8,'#ffd590')
 c.shadowColor='transparent'
 line(c,[[-174,-6],[-359,-9],[-359,9],[-174,6],[-125,0]],'#472320',2,'#974320')
 line(c,[[-206,-6],[-359,-9],[-359,9],[-206,6]],null,0,'#532d27')
 box(c,-369,-10,16,20,5,'#372122','#321912',2)
 box(c,-355,-9,7,18,1,'#ffc75c')
 line(c,[[-340,-5],[-219,-3]],'#92614a',2)
 for(let x of [-210,-200,-188])box(c,x,-6,4,12,0,'#ffbb52')
 line(c,[[-176,-2],[-14,-2]],'#ffefbd',2)
 box(c,-21,-4.5,17,9,1,'#fff7e0','#48281e',1.4)
 box(c,-5,-4.5,6,9,1,'#54b6d0','#35201a',1.6)
 c.restore()
}
