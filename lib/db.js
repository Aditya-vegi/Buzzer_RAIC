// Production: Upstash Redis (add it from Vercel Marketplace). Local/test: in-memory fallback.
const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
let redis;
if(url&&token){const {Redis}=require('@upstash/redis');redis=new Redis({url,token})}
else if(process.env.VERCEL){redis={get:async()=>{throw new Error('Database not connected')},set:async()=>{throw new Error('Database not connected')},mget:async()=>{throw new Error('Database not connected')}}}
else{const m=new Map();redis={
  async get(k){return m.has(k)?m.get(k):null},
  async mget(...ks){return ks.map(k=>m.has(k)?m.get(k):null)},
  async set(k,v,o){if(o&&o.nx&&m.has(k))return null;m.set(k,v);return 'OK'}}}
module.exports={redis};
