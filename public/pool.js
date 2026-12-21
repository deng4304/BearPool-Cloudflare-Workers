'use strict'
const Pool = (() => {
  const W=1000,H=500,R=17,D=2*R, dt=1/240
  const pockets=[[0,0],[500,-5],[1000,0],[0,500],[500,505],[1000,500]]
  const group=n=>n===0||n===8?null:+(n>8)
  function rack(turn=0){
    const balls=[{x:250,y:250,n:0}], order=[1,10,3,4,8,14,13,6,11,2,7,9,5,12,15]
    let k=0
    for(let i=0;i<5;i++) for(let j=0;j<=i;j++)
      balls.push({x:714+i*(D+.18)*Math.sqrt(.75),y:250+(j-i/2)*(D+.18),n:order[k++]})
    return {balls,turn,groups:[null,null],hand:false,winner:null,msg:'开球',shots:0}
  }
  function fits(balls,x,y){
    return Number.isFinite(x)&&Number.isFinite(y)&&x>=R&&y>=R&&x<=W-R&&y<=H-R&&
      pockets.every(([a,b])=>Math.hypot(x-a,y-b)>36)&&
      balls.every(b=>!b.n||Math.hypot(x-b.x,y-b.y)>=D+.1)
  }
  function respot(balls){
    for(let i=0;i<26;i++)for(let j=0;j<13;j++){
      let x=250+((37*i)%925),y=250+((j+1>>1)*37)*(j%2?1:-1)
      if(fits(balls,x,y))return {x,y,n:0}
    }
  }
  function guide(balls,angle){
    let [c,...others]=balls,dx=Math.cos(angle),dy=Math.sin(angle),target
    let t=Math.min((dx>0?W-R-c.x:c.x-R)/(Math.abs(dx)||1e-10),(dy>0?H-R-c.y:c.y-R)/(Math.abs(dy)||1e-10))
    for(let b of others){
      let x=b.x-c.x,y=b.y-c.y,d=x*dx+y*dy,q=D*D-(x*dy-y*dx)**2
      if(q>0&&d>0&&d-Math.sqrt(q)<t){t=d-Math.sqrt(q);target=b}
    }
    return {x:c.x+dx*t,y:c.y+dy*t,target}
  }
  function shoot(s,angle,power,pos,record=true){
    if(s.winner!==null||!Number.isFinite(angle)||Math.abs(angle)>10||
      !Number.isFinite(power)||power<1||power>100)throw Error('无效击球')
    let balls=s.balls.map(b=>({...b,u:0,v:0})),cue=balls[0]
    if(s.hand&&pos){
      if(!fits(balls,pos.x,pos.y)) throw Error('请把白球放在空位')
      cue.x=pos.x;cue.y=pos.y
    }
    const speed=120+power*17.8
    cue.u=Math.cos(angle)*speed;cue.v=Math.sin(angle)*speed
    let first=null,rail=false,potted=[],frames=[],sounds=[],tick=0
    function snapshot(){
      if(record)frames.push(balls.filter(b=>!b.out).map(({x,y,n})=>({x,y,n})))
    }
    function sound(type,energy){
      if(record&&energy>55)sounds.push([tick*dt,type,Math.min(1,energy/950)])
    }
    snapshot()
    for(tick=1;tick<=2400;tick++){
      for(let b of balls){
        if(b.out)continue
        b.x+=b.u*dt;b.y+=b.v*dt
        if(pockets.some(([x,y])=>(b.x-x)**2+(b.y-y)**2<(x===500?32:35)**2)){
          b.out=true;potted.push(b.n);sound('pot',650);continue
        }
        if((b.x<R&&b.u<0)||(b.x>W-R&&b.u>0)){
          b.x=b.u<0?R:W-R;sound('rail',Math.abs(b.u));b.u*=-.82;if(first)rail=true
        }
        if((b.y<R&&b.v<0)||(b.y>H-R&&b.v>0)){
          b.y=b.v<0?R:H-R;sound('rail',Math.abs(b.v));b.v*=-.82;if(first)rail=true
        }
      }
      for(let i=0;i<balls.length;i++){
        const a=balls[i];if(a.out)continue
        for(let j=i+1;j<balls.length;j++){
          const b=balls[j];if(b.out)continue
          let x=b.x-a.x,y=b.y-a.y,d=x*x+y*y
          if(d>=D*D||!d)continue
          d=Math.sqrt(d);x/=d;y/=d
          const shift=(D-d)/2
          a.x-=shift*x;a.y-=shift*y;b.x+=shift*x;b.y+=shift*y
          const force=((a.u-b.u)*x+(a.v-b.v)*y)*.985
          if(force<=0)continue
          if(i===0&&!first)first=b.n
          sound('hit',force)
          a.u-=x*force;a.v-=y*force;b.u+=x*force;b.v+=y*force
        }
      }
      let moving=false
      for(let b of balls){
        if(b.out)continue
        const v=Math.hypot(b.u,b.v)
        if(v<4){b.u=b.v=0;continue}
        const f=Math.max(0,1-dt*(155/v+.27))
        b.u*=f;b.v*=f;moving=true
      }
      if(tick%4===0)snapshot()
      if(!moving)break
    }
    let left=balls.filter(b=>!b.out).map(({x,y,n})=>({x:Math.max(R,Math.min(W-R,x)),y:Math.max(R,Math.min(H-R,y)),n}))
    let turn=s.turn,groups=s.groups.slice(),own=groups[turn],winner=null
    const black=own!==null&&!s.balls.some(b=>group(b.n)===own)
    const wrong=black?first!==8:first===8||own!==null&&group(first)!==own
    const foul=potted.includes(0)?'白球落袋':!first?'未碰到目标球':wrong?'先碰错球':!rail&&!potted.length?'未碰库':''
    let msg
    if(potted.includes(8)){
      winner=black&&!foul?turn:1-turn
      msg=foul||(!black?'提前打进黑八':'成功打进黑八')
    }else if(foul){turn=1-turn;msg=foul+'，自由球'}
    else{
      if(own===null&&potted.length){own=group(potted[0]);groups[turn]=own;groups[1-turn]=1-own}
      if(potted.some(n=>group(n)===own))msg='进球，继续击球'
      else{turn=1-turn;msg='换人击球'}
    }
    if(cue.out||foul&&!fits(left,left[0].x,left[0].y)){
      left=left.filter(b=>b.n);left.unshift(respot(left))
    }
    return {frames,sounds,duration:Math.ceil(tick*dt*1000),state:{balls:left,groups,turn,winner,hand:!!foul,msg,shots:s.shots+1}}
  }
  return {W,H,R,pockets,group,rack,guide,shoot,fits}
})()
if(typeof module!=='undefined')module.exports=Pool
