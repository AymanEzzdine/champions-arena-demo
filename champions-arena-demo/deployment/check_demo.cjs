const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'../htdocs');
const src=fs.readFileSync(path.join(root,'js/security.js'),'utf8');
const calls=[];
const window={location:{href:"https://demo.example/index.php",origin:"https://demo.example"},fetch:async(...args)=>{
 calls.push(args);return new Response('{"status":"success"}',{headers:{"Content-Type":"application/json"}});
}};
const document={addEventListener:()=>{}};
vm.runInNewContext(src,{window,document,Response,Request,URL,MutationObserver:class{}});
(async()=>{
 const blocked=await window.fetch('api/prices/update_prices.php',{method:'POST'});
 assert.equal(blocked.status,405); assert.equal(calls.length,0);
 const read=await window.fetch('api/prices/get_prices.php');
 assert.equal(read.status,200); assert.equal(calls.length,1);
 const archive=await window.fetch(new Request('https://demo.example/api/reports/tangible_report.php',{method:'GET'}));
 assert.equal(archive.status,200); assert.equal(calls.length,2);
 for(const p of ['setup_accounts.php','backup.php','api/backup','api/prices/update_prices.php','api/tangible/delete_sale.php','api/intangible/delete_usage.php','api/customers/add_customer.php','config/app.local.php']){
  assert.equal(fs.existsSync(path.join(root,p)),false,p+' must not be publicly shipped');
 }
 const settings=fs.readFileSync(path.join(root,'config/settings.example.php'),'utf8');
 assert.ok(settings.includes('REPLACE_WITH_HOSTING_ACCOUNT_PASSWORD'));
 const fixture=fs.readFileSync(path.join(__dirname,'demo_database.sql'),'utf8');
 assert.ok(fixture.includes('CREATE TABLE IF NOT EXISTS ca_demo_tangible_sales'));
 assert.ok(!/^USE\s/m.test(fixture)); assert.ok(!/INSERT INTO admins/i.test(fixture));
 console.log('PASS: demo GET/POST behavior, excluded unsafe endpoints, placeholder credentials, isolated fixture');
})().catch(err=>{console.error(err);process.exit(1)});
