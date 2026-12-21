import { DurableObject } from 'cloudflare:workers'
import pool from '../public/pool.js'

const lifetime = 60 * 60 * 1000
const validCode = code => typeof code === 'string' && /^[1-9]\d{5}$/.test(code)
const json = (value, status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
const fail = (error,status=400) => json({error},status)
const missing = () => fail('房间已关闭或不存在',404)
const randomCode = () => String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
const methods = new Set(['create','join','shot','reset','poll','leave'])

async function requestBody(request) {
  const reader=request.body?.getReader()
  if(!reader) throw Error()
  const decoder=new TextDecoder()
  let str='',size=0
  for(;;){
    const {value,done}=await reader.read()
    if(done) break
    size+=value.byteLength
    if(size>2048){await reader.cancel();throw Error()}
    str+=decoder.decode(value,{stream:true})
  }
  return JSON.parse(str+decoder.decode())
}

export default {
  async fetch(request,env) {
    const url=new URL(request.url)
    if(!['/api','/socket'].includes(url.pathname)) return env.ASSETS.fetch(request)
    if(request.headers.get('Origin')!==url.origin) return fail('请从游戏页面进入',403)
    const room=code=>env.ROOMS.get(env.ROOMS.idFromName(code))
    if(url.pathname==='/socket'){
      const code=url.searchParams.get('room')
      if(!validCode(code)||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')
        return fail('无效的房间连接')
      return room(code).fetch(request)
    }
    if(request.method!=='POST'||request.headers.get('Content-Type')?.split(';')[0]!=='application/json')
      return fail('请使用游戏客户端',405)
    let data
    try{data=await requestBody(request)}catch{return fail('无效请求')}
    if(!methods.has(data?.op)) return fail('不支持的操作')
    if(data.op==='create'){
      for(let retry=0;retry<6;retry++){
        const code=randomCode()
        const reply=await room(code).act({op:'create',code})
        if(reply) return json(reply)
      }
      return fail('创建房间失败，请重试',503)
    }
    if(!validCode(data.code)) return missing()
    const result=await room(data.code).act(data)
    return result.error?fail(result.error,409):json(result)
  }
}

// Each six-digit code maps to one object. Only a private response may contain a seat key.
export class PoolRoom extends DurableObject {
  constructor(ctx,env){
    super(ctx,env)
    this.seen=[0,0]
    this.ctx.blockConcurrencyWhile(async()=>{
      this.game=await ctx.storage.get('game')
    })
  }
  async alarm(){
    if(this.game && this.game.expires>Date.now()){
      await this.ctx.storage.setAlarm(this.game.expires)
      return
    }
    await this.clear()
  }
  async clear(){
    this.game=undefined
    for(const socket of this.ctx.getWebSockets()){
      try{socket.send('{"closed":true}');socket.close(1000,'closed')}catch{}
    }
    await this.ctx.storage.deleteAll()
  }
  connected(seat){
    return this.ctx.getWebSockets(String(seat)).some(ws=>ws.readyState===1)
  }
  snapshot(seat,prior,now){
    const g=this.game
    const result={code:g.code,seat,rev:g.rev,paired:g.keys.length===2,
      online:this.connected(1-seat)||now-this.seen[1-seat]<65000}
    if(g.rev!==prior){
      result.state=g.state
      if(g.last&&g.until>now) result.play={...g.last,elapsed:Math.max(0,now-g.last.at)}
    }
    return result
  }
  push(peer,onlyPresence=false){
    if(!this.game)return
    const msg=JSON.stringify(this.snapshot(peer,onlyPresence?this.game.rev:null,Date.now()))
    for(const ws of this.ctx.getWebSockets(String(peer))){
      try{ws.send(msg)}catch{}
    }
  }
  async act(d){
    const now=Date.now()
    let g=this.game,seat=0,key
    if(g && now>=g.expires) return d.op==='create'?null:{error:'房间已关闭或不存在'}
    if(d.op==='create'){
      if(g)return null
      key=crypto.randomUUID()
      g={code:d.code,keys:[key],rev:1,start:0,state:pool.rack(),until:0,last:null}
      this.game=g
      this.seen=[now,0]
    }else{
      if(!g)return {error:'房间已关闭或不存在'}
      seat=g.keys.indexOf(d.key)
      if(d.op==='join'&&seat<0){
        if(g.keys.length===2)return {error:'该房间已有两位玩家'}
        key=crypto.randomUUID()
        g.keys.push(key)
        seat=1
        g.rev++
      }
      if(seat<0)return {error:'请重新加入房间'}
      this.seen[seat]=now
      if(d.op==='leave'){
        await this.clear()
        return {ok:true}
      }
      if(d.op==='poll')return this.snapshot(seat,d.rev,now)
      if(d.op==='shot'||d.op==='reset'){
        if(g.rev!==d.rev||g.keys.length!==2||g.until>now)
          return {error:'球局状态已更新，请稍后重试'}
        if(d.op==='reset'){
          if(seat!==0)return {error:'只有房主可以重新开局'}
          g.start=1-g.start
          g.state=pool.rack(g.start)
          g.last=null
        }else{
          if(g.state.turn!==seat)return {error:'请等待对方击球'}
          const {angle,power}=d
          const pos=g.state.hand&&d.pos?{x:d.pos.x,y:d.pos.y}:null
          let play
          try{play=pool.shoot(g.state,angle,power,pos,false)}
          catch{return {error:'请检查击球方向、力度或白球位置'}}
          g.last={state:g.state,angle,power,pos,at:now}
          g.state=play.state
          g.until=now+play.duration
        }
        g.rev++
      }
    }
    // Storage writes use Durable Object input/output gates. No awaits split a move.
    g.expires=now+lifetime
    this.ctx.storage.put('game',g)
    this.ctx.storage.setAlarm(g.expires)
    if(d.op!=='join'||key)this.push(1-seat)
    const result=this.snapshot(seat,d.op==='join'?null:d.rev,now)
    if(key)result.key=key
    return result
  }
  fetch(request){
    const g=this.game
    if(!g||g.expires<=Date.now())return missing()
    const [protocol,key]=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim())
    const seat=g.keys.indexOf(key)
    if(protocol!=='bearpool'||seat<0)return fail('无效的席位',403)
    const [client,server]=Object.values(new WebSocketPair())
    const tag=String(seat)
    for(const old of this.ctx.getWebSockets(tag))old.close(1000,'reconnected')
    this.ctx.acceptWebSocket(server,[tag])
    server.serializeAttachment({seat})
    this.seen[seat]=Date.now()
    server.send(JSON.stringify(this.snapshot(seat,null,Date.now())))
    this.push(1-seat,true)
    return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':'bearpool'}})
  }
  webSocketMessage(ws){ws.close(1008,'read only')}
  webSocketClose(ws){
    const {seat}=ws.deserializeAttachment()
    ws.close()
    this.seen[seat]=0
    this.push(1-seat,true)
  }
  webSocketError(ws){this.webSocketClose(ws)}
}
