const fs=require('node:fs');process.chdir(__dirname+'/web');
const read=f=>fs.readFileSync(f,'utf8');
let s=read('index.html').replace(/<link rel="manifest".*\n/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>');
s=s.replace(/<script src="(.*?)"><\/script>/g,(_,f)=>{
 let code=read(f);
 if(f==='cali.js')code=code.replace("'./cali.png'","'data:image/png;base64,"+fs.readFileSync('cali.png').toString('base64')+"'");
 if(f==='catala.js')code=code.replace("fetch('./lib/ca.zip')","fetch('data:application/zip;base64,"+fs.readFileSync('lib/ca.zip').toString('base64')+"')");
 if(f==='core.js'){
 const make=f=>"URL.createObjectURL(new Blob([Uint8Array.from(atob('"+fs.readFileSync(f).toString('base64')+"'),x=>x.charCodeAt(0))],{type:'text/javascript'}))";
 code=code.replace("'./lib/pdf.min.mjs'",make('lib/pdf.min.mjs')).replace("'./lib/pdf.worker.min.mjs'",make('lib/pdf.worker.min.mjs'))
 }
 return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>'
});
fs.writeFileSync('../IntegraTest.html',s)
