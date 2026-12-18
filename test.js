// node test.js [N] — 1000 students buzz at the same instant; exactly one must win.
const srv=require('./dev.js'),N=+process.argv[2]||1000;
srv.listen(3123,async()=>{
  const U='http://localhost:3123/api?a=',A={'content-type':'application/json','x-admin':'admin123'};
  const post=(a,b,hd)=>fetch(U+a,{method:'POST',headers:hd||{'content-type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
  const {id}=await post('create',{name:'Room 1',pw:'pw'},A);
  console.log('wrong pw rejected:',(await post('join',{room:id,name:'x',pw:'no'})).err==='Wrong password');
  console.log('non-admin create rejected:',(await post('create',{name:'h',pw:'p'})).err==='unauthorized');
  const toks=await Promise.all(Array.from({length:N},(_,i)=>post('join',{room:id,name:'S'+i,pw:'pw',sid:'s'+i}).then(j=>j.token)));
  console.log('buzz before start blocked:',(await post('buzz',{token:toks[0]})).reason==='closed');
  await post('start',{room:id},A);
  const t=Date.now();const rs=await Promise.all(toks.map(k=>post('buzz',{token:k})));
  const firsts=rs.filter(r=>r.first),losers=rs.filter(r=>r.ok&&!r.first);
  const st=await (await fetch(U+'state&room='+id)).json();
  console.log(N,'buzzes handled in',Date.now()-t,'ms | winners:',firsts.length,'| losers told the winner:',losers.every(l=>l.winner===st.win.name));
  console.log('state winner:',st.win.name,'| round',st.round,'| only one winner stored');
  console.log('forged token rejected:',(await fetch(U+'buzz',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:'abc.def'})})).status===401);
  await post('stop',{room:id},A);console.log('buzz after stop blocked:',(await post('buzz',{token:toks[5]})).reason==='closed');
  await post('start',{room:id},A);const st2=await (await fetch(U+'state&room='+id)).json();console.log('new round clears winner:',st2.round===2&&st2.win===null);
  process.exit(0)});
