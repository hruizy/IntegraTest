'use strict';
// QR 5-L, un sol bloc, mode byte, màscara 0. No s’hi incorporen codis personals.
function linkMatrix(url){
 const input=new TextEncoder().encode(url),n=37,bits=[];
 check(input.length<=106,'L’enllaç supera els 106 bytes admesos pel QR. Copia l’enllaç.');
 function append(v,size){while(size--)bits.push((v>>size)&1)}
 append(4,4);append(input.length,8);for(const v of input)append(v,8);append(0,4);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,v)=>a*2+v,0));
 for(let i=0;data.length<108;i++)data.push(i%2?17:236);
 function times(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a=(a<<1)^((a&128)?285:0)}return r}
 let g=[1],a=1;
 for(let i=0;i<26;i++){
  const t=[...g,0];g.forEach((v,j)=>t[j+1]^=times(v,a));g=t;a=times(a,2)
 }
 const ecc=Array(26).fill(0);
 for(const v of data){const k=ecc.shift()^v;ecc.push(0);for(let j=0;j<26;j++)ecc[j]^=times(g[j+1],k)}
 bits.length=0;for(const b of [...data,...ecc])append(b,8);
 const m=Array.from({length:n},()=>Array(n).fill(null));
 function square(x,y,r,white){
  for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
   if(x+u>=0&&x+u<n&&y+v>=0&&y+v<n)m[y+v][x+u]=+(!white.includes(Math.max(Math.abs(u),Math.abs(v))))
  }
 }
 for(const [x,y] of [[3,3],[3,33],[33,3]])square(x,y,4,[2,4]);
 square(30,30,2,[1]);
 for(let i=8;i<29;i++)m[i][6]=m[6][i]=1-i%2;
 const fmt=0x77c4;
 for(let i=0;i<15;i++){
  const bit=(fmt>>i)&1;
  m[i<6?i:i<8?i+1:n-15+i][8]=bit;
  m[8][i<8?n-1-i:i===8?7:14-i]=bit
 }
 m[n-8][8]=1;
 let pos=0,up=true;
 for(let x=n-1;x>0;x-=2){
  if(x===6)x--;
  for(let k=0;k<n;k++){
   const y=up?n-1-k:k;
   for(const z of [x,x-1])if(m[y][z]===null)m[y][z]=(bits[pos++]||0)^Number((y+z)%2===0)
  }
  up=!up
 }
 return m
}
act.classLink=()=>{
 const link=new URL('./',location.href);
 if(link.protocol!=='https:'||['localhost','127.0.0.1','[::1]'].includes(link.hostname)){
  show(head('Accés privat','Cal un enllaç HTTPS de classe','Aquest servidor és local. L’adreça de prova no serviria als companys. El QR s’activarà quan obris el grup al servidor HTTPS.'));return
 }
 let svg='';
 if(new TextEncoder().encode(link.href).length<=106){
  const paths=linkMatrix(link.href).flatMap((r,y)=>r.map((v,x)=>v?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'')).join('');
  svg='<svg class="localQR" viewBox="0 0 45 45" shape-rendering="crispEdges" aria-label="QR de l’enllaç de classe"><rect width="45" height="45" fill="white"/><path d="'+paths+'"/></svg>'
 }
 show(head('Grup classe','Obre IntegraTest','Envia el codi personal per separat. El QR només conté l’enllaç de l’aplicació.')+(svg||note('Enllaç massa llarg per al QR. Copia’l manualment.'))+field('newCode','Enllaç HTTPS',link.href,'text','readonly')+row(btn('copyInvite','Copia l’enllaç'),btn('installGuide','Com s’instal·la?')))
};
