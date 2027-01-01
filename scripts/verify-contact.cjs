// Offline route integration check. Use a disposable SQLite file and intercept Resend.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const ts = require('typescript');
const { DatabaseSync } = require('node:sqlite');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-check-'));
process.env.CONTACT_DB_PATH=path.join(root,'test.sqlite');
delete process.env.VERCEL;
delete process.env.RESEND_API_KEY;
process.env.CONTACT_FROM='Portfolio <test@example.org>';
const cache=new Map();
function load(f){
  if(f.startsWith('node:'))return require(f);
  if(cache.has(f))return cache.get(f);
  const code=ts.transpileModule(fs.readFileSync(f+'.ts','utf8'),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText;
  const exports={};
  cache.set(f,exports);
  const localRequire=name=>load(name.startsWith('.')?path.join(path.dirname(f),name):name.replace('@/','src/'));
  new Function('exports','require',code)(exports,localRequire);
  return exports;
}
const {POST}=load('src/app/api/contact/route');
const entry={id:crypto.randomUUID(),name:'Sample <visitor>',email:'sender@example.org',inquiry:'Cloud & DevOps',message:'Check this message.\n<script>abc</script>'};
const post=(changes={})=>POST(new Request('http://localhost/api/contact',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...entry,...changes})
}));
let calls=0;
global.fetch=async(url,init)=>{
  assert.equal(url,'https://api.resend.com/emails');
  const body=JSON.parse(init.body);
  assert.equal(body.reply_to,entry.email);
  assert.ok(body.subject.includes(entry.email));
  assert.ok(body.subject.includes(entry.inquiry));
  assert.ok(body.html.includes('Cloud &amp; DevOps'));
  assert.ok(body.subject.includes('AA-'+entry.id.slice(0,8).toUpperCase()));
  assert.deepEqual(body.to,['anandaryan406@gmail.com']);
  assert(!body.html.includes('<script>'));
  assert(body.html.includes('Sample &lt;visitor&gt;'));
  assert.equal(init.headers['Idempotency-Key'],'portfolio/'+entry.id);
  return ++calls===1 ? Response.json({},{status:403}):Response.json({id:'mock-accepted'});
};
(async()=>{
  assert.equal((await post({email:'bad'})).status,400);
  assert.equal((await (await post()).json()).mode,'saved');
  process.env.RESEND_API_KEY='mock';
  assert.equal((await post()).status,502);
  assert.equal((await post({name:'New payload'})).status,409);
  assert.equal((await post()).status,200);
  assert.equal((await post()).status,200);
  assert.equal(calls,2);
  const db=new DatabaseSync(process.env.CONTACT_DB_PATH);
  const rows=db.prepare('select * from inquiries').all();
  db.close();
  assert.equal(rows.length,1);
  assert.equal(rows[0].status,'accepted');
  assert.equal(rows[0].attempts,3);
  assert.equal(rows[0].message,entry.message);
  assert.equal(rows[0].inquiry,entry.inquiry);
  console.log('Contact validation, SQLite, escaping, failed sends, retries and duplicate checks passed.');
})().finally(()=>{fs.unlinkSync(process.env.CONTACT_DB_PATH);fs.rmdirSync(root);});
