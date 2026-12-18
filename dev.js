// Local dev server: node dev.js  (mimics Vercel's function runtime; uses in-memory DB)
const http=require('http'),fs=require('fs'),path=require('path'),h=require('./api/index.js');
const T={'.html':'text/html','.jpg':'image/jpeg'};
module.exports=http.createServer((q,s)=>{
  const u=new URL(q.url,'http://x');
  if(u.pathname==='/api'){let d='';q.on('data',c=>d+=c).on('end',()=>{
    q.query=Object.fromEntries(u.searchParams);try{q.body=d?JSON.parse(d):{}}catch(e){q.body={}}
    s.status=c=>(s.statusCode=c,s);s.json=o=>{s.setHeader('Content-Type','application/json');s.end(JSON.stringify(o))};h(q,s)});return}
  const f=(u.pathname==='/'||u.pathname==='/admin')?'index.html':u.pathname.slice(1);
  fs.readFile(path.join(__dirname,'public',f),(e,b)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('Content-Type',T[path.extname(f)]||'text/plain');s.end(b)})});
if(require.main===module)module.exports.listen(process.env.PORT||3000,()=>console.log('http://localhost:3000'));
