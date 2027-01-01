import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import handler from '../api/newsletter.js';
import removedProxy from '../api/shopify.js';
const origFetch = globalThis.fetch;
process.env.SHOPIFY_NEWSLETTER_PRIVATE_TOKEN = 'test-fixture-not-a-credential';
process.env.VERCEL_URL = 'sese-preview.vercel.app';
let calls = 0, passed = 0, seen;
const base = { method: 'POST', headers: { origin: 'https://www.sese.be', 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.1' }, body: { email: 'qa@example.invalid' } };
const ok = { data: { customerCreate: { customer: { id: 'gid://shopify/Customer/123' }, customerUserErrors: [] } } };
function response(code, body) { return { ok: code >= 200 && code < 300, json: async () => body }; }
function fakeRes() { return { statusCode: 0, headers: {}, setHeader(k,v){this.headers[k]=v;}, status(v){this.statusCode=v;return this;}, json(v){this.data=v;return this;} }; }
async function run(label, expected, req=base, upstream=response(200, ok), call=true) {
  calls=0;
  globalThis.fetch=async (url, opts)=>{calls++; seen={url,opts}; if(upstream instanceof Error) throw upstream; return upstream;};
  const res=fakeRes(); await handler(req,res);
  assert.equal(res.statusCode,expected,label);
  assert.deepEqual(res.data,{ok:expected===200},label);
  assert.equal(calls,call?1:0,label);
  assert.equal(res.headers['Cache-Control'],'no-store');
  passed++;
}
await run('new valid customer',200);
assert.equal(seen.url,'https://ec1qg1-tw.myshopify.com/api/2026-10/graphql.json');
assert.equal(seen.opts.headers['Shopify-Storefront-Buyer-IP'],'192.0.2.1');
assert.equal(seen.opts.headers['Shopify-Storefront-Private-Token'],'test-fixture-not-a-credential');
assert.equal(JSON.parse(seen.opts.body).variables.input.acceptsMarketing,true);
assert.match(JSON.parse(seen.opts.body).variables.input.password,/^[\w-]{43}!A1$/);
await run('preview allowed',200,{...base,headers:{...base.headers,origin:'https://sese-preview.vercel.app'}});
await run('method not allowed',405,{...base,method:'GET'},undefined,false);
await run('unknown origin',403,{...base,headers:{...base.headers,origin:'https://example.invalid'}},undefined,false);
await run('missing origin',403,{...base,headers:{...base.headers,origin:undefined}},undefined,false);
await run('wrong type',415,{...base,headers:{...base.headers,'content-type':'text/plain'}},undefined,false);
await run('oversized',413,{...base,headers:{...base.headers,'content-length':'1025'}},undefined,false);
await run('malformed json',400,{...base,body:'{'},undefined,false);
await run('oversized string',413,{...base,body:'x'.repeat(1025)},undefined,false);
await run('invalid email',400,{...base,body:{email:'bad'}},undefined,false);
await run('unexpected operation',400,{...base,body:{email:'qa@example.invalid',query:'{ shop { name } }'}},undefined,false);
await run('missing buyer IP',400,{...base,headers:{...base.headers,'x-forwarded-for':undefined}},undefined,false);
delete process.env.SHOPIFY_NEWSLETTER_PRIVATE_TOKEN;
await run('missing config',503,base,undefined,false);
process.env.SHOPIFY_STOREFRONT_TOKEN = 'test-fixture-existing-not-a-credential';
await run('existing securely stored token',200);
assert.equal(seen.opts.headers['X-Shopify-Storefront-Access-Token'],'test-fixture-existing-not-a-credential');
assert.equal(seen.opts.headers['Shopify-Storefront-Private-Token'],undefined);
delete process.env.SHOPIFY_STOREFRONT_TOKEN;
process.env.SHOPIFY_NEWSLETTER_PRIVATE_TOKEN='test-fixture-not-a-credential';
await run('upstream HTTP error',502,base,response(403,ok));
await run('upstream GraphQL error',502,base,response(200,{errors:[{message:'test'}]}));
await run('duplicate email',502,base,response(200,{data:{customerCreate:{customer:null,customerUserErrors:[{code:'TAKEN'}]}}}));
await run('customer ID absent',502,base,response(200,{data:{customerCreate:{customer:{},customerUserErrors:[]}}}));
await run('unexpected response',502,base,response(200,{anything:true}));
await run('upstream malformed JSON',502,base,{ok:true,json:async()=>{throw new Error('test')}});
await run('upstream network error',502,base,new Error('test'));
const old=fakeRes(); removedProxy({},old);assert.equal(old.statusCode,410);passed++;
console.log('Backend checks passed:',passed);
globalThis.fetch=origFetch;

const src=readFileSync(new URL('../project/js/newsletter.js',import.meta.url),'utf8');
let uiPassed=0;
for(const lang of ['en','nl','fr']) for(const scenario of ['success','duplicate','http','malformed','network','unexpected']) {
  const button = {textContent:'Subscribe',disabled:false,style:{}};
  const input = {value:'qa@example.invalid',disabled:false,checkValidity:()=>true};
  const cls = new Set();
  const status = {hidden:true,textContent:'',style:{},setAttribute(){},classList:{contains:()=>true}};
  const form = {querySelector:s=>s==='button'?button:input,nextElementSibling:status,insertAdjacentElement(){}};
  const context = vm.createContext({location:{pathname:lang==='en'?'/':'/'+lang+'/'},document:{createElement:()=>status},AbortSignal,fetch:async(url,opts)=>{
    assert.equal(url,'/api/newsletter');assert.deepEqual(JSON.parse(opts.body),{email:'qa@example.invalid'});
    if(scenario==='network') throw new Error('network');
    if(scenario==='malformed') return {ok:true,json:async()=>{throw new Error('json')}};
    return {ok:!['duplicate','http'].includes(scenario),json:async()=>scenario==='success'?{ok:true}:scenario==='unexpected'?{something:true}:{ok:false}};
  }});
  vm.runInContext(src,context);await vm.runInContext('handleNewsletterSubmit',context)({preventDefault(){},currentTarget:form});
  if(scenario==='success'){assert.equal(input.value,'');assert.equal(button.disabled,true);assert.match(button.textContent,/✓/);}
  else {assert.equal(input.value,'qa@example.invalid');assert.equal(input.disabled,false);assert.equal(button.disabled,false);assert.doesNotMatch(button.textContent,/✓/);assert.match(status.textContent,/info@sese\.be/);}
  assert.equal(status.hidden,false);
  uiPassed++;
}
console.log('Frontend checks passed:',uiPassed);
