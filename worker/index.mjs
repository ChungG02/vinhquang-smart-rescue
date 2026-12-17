import {Hono} from 'hono';
import {handleApi} from './api.mjs';
const app=new Hono();
app.all('/api/*',c=>handleApi(c.req.raw,c.env));
app.all('*',async c=>{const res=await c.env.ASSETS.fetch(c.req.raw);const headers=new Headers(res.headers);headers.set('X-Content-Type-Options','nosniff');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','strict-origin-when-cross-origin');headers.set('X-Robots-Tag','noindex,nofollow');headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");return new Response(res.body,{status:res.status,headers});});
export default app;
