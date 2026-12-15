const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const n of process.argv.slice(2)){await p.goto('file://'+process.cwd()+'/'+n+'.html');await p.pdf({path:n+'.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});}
await b.close();})();
