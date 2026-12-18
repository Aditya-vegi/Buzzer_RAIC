const crypto=require('crypto');const {redis}=require('../lib/db');
const ADMIN=process.env.ADMIN_PASSWORD||(process.env.VERCEL?'':'admin123');
const SECRET=process.env.TOKEN_SECRET||ADMIN||'dev';
const hp=s=>crypto.createHash('sha256').update('raic:'+s).digest('hex');
const sign=p=>crypto.createHmac('sha256',SECRET).update(p).digest('base64url');
const norm=v=>typeof v==='string'&&/^[\[{]/.test(v)?JSON.parse(v):v;
const parse=v=>{const [s,r,t]=String(v||'idle|0|0').split('|');return{state:s,round:+r||0,t0:+t||0}};
const getRooms=async()=>norm(await redis.get('rooms'))||[];
const clean=(s,n)=>String(s||'').replace(/[<>]/g,'').trim().slice(0,n);
const eq=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  try{
    const a=req.query.a,b=req.body&&typeof req.body==='object'?req.body:{},adm=ADMIN&&req.headers['x-admin']===ADMIN;
    if(a==='rooms'){
      const rs=await getRooms(),st=rs.length?await redis.mget(...rs.map(r=>'st:'+r.id)):[];
      if(!req.query.nc)res.setHeader('Cache-Control','public, s-maxage=2');
      return res.json({rooms:rs.map((r,i)=>({id:r.id,name:r.name,...parse(st[i])}))})}
    if(a==='state'){
      const room=clean(req.query.room,20),s=parse(await redis.get('st:'+room));
      const win=s.round?norm(await redis.get(`win:${room}:${s.round}`)):null;
      if(!req.query.nc)res.setHeader('Cache-Control','public, s-maxage=1');
      return res.json({state:s.state,round:s.round,win:win?{name:win.name,ms:win.ms,i:win.i}:null})}
    if(a==='join'){
      const r=(await getRooms()).find(x=>x.id===b.room),name=clean(b.name,24);
      if(!r)return res.json({err:'Room not found'});if(!name)return res.json({err:'Enter your name'});
      if(hp(String(b.pw||''))!==r.pw)return res.json({err:'Wrong password'});
      const i=clean(b.sid,40)||crypto.randomUUID(),p=Buffer.from(JSON.stringify({r:r.id,n:name,i})).toString('base64url');
      return res.json({token:p+'.'+sign(p),sid:i})}
    if(a==='buzz'){
      const [p,sg]=String(b.token||'').split('.');if(!p||!sg||!eq(sg,sign(p)))return res.status(401).json({err:'bad token'});
      const t=JSON.parse(Buffer.from(p,'base64url')),s=parse(await redis.get('st:'+t.r));
      if(s.state!=='open')return res.json({ok:false,reason:'closed'});
      const at=Date.now(),key=`win:${t.r}:${s.round}`;
      const ok=await redis.set(key,JSON.stringify({name:t.n,i:t.i,ms:at-s.t0,at}),{nx:true,ex:86400});
      if(ok)return res.json({ok:true,first:true});
      const w=norm(await redis.get(key));return res.json({ok:true,first:false,winner:w&&w.name})}
    if(!adm)return res.status(401).json({err:'unauthorized'});
    if(a==='auth')return res.json({ok:true});
    const rs=await getRooms();
    if(a==='create'){const name=clean(b.name,30),pw=String(b.pw||'');if(!name||!pw)return res.json({err:'missing'});
      const id=crypto.randomBytes(4).toString('hex');rs.push({id,name,pw:hp(pw)});await redis.set('rooms',JSON.stringify(rs));return res.json({ok:true,id})}
    if(a==='del'){await redis.set('rooms',JSON.stringify(rs.filter(r=>r.id!==b.room)));return res.json({ok:true})}
    if(a==='start'){const s=parse(await redis.get('st:'+b.room));await redis.set('st:'+b.room,`open|${s.round+1}|${Date.now()}`);return res.json({ok:true})}
    if(a==='stop'){const s=parse(await redis.get('st:'+b.room));await redis.set('st:'+b.room,`closed|${s.round}|${s.t0}`);return res.json({ok:true})}
    res.status(400).json({err:'unknown'});
  }catch(e){res.status(500).json({err:'Server error'})}
};
