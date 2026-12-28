import * as T from "three";

/**
 * The island on the home page: a block world built from code (no image or model files), drawn with three.js.
 * The land and buildings are one voxel grid turned into a mesh; the people, boats, rockets and animals are
 * small groups of boxes moved every frame by the functions in `ticks`.
 * mountIsland builds it inside `host`, keeps the `labels` pinned to their places, and returns a clean-up function.
 * Visitors who prefer reduced motion get one still frame. Throws if the browser has no WebGL.
 */
export function mountIsland(host, labels) {
const N=280,O=140,Y=62,OY=16,vox=new Uint8Array(N*N*Y),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pal=[0],pi={},col=h=>pi[h]??(pi[h]=pal.push(new T.Color(h))-1);
const id=(x,y,z)=>x+O+N*(z+O+N*(y+OY)),inb=(x,y,z)=>x>=-O&&x<O&&z>=-O&&z<O&&y>=-OY&&y<Y-OY,get=(x,y,z)=>inb(x,y,z)?vox[id(x,y,z)]:0;
/* everything is drawn in local coordinates of a district, which can be turned in quarter turns */
let ox=0,oz=0,rt=0;const w2=(x,z)=>rt===1?[ox+z,oz-x-1]:rt===3?[ox-z-1,oz+x]:[ox+x,oz+z];
const set=(x,y,z,c)=>{const[a,b]=w2(x,z);if(inb(a,y,b))vox[id(a,y,b)]=c?col(c):0};
const fill=(x,y,z,w,h,d,c)=>{for(let k=z;k<z+d;k++)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const v=typeof c==='function'?c(i,j,k):c;if(v!==null)set(i,j,k,v)}};
const H=(a,b=0,c=0)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)},pick=(a,...k)=>a[Math.floor(H(...k)*a.length)];
const G=['#6cc24a','#74cb50','#64b944'],SAND=['#f0d9a0','#e9cf92'],ROCK=['#8a90a0','#7f8595','#959bab'],ROAD='#4b515c',WALK='#d3cec3';
/* ---- terrain ---- */
/* the PCT range: a ridge line running through several peaks, with spurs; psm is its smooth height, pct the craggy one */
const PX=74,PZ=-36,RG=[[39,-69,13],[48,-63,17],[57,-55,28],[65,-45,20],[PX,PZ,34],[83,-30,21],[91,-24,26],[97,-17,13]],SEG=[...RG.slice(1).map((p,i)=>[RG[i],p]),[RG[4],[68,-22,9]],[RG[4],[84,-20,8]],[RG[6],[88,-11,6]],[RG[2],[60,-43,8]],[RG[4],[83,-48,12]]];
const psm=(x,z)=>{if(z>-4||x<10)return-999;let b=-999;for(const[p,q]of SEG){const dx=q[0]-p[0],dz=q[1]-p[1],k=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz))),v=p[2]+(q[2]-p[2])*k-Math.hypot(x-p[0]-dx*k,z-p[1]-dz*k)*1.62;if(v>b)b=v}return Math.min(b,Math.max(x-55,-50-z)*2.2,(-4-z)*2.2)};
const pct=(x,z)=>{const v=psm(x,z);if(v<=0)return 0;const n=(Math.sin(x*.55+z*.25)*1.5+Math.sin(z*.75-x*.35)*1.2+(H(x>>1,z>>1,77)-.5)*2.4)*Math.min(1,v/8);return Math.max(0,Math.min(35,Math.floor(v+n)))};
const pfind=(a,h)=>{let m=.5;while(m<30&&psm(PX+Math.cos(a)*m,PZ+Math.sin(a)*m)>h)m+=.2;return[PX+Math.cos(a)*m,PZ+Math.sin(a)*m,h]};
const PATH=(()=>{const L=[];for(let i=0;i<=900;i++){const u=i/900,q=u*6,k=Math.min(5,Math.floor(q)),f=q-k,tr=k%2?1-f:f;L.push(pfind(1.22+(.5-tr)*(1.75-u*.35),.6+u*29))}let l=0;const D=L.map((p,i)=>l+=i?Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]):0);return{L,D,l}})();
const ppos=u=>{const w=u*PATH.l;let a=0,b=900;while(b-a>1){const m=(a+b)>>1;PATH.D[m]<=w?a=m:b=m}const p=PATH.L[a],q=PATH.L[b],k=Math.min(1,(w-PATH.D[a])/Math.max(1e-6,PATH.D[b]-PATH.D[a]));return[0,1,2].map(i=>p[i]+(q[i]-p[i])*k)};
const isl=(x,z)=>{const a=Math.atan2(z,x);return Math.hypot(x,z)-(64+Math.sin(a*3+1)*2.5+Math.sin(a*5)*1.8)},RX=-79,RZ=49,lobe=(x,z)=>{const a=Math.atan2(z-RZ,x-RX);return Math.hypot(x-RX,z-RZ)-(20.5+Math.sin(a*3+2)*1.1+Math.sin(a*5)*.7)},edge=(x,z)=>{return Math.min(isl(x,z),lobe(x,z),-psm(x,z)/1.62-4,Math.hypot(x-MX,z-MZ)-30,Math.hypot((x-70)*.88,z-8)-14.5,Math.hypot(x+63,z+4)-11.5)},MX=-43,MZ=-40;
const top=(x,z)=>{const d=edge(x,z);if(d>0)return Math.max(-13,Math.floor(-d*.62)+(d>20?Math.floor(Math.sin(x*.23)*1.4+Math.cos(z*.19)*1.4):0));const pm=pct(x,z);if(pm>0)return pm;const m=Math.hypot(x-MX,z-MZ),b=Math.sin(x*.5)*1.1+Math.cos(z*.45)*1.1;return m<26?Math.max(0,Math.min(30,Math.floor((26-m)*1.24+b*Math.min(1,m/6)))):0};
for(let x=-O;x<O;x++)for(let z=-O;z<O;z++){const h=top(x,z),d=edge(x,z);for(let y=Math.max(-OY,h-6);y<=h;y++)set(x,y,z,d>-3||lobe(x,z)<2?pick(SAND,x,y,z):h>0&&pct(x,z)===h?(h>21+H(x>>1,z>>1,4)*3?pick(['#ffffff','#f3f8fc'],x,y,z):y===h&&(h<5||H(x>>1,z>>1,9)>.35+h*.035)?pick(['#5fa648','#6db551','#7a9a52'],x,y,z):pick(['#a9a49a','#9b968d','#b8b2a6','#8f8b86'],x,y>>1,z)):h>1+H(x>>1,z>>1,4)*3?(h<20&&y<h&&H(x>>1,y,z>>1)>.8?pick(ROCK,x,y,z):pick(['#ffffff','#f6fafd','#eef5fb'],x,y,z)):h>2&&H(x,z,6)>.7?'#ffffff':y===h?pick(G,x,z):'#a8703f');
 if(d>14&&H(x,z,5)>.955){const c=pick(['#ff6f61','#ff9fb2','#7ee0a1','#b18cff'],x,z),q=1+Math.floor(H(z,x)*4);for(let k=0;k<q;k++)set(x+(k>2?1:0),h+1+k,z,c)}}
const flat=(x,z,w,d,c)=>fill(x,0,z,w,1,d,c);
flat(-3,-33,6,91,ROAD);flat(-36,-3,74,6,ROAD);for(let z=-32;z<56;z+=4)if(Math.abs(z)>4)flat(0,z,1,2,'#ffd23f');for(let x=-34;x<36;x+=4)if(Math.abs(x)>4)flat(x,0,2,1,'#ffd23f');
for(const s of[-5,3]){flat(s,-24,2,21,WALK);flat(s,3,2,37,WALK)}for(const s of[-5,3]){flat(-36,s,33,2,WALK);flat(3,s,35,2,WALK)}for(let k=-3;k<3;k+=2){flat(k,-5,1,2,'#fff');flat(k,3,1,2,'#fff');flat(-5,k,2,1,'#fff');flat(3,k,2,1,'#fff')}
flat(5,-27,18,3,WALK);flat(26,5,3,30,WALK);flat(-19,-28,16,3,'#c49a62');
const tree=(x,z,h,cs,r=2,y=0)=>{fill(x,y+1,z,1,h,1,'#7a4e2d');for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)if(Math.hypot(i,j*1.1,k)<r+.35&&H(x+i,j,z+k)>.08)set(x+i,y+h+1+j,z+k,pick(cs,x+i,j,z+k))};
const palm=(x,z,h)=>{for(let y=1;y<=h;y++)set(x,y,z,y%2?'#b08a57':'#9c7848');for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){for(let r=1;r<4;r++)set(x+a*r,h+1-(r>2?1:0),z+b*r,'#3fae49');set(x+a,h+1,z+b,'#56c45c')}set(x,h+1,z,'#56c45c')};
const lamp=(x,z)=>{fill(x,1,z,1,5,1,'#2c3444');set(x,6,z,'#ffe9a0')},AU=['#ff8a2b','#ffb02e','#e8552d','#ffc94a'],dark=(c,k=.82)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
const CC=['#ff5a4e','#2f7dff','#ffc928','#19b38a','#ff8a3d','#ffffff'],crate=(x,y,z,c,w=6)=>{const e=dark(c);fill(x,y,z,w,3,3,i=>(i-x)%2?c:e)};
const DI=[],dist=(x,z,r=0)=>{ox=x;oz=z;rt=r;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r===1?Math.PI/2:r===3?-Math.PI/2:0;DI.push(g);return g};
/* ---- city ---- */
const city=dist(0,0);
const tower=(x,z,w,h,d,c,win='#bfe6ff')=>{fill(x,1,z,w,h,d,c);const a=(i,y,k)=>set(i,y,k,H(i,y>>1,k)>.3?win:'#ffe08a');for(let y=4;y<h-1;y+=3)for(let q=0;q<2;q++){for(let i=x+1;i<x+w-1;i+=2){a(i,y+q,z);a(i,y+q,z+d-1)}for(let k=z+1;k<z+d-1;k+=2){a(x,y+q,k);a(x+w-1,y+q,k)}}fill(x+1,h+1,z+1,w-2,1,d-2,dark(c,.7))};
for(const[x,z]of[[5,-22],[5,5],[-24,5]])flat(x,z,19,18,'#cfcabf');
/* New York: a limestone tower with setbacks, a faceted glass tower, a silver-crowned one, and brick blocks with water tanks */
const LIME=(x,y,z)=>(x+z)&1?'#eadfc9':y%4===3?'#cdbfa5':y%2?'#71869b':'#93a7b8',tier=(x,z,w,y,h,f)=>fill(x,y,z,w,h,w,f);
tier(5,-21,10,1,6,LIME);tier(6,-20,8,7,7,LIME);tier(7,-19,6,14,16,LIME);tier(8,-18,4,30,4,LIME);tier(8,-18,4,34,1,'#f4ead6');tier(9,-17,2,35,3,(x,y)=>y===36?'#ffe08a':'#dfe6ee');fill(9,38,-17,1,6,1,'#c7d0db');fill(9,1,-11,2,3,1,'#3a2618');
for(let y=1;y<33;y++){const f=Math.max(0,(y-4)/28);for(let x=16;x<24;x++)for(let z=-14;z<-6;z++){const a=Math.abs(x-19.5),b=Math.abs(z+9.5),e=a+b;if(e<=7.2-f*3.2)set(x,y,z,y<4?'#cfe0ea':e>6.2-f*3.2?'#d8f2ff':y%5===0?'#6db4dc':(x-z)%2?'#86ccee':'#7ac3e8')}}
tier(18,-11,4,33,1,'#e8f6ff');fill(19,34,-10,1,9,1,'#e8eef5');
const BRK=(c,w)=>(x,y,z)=>{const k=(x+z)&1;return k&&y%3!==1&&y>2?(H(x,y>>1,z)>.35?w:'#ffe08a'):c},tank=(x,y,z)=>{for(const[a,b]of[[0,0],[2,0],[0,2],[2,2]])fill(x+a,y,z+b,1,1,1,'#3a3f4c');fill(x,y+1,z,3,2,3,'#a8693c');fill(x,y+3,z,3,1,3,'#6d4527');set(x+1,y+4,z+1,'#6d4527')};
const block=(x,z,w,h,d,c,win,cap)=>{fill(x,1,z,w,h,d,BRK(c,win));fill(x,h,z,w,1,d,cap);fill(x+1,h+1,z+1,w-2,0,d-2,cap)};
block(16,-21,7,10,6,'#a94f3b','#dbe7f0','#e8d9bd');tank(18,11,-20);block(6,-10,8,8,5,'#8a4a3a','#dbe7f0','#cbb692');fill(6,4,-5,8,1,1,i=>i%2?'#1f7a4d':'#ffffff');
/* the silver crown */
fill(15,1,14,9,3,8,(x,y,z)=>(x+z)&1?'#d9dde3':'#4b5668');fill(16,4,15,7,8,7,(x,y,z)=>(x+z)&1?'#eceae6':y%3?'#5c6b80':'#cfd3d8');fill(17,12,16,5,9,5,(x,y,z)=>(x+z)&1?'#f4f2ee':y%3?'#5c6b80':'#d9dde3');for(const x of[16,22])for(const z of[15,21])set(x,12,z,'#dfe8f2');
const CR=(x,y,z)=>(x+z+y)%3===0?'#fff0a8':'#c3d0de';fill(17,21,16,5,2,5,CR);fill(18,23,17,3,3,3,CR);fill(18,26,17,3,1,3,'#dfe8f2');fill(19,27,18,1,8,1,'#eaf1f8');
/* billboards block, brownstones, prewar flats */
fill(6,1,6,8,14,6,(x,y,z)=>(x+z)&1?'#59657a':'#78869c');fill(6,15,6,8,1,6,'#3b4556');block(16,5,7,9,7,'#b5563f','#dbe7f0','#e8d9bd');tank(18,10,7);
block(-14,6,8,12,7,'#e0cfae','#8fa6b8','#f4ead6');fill(-13,13,7,6,4,5,BRK('#e0cfae','#8fa6b8'));fill(-13,17,7,6,1,5,'#f4ead6');tank(-12,18,8);
block(-23,6,7,10,7,'#a94f3b','#dbe7f0','#cbb692');tank(-22,11,7);
['#7d4a36','#965a40','#6e4032','#8a5140'].forEach((c,i)=>{const x=-23+i*4;fill(x,1,17,4,6+(i%2),5,(a,y,z)=>(a-x)%2&&y%3!==1&&y>1?'#f0e2b6':c);fill(x,7+(i%2),17,4,1,5,dark(c,.75));fill(x+2,1,22,1,2,1,'#c9b896');set(x+2,1,23,'#c9b896')});
for(const y of[4,7,10])fill(-23,y,13,7,1,1,'#2b2f3a');for(const y of[4,7])fill(16,y,12,7,1,1,'#2b2f3a');
/* a little cafe you can climb */
fill(6,1,15,6,4,6,'#f1e3c8');fill(5,5,14,8,1,8,'#ff5a4e');fill(7,2,20,2,2,1,'#4cc3ff');fill(10,1,20,1,3,1,'#6d4527');fill(6,1,22,2,1,2,'#8b5a34');fill(8,1,22,2,2,2,'#a86c40');fill(10,1,22,2,3,2,'#8b5a34');
/* park */
flat(-24,-22,19,17,(x,y,z)=>Math.abs(x+14.5)<1.5||Math.abs(z+13.5)<1.5?'#e7cf9f':pick(G,x,z));fill(-17,1,-16,6,1,6,'#d3cec3');fill(-16,1,-15,4,1,4,'#4cc3ff');fill(-14,1,-13,1,3,1,'#fff');[[-22,-20],[-20,-8],[-8,-20],[-8,-8],[-22,-14]].forEach(([x,z],i)=>tree(x,z,4,G,2));fill(-19,1,-10,3,1,1,'#b8743c');fill(-11,1,-19,3,1,1,'#b8743c');
[[-4,-20],[3,-14],[-4,12],[3,20],[-4,28],[3,34],[12,-4],[24,3],[-12,3],[-26,-4],[34,-4]].forEach(p=>lamp(...p));
/* ---- port ---- */
const port=dist(0,0);
flat(-31,39,56,20,(x,y,z)=>pick(['#bfc3ca','#b6bac2'],x>>1,z>>1));flat(-3,39,6,20,ROAD);fill(-31,-9,58,56,9,1,'#8f95a1');
fill(-3,0,59,6,1,13,(x,y,z)=>z%2?'#b07a45':'#a06c3a');for(const x of[-3,2])for(const z of[62,66,70])fill(x,-9,z,1,11,1,'#7a4e2d');
[[8,1,45],[8,4,45],[14,1,45],[14,4,45],[14,7,45],[8,1,49],[14,1,49],[14,4,49],[8,1,54],[16,1,54]].forEach((b,i)=>crate(...b,CC[(i*5+(i>>2))%6]));fill(20,1,49,2,4,3,'#8b5a34');fill(22,1,49,2,2,3,'#a86c40');fill(16,7,48,3,2,3,'#8b5a34');fill(12,4,49,2,2,3,'#a86c40');fill(20,1,45,2,1,3,'#a86c40');
for(const x of[-30,-21])for(const z of[45,53])fill(x,1,z,1,17,1,'#ff7a2e');for(const z of[45,53])fill(-30,17,z,10,1,1,'#ff7a2e');for(const x of[-27,-24])fill(x,18,43,1,1,38,'#ff7a2e');fill(-27,19,49,4,5,2,'#ff7a2e');for(let i=0;i<6;i++)fill(-26,23-i,51+i*4,2,1,4,'#ffb07a');
/* ---- stanford ---- */
const stan=dist(-44,6,1);
flat(-17,-14,34,24,'#e7cf9f');flat(-9,-6,19,14,(x,y,z)=>Math.abs(z-1)<1||Math.abs(x-.5)<1.6?'#e9dcc2':pick(G,x,z));
/* Stanford GSB: cream walls, terracotta-edged roofs carrying solar panels, a round hall in the courtyard */
const gsb=(x,z,w,d,h)=>{const x2=x+w-1,z2=z+d-1;fill(x,1,z,w,h,d,(i,y,k)=>{const side=i===x||i===x2?k-z:i-x,n=i===x||i===x2?d:w,e=side===0||side===n-1;return y<3?(e||side%3===0?'#cdb48a':'#54708a'):y===5?'#d9c49c':!e&&side%3&&y!==h?'#4f7391':'#f1e2c4'});
 fill(x-1,h+1,z-1,w+2,1,d+2,(i,y,k)=>(i+k)%2?'#cf6a48':'#c25d3d');fill(x,h+2,z,w,1,d,(i,y,k)=>i===x||i===x2||k===z||k===z2?'#d97a56':'#f3f4f5');if(w>4&&d>4)fill(x+1,h+3,z+1,w-2,1,d-2,(i,y,k)=>((w>d?i-x:k-z)%4===0)?'#eef1f4':((w>d?k-z:i-x)%2?'#24406e':'#2f5590'))};
gsb(-16,-13,13,6,7);gsb(3,-13,13,6,7);fill(-3,4,-12,6,1,4,'#e2cfa9');gsb(-16,-5,6,13,6);gsb(11,-5,6,13,6);
for(let i=-5;i<6;i++)for(let k=-5;k<6;k++){const d=Math.hypot(i,k);if(d<4.6){fill(i,1,k+1,1,5,1,(x,y)=>d>3.6?(y>1&&y<4&&(i+k)&1?'#4f7391':'#e9d6b0'):'#e9d6b0');set(i,6,k+1,d>3.7?'#d3c09a':i%2?'#24406e':'#7fa3cf')}}
[[-8,8,8],[8,8,8],[-14,9,7],[14,9,7],[-4,9,7],[4,9,7]].forEach(p=>palm(...p));for(const[x,z]of[[-8,-5],[8,-5]])tree(x,z,3,G,1);
/* ---- compute ---- */
const comp=dist(38,-8,0);
flat(-13,-10,38,15,'#c7d0db');fill(-11,1,-9,22,10,1,'#23304a');fill(-11,1,-8,1,10,10,'#e8eef5');fill(10,1,-8,1,10,10,'#e8eef5');fill(-12,11,-10,24,1,13,'#fff');fill(-12,12,-10,24,1,1,'#1b3cff');fill(-12,12,2,24,1,1,'#1b3cff');fill(-10,0,-8,20,1,10,'#9fd8ff');for(let i=0;i<5;i++)fill(-9+i*4,12,-6,2,2,2,'#aab6c6');for(let r=0;r<5;r++)fill(-9+r*4,1,-6,2,7,5,'#1a2338');
for(let y=1;y<17;y++){const r=5.4-Math.sin(y/16*2.6)*1.7;for(let i=-6;i<=6;i++)for(let k=-6;k<=6;k++){const d=Math.hypot(i,k);if(d<r+.5&&d>r-.7)set(18+i,y,-3+k,y>13&&y<16?'#ff5a4e':'#f2f4f7')}}
flat(3,5,12,9,'#c7d0db');flat(5,7,8,5,'#1e8f5f');flat(7,8,4,3,'#23304a');for(const x of[6,11])for(const z of[8,10])set(x,0,z,'#ffd23f');
/* ---- courts ---- */
const cour=dist(0,-42);
flat(-17,6,34,12,'#ded8cb');for(let s=0;s<5;s++)fill(-14+(s>3?1:0),1+s,-15,28-(s>3?2:0),1,24-s,s%2?'#f7f4ec':'#ece8de');
fill(-12,6,-14,24,11,16,'#efeae0');fill(-11,6,-13,22,10,14,0);fill(-3,6,1,6,8,1,0);fill(-3,5,-13,6,1,18,'#c0392f');for(let i=0;i<6;i++){const x=-12+i*4+(i>2?2:0);fill(x,6,3,2,10,2,'#fffdf7')}fill(-13,16,-15,26,2,21,'#fffdf7');for(let k=0;k<6;k++)fill(-12+k*2,18+k,-15,24-k*4,1,20,k?'#f7f4ec':'#ece8de');fill(-1,18,5,2,2,1,'#ffc928');
fill(-5,6,-11,10,1,4,'#6d4527');fill(-4,7,-9,8,2,1,'#8b5a34');fill(-4,9,-9,8,1,1,'#a86c40');for(const z of[-4,-2])for(const x of[-9,4])fill(x,6,z,5,1,1,'#a86c40');fill(-10,6,-11,1,1,6,'#a86c40');for(const x of[-11,10])for(const z of[-10,-6,-2])fill(x,9,z,1,4,2,'#bfe6ff');for(const x of[-12,11])for(const z of[-10,-6,-2])fill(x,9,z,1,4,2,'#bfe6ff');
/* ---- yale ---- */
const yale=dist(33,-31);const GO=(x,y,z)=>pick(['#c7b79a','#bcab8c','#d1c2a6'],x,y,z);
flat(-15,-10,30,20,(x,y,z)=>Math.abs(x)<2||z<0||H(x,z,3)>.86?(z<0?'#a8703f':Math.abs(x)<2?WALK:pick(AU,x,z)):pick(G,x,z));flat(-15,5,12,3,WALK);
/* Yale Law School: a tall brick hall with one great arched window between pairs of turrets, low battlemented stone wings, a double-arched door */
const BK=(x,y,z)=>pick(['#a9553f','#b05c45','#9f4d39'],x,y,z),ST=(x,y,z)=>pick(['#dccdb0','#d1c1a2','#e4d7bd'],x,y,z),SL=(x,y,z)=>pick(['#59657a','#525d72'],x,y,z);
fill(-4,1,-10,9,14,10,(x,y,z)=>(x===-4||x===4)?((z&1)?ST(x,y,z):y>4&&y<12?'#ffdf95':BK(x,y,z)):y>12?ST(x,y,z):BK(x,y,z));for(let k=0;k<4;k++)fill(-3+k,15+k,-9,7-2*k,1,8,SL);
for(let k=0;k<3;k++)fill(-3+k,15+k,-1,7-2*k,1,1,(x,y,z)=>x===-3+k||x===3-k?'#efe4cc':BK(x,y,z));fill(-4,6,-1,9,9,1,(x,y,z)=>Math.abs(x)===4?ST(x,y,z):BK(x,y,z));for(let x=-3;x<4;x++){const h=13-Math.floor(Math.abs(x)*Math.abs(x)*.32);for(let y=6;y<=h;y++)set(x,y,-1,Math.abs(x)===3||y===h?'#f1e7d2':Math.abs(x)===1&&y<11||y===8?'#8c7a5c':'#ffd76e')}
for(const x of[-5,5])for(const z of[-1,-3]){fill(x,1,z,1,20,1,(a,y)=>y>15&&y%2?'#ffdf95':ST(a,y,z));fill(x,21,z,1,2,1,'#e9dcc2')}for(const x of[-5,5]){fill(x,1,-2,1,17,1,ST);fill(x,1,-10,1,16,1,ST);fill(x,17,-10,1,1,1,'#e9dcc2')}
fill(-4,1,0,9,5,2,ST);for(let x=-4;x<5;x+=2)set(x,6,1,ST(x,6,1));for(const x of[-3,1]){fill(x,1,1,3,2,1,'#3a2618');set(x+1,3,1,'#3a2618')}set(0,3,1,'#ffdf95');
for(const s of[-14,6]){fill(s,1,-8,9,6,8,(x,y,z)=>(x-s)%3===1&&y%3!==1?'#ffdf95':ST(x,y,z));for(let x=0;x<9;x+=2)set(s+x,7,-1,ST(x,7,s));for(let k=0;k<4;k++)fill(s,7+k,-8+k,9,1,Math.max(1,7-2*k),SL);for(const x of[s+2,s+6]){fill(x,7,-3,2,2,1,ST);set(x,8,-3,'#ffdf95')}fill(s+(s<0?1:7),7,-6,1,7,2,BK);fill(s+(s<0?1:7),14,-6,1,1,2,'#e9dcc2')}
[[-12,3,5],[12,4,5],[-8,8,5],[8,8,5]].forEach(([x,z,h])=>tree(x,z,h,AU,2));
/* ---- houston ---- */
const hou=dist(-14,31);flat(-8,-6,16,13,(x,y,z)=>pick(['#cfccc4','#c6c3ba'],x>>1,z>>1));flat(-7,-5,8,8,'#5a606c');fill(-6,1,-4,6,1,6,'#8f95a1');fill(-5,1,-3,4,1,4,'#3a4050');
for(const z of[-3,0])for(const x of[-8,-7])fill(x,1,z,1,21,1,'#e2492f');for(let y=3;y<22;y+=3)fill(-8,y,-3,2,1,4,'#e2492f');fill(-6,14,-2,1,1,2,'#e2492f');fill(-6,8,-2,1,1,2,'#e2492f');fill(3,1,-5,5,4,4,'#f4f1ea');fill(3,5,-5,5,1,4,'#2f5fb3');fill(4,2,-1,3,2,1,'#7fb4d8');
/* ---- the ranch, next to the rocket ---- */
const ran=dist(-12,47);flat(-8,-8,16,17,(x,y,z)=>H(x>>1,z>>1,8)>.72?pick(['#ecc97e','#e5c072'],x,z):pick(['#9fd457','#a9dc60','#97cc50'],x,z));
for(let x=-8;x<8;x++)for(const z of[-8,8])if(z<0||Math.abs(x-1)>1)fill(x,(x&1)?2:1,z,1,(x&1)?1:2,1,'#ffffff');for(let z=-7;z<8;z++)for(const x of[-8,7])fill(x,(z&1)?2:1,z,1,(z&1)?1:2,1,'#ffffff');
fill(-7,1,3,5,4,5,(x,y,z)=>x===-7||x===-3||z===3||z===7?(z===7&&x===-5||x===-3&&z===5)&&y<4?0:(x===-7||x===-3)&&(z===3||z===7)?'#ffffff':'#e2382c':0);for(let k=0;k<3;k++)fill(-8+k,5+k,3,7-2*k,1,5,'#c93226');set(-5,5,7,'#ffffff');
fill(2,1,-6,4,1,2,'#8b97b0');fill(3,1,-6,2,1,1,'#4cc3ff');fill(-7,1,-6,2,1,2,'#e8c14f');fill(-7,2,-6,1,1,2,'#f0cf68');fill(5,1,5,2,1,2,'#e8c14f');
/* ---- naval academy ---- */
const nav=dist(49,14);flat(-7,-7,15,14,(x,y,z)=>z>0?((x+z)&1?'#cfd3d8':'#c4c9cf'):'#d9d3c4');
fill(-6,1,-6,12,5,6,'#eceae2');fill(-3,1,-7,6,7,9,'#f6f4ec');fill(-7,6,-7,14,1,8,'#8fa3a8');fill(-4,8,-7,8,1,9,'#8fa3a8');fill(-1,1,1,2,4,1,'#2b3a5c');for(const x of[-5,3])fill(x,2,-1,2,3,1,'#7fb4d8');for(const x of[-3,2])fill(x,1,2,1,6,1,'#ffffff');fill(-3,7,2,6,1,1,'#ffffff');
for(let y=9;y<18;y++)for(let x=-5;x<5;x++)for(let z=-8;z<2;z++){const d=Math.hypot(x+.5,z+3.5),q=y<11?3.6:Math.sqrt(Math.max(0,17.6-Math.pow((y-11)*.72,2)));if(d<q)set(x,y,z,y<11?((x+z)&1?'#f6f4ec':'#7fb4d8'):(y-11)%3===2?'#5fa08c':'#74b8a2')}
fill(-1,17,-4,2,2,2,'#f6f4ec');fill(-1,19,-4,2,1,2,'#ffc928');
/* ---- the rave, on its own white-washed island ---- */
const rave=dist(RX,RZ),WH=['#ffffff','#f8f5ee','#fdfaf4'],wh=(x,y,z)=>pick(WH,x,y,z),BG=['#ff4fa3','#e8328a','#ff7dbd'];
flat(-11,-4,22,16,(x,y,z)=>x===-11||x===10||z===11?'#ffffff':(x+z)&1?'#e9a98a':'#f4c6a8');
/* sea stack behind */
for(let x=-20;x<-3;x++)for(let z=-20;z<-12;z++){const h=Math.floor(21-Math.hypot(x+12,(z+16.5)*1.3)*2.5+H(x>>1,z>>1,21)*3);for(let y=1;y<=h;y++)set(x,y,z,y===h&&h<13&&H(x,z,22)>.45?pick(['#6f9a4a','#7fae55'],x,z):pick(['#c9a37e','#bb9470','#d6b28c'],x,y>>1,z))}
/* stage: white arches */
fill(-10,1,-12,20,2,7,(x,y,z)=>y===2?'#f4e6d4':z===-6&&(x&1)?'#4cc3ff':wh(x,y,z));fill(-9,3,-12,18,12,1,'#11131f');
for(const x of[-12,10]){fill(x,1,-12,2,16,6,wh);fill(x,17,-12,2,1,6,'#2f7dff')}fill(-10,15,-12,20,2,6,wh);for(const[x,q]of[[-10,1],[9,-1]]){fill(x,13,-8,1,2,2,wh);fill(x+q,14,-8,1,1,2,wh)}for(let i=0;i<26;i++)set(-12+Math.floor(H(i,31)*24),17-Math.floor(H(i,32)*(i%3?2:6)),-6+(i&1?0:0),pick(BG,i));
for(const x of[-15,12])for(let y=0;y<4;y++)fill(x,1+y*2,-8,3,2,3,y&1?'#1d2030':'#282c40');
/* the club house, its dome and pink flowers */
fill(-18,1,-3,6,6,8,wh);fill(-18,7,-3,6,1,8,(x,y,z)=>x===-18||x===-13||z===-3||z===4?wh(x,y,z):'#f1e2c8');fill(-17,7,-2,4,2,4,wh);for(let x=-17;x<-13;x++)for(let z=-2;z<2;z++)if(Math.hypot(x+15,z)<2.2)set(x,9,z,'#2f7dff');fill(-16,10,-1,2,1,2,'#2f7dff');fill(-15,1,4,2,3,1,'#2f7dff');fill(-17,4,4,1,2,1,'#2f7dff');for(const z of[-1,2])fill(-13,3,z,1,2,1,'#2f7dff');for(let i=0;i<16;i++)set(-18+Math.floor(H(i,33)*6),7-Math.floor(H(i,34)*4),5,pick(BG,i,2));
/* pool terrace */
fill(12,1,-3,7,1,10,wh);fill(13,1,-2,5,1,6,'#35d0e8');fill(13,1,4,5,1,2,'#7fe6f2');
for(const[x,z]of[[11,-5],[-12,8],[11,9],[-6,14],[5,15]])palm(x,z,6);
/* jetty */
for(let z=17;z<25;z++)fill(8,0,z,2,1,1,z&1?'#c98f57':'#bd8149');for(const z of[20,24])for(const x of[7,10])fill(x,-8,z,1,10,1,'#ffffff');
/* ---- the building site ---- */
const bld=dist(15,31);flat(-9,-6,18,13,(x,y,z)=>pick(['#c49a62','#b98d56','#cda570'],x,z));for(let x=-9;x<9;x+=2){if(Math.abs(x)>2)fill(x,1,6,1,1,1,x%4?'#ff7a2e':'#ffffff')}
fill(7,1,-5,1,21,1,(x,y)=>y%2?'#ffc928':'#e0a81c');fill(6,1,-6,3,1,3,'#8f95a1');fill(-9,1,-5,2,1,3,'#f4f1ea');fill(-9,2,-5,2,1,2,'#ece8de');fill(-9,1,1,1,2,3,'#a86c40');
/* ---- ski mountain ---- */
dist(0,0);const DX=.15,DZ=.989,onRun=(x,z)=>{const a=x-MX,b=z-MZ;return a*DX+b*DZ>0&&Math.abs(a*DZ-b*DX)<6.2},LX=-50,LIFT=[[-19,8],[-27,20],[-36,30],[-44,33]].map(([z,y])=>[LX,y,z]);
const pine=(x,z)=>{const y=top(x,z);fill(x,y+1,z,1,1,1,'#7a4e2d');for(let k=0;k<4;k++){const q=k<2?1:0;for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)if(!(k===1&&i&&j))set(x+i,y+2+k,z+j,k>=2||(k===1&&H(x+i,z+j)>.5)?(k===3?'#ffffff':'#2f8a57'):'#2a7a4e')}};
for(let x=-70;x<-15;x+=3)for(let z=-68;z<-14;z+=3){const a=x+Math.floor(H(x,z,7)*2),b=z+Math.floor(H(z,x,7)*2),h=top(a,b);if(h<3||h>22||onRun(a,b)||Math.abs(a-LX)<6||H(a,b,11)>.6||get(a,h+1,b)||a>-22||pct(a,b)>0)continue;pine(a,b)}
for(let i=1;i<3;i++){const[x,y,z]=LIFT[i];fill(x,1,z,2,y-1,2,'#e2492f');fill(x-3,y,z,8,1,2,'#ffffff');fill(x-3,y-1,z,1,1,2,'#2c3444');fill(x+4,y-1,z,1,1,2,'#2c3444')}
/* lift stations, bottom and top */
fill(LX-4,1,-20,10,30,5,0);fill(LX-4,0,-21,10,1,7,'#eef3f8');for(const x of[LX-4,LX+5])for(const z of[-20,-16])fill(x,1,z,1,8,1,'#8b5a34');fill(LX-5,9,-21,12,1,7,'#e2492f');fill(LX-4,10,-20,10,1,5,'#ffffff');fill(LX-1,1,-20,4,8,2,'#a5683a');
{const y=27;fill(LX-4,y-9,-47,10,9,6,(a,b,c)=>get(a,b,c)?null:'#eef3f8');fill(LX-4,y,-47,10,1,6,'#eef3f8');fill(LX-4,y+1,-47,10,14,6,0);for(const x of[LX-4,LX+5])for(const z of[-47,-42])fill(x,y+1,z,1,6,1,'#8b5a34');fill(LX-5,y+7,-48,12,1,8,'#e2492f');fill(LX-4,y+8,-47,10,1,6,'#ffffff')}
dist(-5,-2);
/* apres-ski deck, cut into the slope on the sunny side */
fill(-27,0,-30,10,9,9,(x,y,z)=>y===8?(x&1?'#c98f57':'#bd8149'):(x+27)%3===0?'#7a4e2d':'#e9f1f7');fill(-27,9,-30,10,24,9,0);
fill(-27,9,-30,6,4,4,(x,y,z)=>y===10&&(x&1)?'#ffd977':y===12?'#8b5a34':'#a5683a');fill(-24,9,-27,1,2,1,'#3a2618');for(let k=0;k<4;k++)fill(-28+k,13+k,-31,8-2*k,1,6,'#ffffff');fill(-22,13,-29,1,4,1,'#7f8595');
for(let x=-27;x<-17;x+=1)if(x!==-22)set(x,9,-22,'#7a4e2d');fill(-19,9,-30,2,1,3,'#7a4e2d');
/* ---- wild trees, wreck, summit ---- */
dist(0,0);for(let x=-59;x<65;x+=3)for(let z=-101;z<59;z+=3){const a=x+Math.floor(H(x,z)*3),b=z+Math.floor(H(z,x)*3),h=top(a,b);if(edge(a,b)>-5||h>2||H(a,b,2)>.62)continue;let ok=true;for(let i=-3;i<=3&&ok;i++)for(let k=-3;k<=3&&ok;k++){const t=top(a+i,b+k);if(get(a+i,t+1,b+k)||(t===0&&!G.some(c=>pi[c]===get(a+i,0,b+k))))ok=false}if(ok)tree(a,b,3+Math.floor(H(a,b,4)*3),z<-18&&x>10?AU:x<-20&&z>-14?['#3fae49','#58b245']:['#4fa83d','#58b245','#6cc24a'],2,h)}
{const x=46,z=66,y=top(x,z);fill(x-7,y+1,z-2,14,3,5,'#7a5a3a');fill(x-6,y+2,z-1,12,3,3,0);fill(x-1,y+1,z-2,3,3,5,0);fill(x-4,y+4,z,1,7,1,'#6d4527');fill(x-6,y+8,z,5,1,1,'#6d4527')}
/* ---- the PCT: trail, firs, a tent and a cairn ---- */
dist(0,0);const TRL={};for(let i=0;i<=2400;i++){const[x,z,y]=ppos(i/2400),h=Math.round(y);for(const[a,b]of[[0,0],[1,0],[0,1]]){const X=Math.floor(x)+a,Z=Math.floor(z)+b,k=X+','+Z;if(k in TRL)continue;TRL[k]=h;for(let j=h+1;j<h+7;j++)set(X,j,Z,0);for(let j=Math.max(0,h-6);j<h;j++)if(!get(X,j,Z))set(X,j,Z,'#9b968d');set(X,h,Z,pick(['#e6c78c','#d9b878'],X,Z))}}
const CYL=14,[cxf,czf]=pfind(1.05,14),CX=Math.floor(cxf),CZ=Math.floor(czf);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){if(Math.hypot(a,b)>4.9)continue;const X=CX+a,Z=CZ+b;for(let j=CYL+1;j<CYL+14;j++)set(X,j,Z,0);for(let j=2;j<=CYL;j++)if(j===CYL||!get(X,j,Z))set(X,j,Z,j===CYL?pick(['#7fae55','#8bb95f','#d9b878'],X,Z):pick(['#a9a49a','#9b968d'],X,j,Z));TRL[X+','+Z]=CYL}
const fir=(x,z,y,n)=>{fill(x,y+1,z,1,2,1,'#6d4527');for(let k=0;k<n;k++){const q=k===n-1?0:k%2?0:1;for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)if(!(i&&j&&k>1)&&!get(x+i,y+3+k,z+j))set(x+i,y+3+k,z+j,pick(['#2a7a4e','#2f8a57','#236b45'],x+i,k,z+j))}};
for(let x=17;x<119;x+=3)for(let z=-91;z<-4;z+=3){const a=x+Math.floor(H(x,z,81)*2),b=z+Math.floor(H(z,x,81)*2),h=pct(a,b);if(h<1||h>17||H(a,b,82)>.74-h*.018)continue;let ok=!get(a,h+1,b);for(let i=-2;i<=2&&ok;i++)for(let j=-2;j<=2&&ok;j++)if((a+i)+','+(b+j)in TRL)ok=false;if(ok)fir(a,b,h,5+Math.floor(H(a,b,83)*3))}
{const y=32;fill(PX-3,29,PZ-3,6,12,6,(a,b,c)=>b>y?0:get(a,b,c)||Math.hypot(a+.5-PX,c+.5-PZ)<3?'#f3f8fc':null);fill(PX-1,y+1,PZ-1,2,1,2,'#8f8b86');set(PX-1,y+2,PZ-1,'#b8b2a6');set(PX,y+2,PZ,'#a9a49a');set(PX-1,y+3,PZ,'#9b968d')}
/* ---- the reef under the dive boat ---- */
const DVX=67,DVZ=40;for(let x=-24;x<25;x++)for(let z=-24;z<25;z++){const a=DVX+x,b=DVZ+z,q=Math.hypot(x-1,z-5)+H(a>>1,b>>1,8)*1.6;if(q>21||top(a,b)>-3)continue;const f=q<16?-7:Math.max(top(a,b),-7-Math.floor((q-16)*1.2));for(let j=f+1;j<4;j++)set(a,j,b,0);for(let j=Math.min(f,top(a,b))-3;j<=f;j++)set(a,j,b,pick(['#fff0c4','#fbe6b0'],a,b));
 const m=Math.hypot(x-11,z-6)<3.4?2:Math.hypot(x+9,z-9)<2.6?1:0;for(let j=1;j<=m;j++)set(a,f+j,b,pick(['#e0937c','#d9808f'],a,j,b));
 if(H(a,b,71)>(m?.6:q>14?.95:2)){const c=pick(['#ff5a6e','#ff9f1c','#ff6fc4','#a05cff','#2fe0a0'],a,b,3),h=1+Math.floor(H(b,a,72)*3);for(let k=1;k<=h;k++)set(a,f+m+k,b,c)}}
/* ---- tennis ---- */
const ten=dist(70,8);fill(-12,1,-8,25,30,16,0);fill(-12,0,-8,25,1,16,(x,y,z)=>{const a=Math.abs(x),b=Math.abs(z);return a>9||b>5?'#3f9a5c':a===9||b===5||(a===5&&b<5)||(z===0&&a<5)?'#ffffff':'#2f74d6'});
for(const x of[-12,12])for(let z=-8;z<8;z++)fill(x,1,z,1,z%4===0||z===7?4:1,1,'#2b5a44');for(let x=-11;x<12;x++)fill(x,1,-8,1,x%4===0?4:1,1,'#2b5a44');for(const x of[-12,12])fill(x,4,-8,1,1,16,'#2b5a44');fill(-12,4,-8,25,1,1,'#2b5a44');
fill(-8,1,7,5,1,1,'#b8743c');fill(4,1,7,5,1,1,'#b8743c');
/* ---- Hoover Tower, behind the business school ---- */
dist(-63,-5);{const HT=(x,y,z)=>pick(['#ecd9b4','#e5d0a8','#f1e0bf'],x,y>>1,z);fill(-6,1,-6,12,40,12,0);fill(-6,0,-6,12,1,12,'#e9dcc2');
fill(-5,1,-5,10,5,10,HT);fill(-5,6,-5,10,1,10,'#d9c49c');fill(-4,7,-4,8,20,8,(x,y,z)=>{const c=x===-4||x===3?z:x;return(c===-2||c===1)&&y>8&&y<25?(y%4===0?'#cdb48a':'#5b6b86'):HT(x,y,z)});for(const c of[-1,0])fill(c,1,4,1,3,1,'#5a3a22');
fill(-5,27,-5,10,1,10,'#d9c49c');fill(-3,28,-3,6,6,6,(x,y,z)=>{const c=x===-3||x===2?z:x;return(c===-1||c===0)&&y<32?'#4a5670':HT(x,y,z)});for(const a of[-4,3])for(const b of[-4,3])fill(a,28,b,1,2,1,'#f1e0bf');fill(-4,34,-4,8,1,8,'#d9c49c');
for(let y=0;y<4;y++)for(let x=-4;x<4;x++)for(let z=-4;z<4;z++)if(Math.hypot(x+.5,z+.5)<3.9-y*.95)set(x,35+y,z,(x+z)&1?'#d8553c':'#c64a33');fill(-1,39,-1,1,3,1,'#f1e0bf')}
/* ---- the submarine base: two covered pens opening onto a basin ---- */
const base=dist(38,38),CO=(x,y,z)=>pick(['#c3c8cf','#b7bdc6','#cdd2d8'],x,y,z),CD=(x,y,z)=>pick(['#98a0ac','#8f97a4'],x,y,z);
fill(-10,1,-16,22,40,31,0);fill(-10,0,-16,22,1,16,CD);
for(let x=-8;x<9;x++)for(let z=-13;z<30;z++)for(let y=-12;y<2;y++)set(x,y,z,y<=-7&&z<16?'#8fa3a8':y<=-7&&get(38+x,y,38+z)?'#e2c88c':0);
for(const x of[-10,9])fill(x,-9,-14,2,10,30,CO);fill(-10,-9,-15,21,10,2,CO);fill(-1,-9,-13,3,10,27,(x,y,z)=>y===0?(z&1?'#c98f57':'#bd8149'):CO(x,y,z));
for(const x of[-10,-9,9,10])for(let z=0;z<16;z++)if(x===-9||x===9)set(x,0,z,z&1?'#ffc928':'#2c3444');
/* pens */
for(const[x,w]of[[-10,2],[-1,3],[9,2]])fill(x,1,-14,w,7,13,CO);fill(-10,1,-15,21,7,1,CO);fill(-11,8,-16,23,2,16,(x,y,z)=>z===-1&&y===8?(((x+20)>>1)&1?'#ffc928':'#2c3444'):CO(x,y,z));fill(-9,10,-14,19,1,12,CD);
for(const x of[-5,5]){fill(x-1,11,-9,3,1,3,'#7f8895');fill(x,12,-8,1,1,1,'#5d6675')}
fill(-1,11,-13,3,6,3,'#f4f1ea');fill(-2,14,-14,5,2,5,(x,y,z)=>y===14?'#7fd3f7':'#f4f1ea');fill(-2,16,-14,5,1,5,'#1f3a68');
/* quay: torpedoes on a rack, stores, bollards, lamps */
for(let i=0;i<3;i++)fill(9,1,3+i*2,2,1,1,i&1?'#e8322b':'#2f8a57');fill(-10,1,3,2,2,2,'#a86c40');fill(-10,1,6,2,1,2,'#8b5a34');for(const x of[-1,1])for(const z of[2,7,12])fill(x,1,z,1,1,1,'#ffc928');lamp(-10,12);lamp(10,12);
/* ---- mesh the blocks ---- */
const ac=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:ac.signal});
const cv=document.createElement('canvas'),re=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.5,900);
DI.forEach(g=>sc.add(g));re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;
const mat=new T.MeshLambertMaterial({vertexColors:true});mat.shadowSide=T.DoubleSide;const vmat=mat;const AO=[.5,.7,.86,1],F=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],CN=[[0,0],[1,0],[1,1],[0,1]];
for(let cx=-O;cx<O;cx+=40)for(let cz=-O;cz<O;cz+=40){const p=[],n=[],c=[],ix=[];
 for(let y=-OY;y<Y-OY;y++)for(let z=cz;z<cz+40;z++)for(let x=cx;x<cx+40;x++){const v=get(x,y,z);if(!v)continue;const C=pal[v],j=.95+H(x,y,z)*.09;
  for(const[d,s]of F){const b=[x,y,z];b[d]+=s;if(get(...b)||!inb(...b)||(y<-1&&edge(x,z)<-2&&!(x>26&&x<51&&z>21)))continue;const u=(d+1)%3,w=(d+2)%3,ao=[],q=p.length/3;if(d===1&&s<0&&y<0)continue;
   for(const[a,e]of CN){const g=[x,y,z];g[d]+=s>0?1:0;g[u]+=a;g[w]+=e;p.push(...g);const nn=[0,0,0];nn[d]=s;n.push(...nn);const A=[...b],B=[...b],D=[...b];A[u]+=a?1:-1;B[w]+=e?1:-1;D[u]+=a?1:-1;D[w]+=e?1:-1;const s1=!!get(...A),s2=!!get(...B),k=s1&&s2?0:3-s1-s2-!!get(...D);ao.push(k);const m=AO[k]*j;c.push(C.r*m,C.g*m,C.b*m)}
   let o=ao[0]+ao[2]>=ao[1]+ao[3]?[0,1,2,0,2,3]:[1,2,3,1,3,0];if(s<0)o=o.reverse();for(const k of o)ix.push(q+k)}}
 if(!ix.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T.Mesh(g,vmat);m.castShadow=m.receiveShadow=true;sc.add(m)}
/* ---- light and sky ---- */
sc.add(new T.HemisphereLight('#e4f4ff','#b79a78',1.8));const sun=new T.DirectionalLight('#fff0d2',2.5);sun.castShadow=true;sun.shadow.mapSize.set(matchMedia('(pointer:coarse)').matches?2048:4096,matchMedia('(pointer:coarse)').matches?2048:4096);Object.assign(sun.shadow.camera,{left:-118,right:112,top:116,bottom:-104,near:1,far:320});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
const AIR=new T.Color('#9fdfff'),DEEP=new T.Color('#1b86c4'),sky=AIR.clone();sc.background=sky;sc.fog=new T.Fog(sky,90,260);
/* ---- box toys, fused into few draw calls ---- */
const cube=new T.BoxGeometry(1,1,1),mc={},M=(c,e)=>mc[c+(e||'')]??(mc[c+(e||'')]=e?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
const B=(g,x,y,z,w,h,d,c,e)=>{const m=new T.Mesh(cube,M(c,e));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=!e;g.add(m);return m},grp=(P=sc,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);P.add(g);return g};
const fuse=g=>{const ms=g.children.filter(m=>m.isMesh&&m.geometry===cube&&!m.material.isMeshBasicMaterial&&!m.keep);if(ms.length<2)return g;const p=[],n=[],c=[],ix=[],v=new T.Vector3(),P=cube.attributes.position,NN=cube.attributes.normal,I=cube.index;for(const m of ms){m.updateMatrix();const o=p.length/3,k=m.material.color;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrix);p.push(v.x,v.y,v.z);n.push(NN.getX(i),NN.getY(i),NN.getZ(i));c.push(k.r,k.g,k.b)}for(let i=0;i<I.count;i++)ix.push(o+I.getX(i));g.remove(m)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);const m=new T.Mesh(q,mat);m.castShadow=m.receiveShadow=true;g.add(m);return g};
const R0=a=>(Math.random()-.5)*2*a,ticks=[],tick=f=>ticks.push(f);
const limb=(g,x,y,w,h,c,sk)=>{const p=grp(g,x,y,0);B(p,0,-h/2,0,w,h,w*1.1,c);if(sk)B(p,0,-h,0,w,.16,w*1.1,sk);return fuse(p)};
const person=(o={})=>{const g=new T.Group(),sk=o.skin||'#f2c49b',hr=o.hair||'#3a2618',lg=o.leg||'#34405c',tp=o.top||'#ff5a4e';g.L=[limb(g,-.2,.72,.32,.72,lg),limb(g,.2,.72,.32,.72,lg)];g.A=[limb(g,-.52,1.42,.25,.62,tp,sk),limb(g,.52,1.42,.25,.62,tp,sk)];B(g,0,1.08,0,.78,.76,.46,tp);const y=1.48,h=(a,b,c,...r)=>B(g,a,b+y,c,...r);
 h(0,.42,0,.86,.82,.8,sk);h(-.19,.42,.41,.12,.17,.03,'#1b1b22');h(.19,.42,.41,.12,.17,.03,'#1b1b22');h(0,.16,.41,.24,.05,.03,'#a8483f');h(-.14,.21,.41,.05,.06,.03,'#a8483f');h(.14,.21,.41,.05,.06,.03,'#a8483f');h(0,.88,-.03,.94,.24,.92,hr);h(0,.55,-.4,.94,.62,.18,hr);if(o.long){h(-.43,.4,-.1,.12,.8,.6,hr);h(.43,.4,-.1,.12,.8,.6,hr)}if(o.hat)h(0,1.06,0,1,.2,1,o.hat);
 if(o.frank){h(-.24,.98,.32,.34,.24,.3,hr);h(.2,1.02,.28,.4,.24,.34,hr);h(-.43,.68,.1,.12,.3,.5,hr);h(.43,.68,.1,.12,.3,.5,hr);h(.1,1.04,-.2,.5,.2,.4,hr);B(g,0,1.4,.235,.2,.12,.02,sk)}if(o.robe)B(g,0,.62,0,.9,1.1,.56,'#1d2230');if(o.bag)B(g,.62,.62,.1,.2,.4,.55,'#8b5a34');return fuse(g)};
const pose=(g,ph,a)=>{const s=Math.sin(ph)*a;g.L[0].rotation.x=s;g.L[1].rotation.x=-s;g.A[0].rotation.x=-s;g.A[1].rotation.x=s};
const SK=['#f2c49b','#e0a878','#a8683f','#7a4a2c','#ffd9b8'],HR=['#3a2618','#14141a','#c98a3b','#7a3b22','#d8d2c8'],TP=['#ff5a4e','#2f7dff','#ffc928','#19b38a','#b18cff','#ff8fb2','#ffffff','#ff8a3d'],folk=[],tv=new T.Vector3();
const add=(D,x,y,z,o,f)=>{const i=folk.length,g=person({skin:pick(SK,i,1),hair:pick(HR,i,2),top:pick(TP,i,3),long:H(i,4)>.5,...o});g.position.set(x,y,z);D.add(g);folk.push(g);g.hop=0;g.w=new T.Vector3();tick((t,dt)=>{if(g.hop>0)g.hop=Math.max(0,g.hop-dt*1.8);f&&f(g,t,i);g.position.y=y+Math.sin(g.hop*Math.PI)*1.2;g.getWorldPosition(g.w)});return g};
/* follow a closed route of points */
const route=pts=>{const s=pts.map((p,i)=>{const q=pts[(i+1)%pts.length];return[p,q,Math.hypot(q[0]-p[0],q[1]-p[1])]}),L=s.reduce((a,b)=>a+b[2],0);return u=>{u=((u%L)+L)%L;for(const[p,q,l]of s){if(u<=l){const k=l?u/l:0;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,Math.atan2(q[0]-p[0],q[1]-p[1])]}u-=l}return[...pts[0],0]}};
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const walk=(D,pts,o,sp=1.7,off=0)=>{const r=route(pts);return add(D,0,1,0,o,(g,t,i)=>{const[x,z,a]=r(t*sp+off);g.position.x=x;g.position.z=z;g.rotation.y=turn(g.rotation.y,a,.15);pose(g,t*4.4*sp+i,.65)})};
const idle=(D,x,y,z,o,ry=0)=>add(D,x,y,z,o,(g,t,i)=>{g.rotation.y=ry+Math.sin(t*.8+i)*.2;g.A[1].rotation.x=-Math.max(0,Math.sin(t*2+i*2))*(o&&o.wave?2.7:.5)});
const RC=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
/* city lights: billboards that change */
{const bb=[[9.98,11,12.1,6.6,5,.2],[9.98,6,12.1,6.6,3.6,.2],[14.1,9.5,9,.2,8,4.6],[5.9,9.5,9,.2,8,4.6]].map(([x,y,z,w,h,d],i)=>{const p=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++){const m=B(city,w>1?x-w/2+w*(a+.5)/4:x,y-h/2+h*(b+.5)/4,d>1?z-d/2+d*(a+.5)/4:z,w>1?w/4:w,h/4,d>1?d/4:d,'#ff5a4e',1);p.push(m)}return p}),cs=['#ff3d6e','#ffc928','#2f7dff','#19d3a2','#ffffff','#8a5cff'];let l=-9;tick(t=>{if(Math.abs(t-l)<.7)return;l=t;const q=Math.floor(t/.7);bb.forEach((p,i)=>p.forEach((m,j)=>{const a=j>>2,b=j&3,k=(q>>2)+i,mode=(k)%3;m.material=M(cs[(mode===0?k+((a+q)&1):mode===1?k+((b+q)%3):k+((a>0&&a<3&&b>0&&b<3)?2:0))%6],1)}))})}
/* city life */
for(let i=0;i<5;i++){walk(city,RC(4,-23,24.5,-4),{bag:i%3===0,hat:i%4===0?pick(TP,i):0},1.3+H(i),i*17);walk(city,RC(4,4,24.5,23.6),{bag:i%2},1.3+H(i,2),i*16);walk(city,RC(-25,4,-4,24),{},1.3+H(i,3),i*15)}for(let i=0;i<4;i++)walk(city,RC(-20,-19,-9,-7),{},1.2+H(i,5),i*11);idle(city,-17.5,1.5,-9.2,{long:1});idle(city,-9.5,1.5,-18.4,{});idle(city,5.2,1,-6,{wave:1},.6);
const wheels=(g,xs,z=1)=>xs.forEach(x=>[-z,z].forEach(k=>B(g,k,.45,x,.3,.9,.9,'#1b1f2a')));
const cars=[];const car=(pts,sp,off,mk)=>{const g=grp(sc),r=route(pts);mk(g);fuse(g);cars.push(g);tick(t=>{const[x,z,a]=r(t*sp+off);g.position.set(x,1+Math.abs(Math.sin(t*9+off))*.04,z);g.rotation.y=turn(g.rotation.y,a,.12)})};
const cab=c=>g=>{B(g,0,1.1,0,2,1,4.2,c);B(g,0,1.95,-.2,1.8,.8,2.2,c);B(g,0,1.95,.92,1.6,.55,.04,'#bfe6ff');B(g,0,1.95,-1.32,1.6,.55,.04,'#bfe6ff');for(const s of[-.92,.92])B(g,s,1.95,-.2,.04,.55,1.8,'#bfe6ff');B(g,.6,1.15,2.12,.4,.3,.04,'#fff3c4');B(g,-.6,1.15,2.12,.4,.3,.04,'#fff3c4');wheels(g,[-1.3,1.3],.95)},bus=(c,w)=>g=>{B(g,0,2.1,0,2.4,2.8,8,c);for(let i=-3;i<4;i++)for(const s of[-1.22,1.22])B(g,s,2.6,i*1.1,.04,.95,.8,w);B(g,0,2.5,4.02,2,1.2,.04,w);wheels(g,[-2.6,2.7],1.1)};
/* drive on the right: out along one lane, back along the other */
const NS=[[1.6,54],[1.6,-30],[-1.6,-30],[-1.6,54]],EW=[[-27,1.6],[27,1.6],[27,-1.6],[-27,-1.6]];
car(NS,6,0,cab('#ffc928'));car(NS,6,60,bus('#2f7dff','#e4f4ff'));car(NS,6,115,cab('#ffc928'));car(EW,5,10,cab('#ffc928'));car(EW,5,80,bus('#ffc928','#bfe6ff'));
{const g=grp(city,-5,1,10);B(g,0,1,0,1.4,1.2,2.6,'#fff');B(g,0,3,0,2.2,.25,3.2,'#ff5a4e');B(g,.6,2.2,-1.4,.1,1.6,.1,'#2c3444');B(g,.6,2.2,1.4,.1,1.6,.1,'#2c3444');wheels(g,[-.8,.8],.6);fuse(g);idle(city,-6.6,1,10,{hat:'#fff',top:'#fff',wave:1},1.4);
 const d=grp(city);B(d,0,.55,0,.45,.45,1,'#c98a3b');B(d,0,.85,.6,.45,.5,.5,'#c98a3b');for(const x of[-.15,.15])for(const z of[-.35,.35])B(d,x,.18,z,.14,.36,.14,'#a8703f');B(d,0,.85,-.6,.12,.45,.12,'#c98a3b');fuse(d);const r=route(RC(-22,-21,-7,-6));tick(t=>{const[x,z,a]=r(t*4);d.position.set(x,1+Math.abs(Math.sin(t*9))*.25,z);d.rotation.y=turn(d.rotation.y,a,.12)})}
/* port life */
walk(port,RC(-19,57,-5,58),{hat:'#ffc928',top:'#ff8a3d'});walk(port,RC(5,42,23,57.6),{hat:'#fff',top:'#ff8a3d'},1.7,20);idle(port,-23.5,1,56,{hat:'#ffc928',top:'#ff8a3d',wave:1},.4);idle(port,-4.4,1,57,{top:'#22304c',hat:'#fff',wave:1},.2);
{const s=grp(sc,-25.5,-1,74);B(s,0,-.3,0,8,3.4,27,'#c0392f');B(s,0,2.4,0,8.4,2.2,28,'#22304c');B(s,0,7,10.5,7,8,5,'#fff');B(s,0,9,7.9,6,1.6,.3,'#4cc3ff');B(s,0,12,11,2,3,2,'#ff7a2e');for(let i=0;i<3;i++)for(let k=0;k<2+i%2;k++)B(s,0,4.8+k*2.7,-9.5+i*5.6,6.4,2.6,5,CC[(i*2+k)%6]);fuse(s);tick(t=>{s.position.y=-1+Math.sin(t*.9)*.2;s.rotation.x=Math.sin(t*.7)*.008});
 const g=grp(sc,-25,0,0),ca=B(g,0,8,0,.14,18,.14,'#2c3444'),bx=B(g,0,0,0,2.6,2.6,5,'#ff5a4e');B(g,0,18.9,0,4,.5,2.4,'#2c3444');const sm=v=>v*v*(3-2*v);tick(t=>{const u=(t*.09)%1,z=u<.4?49:u<.5?49+sm((u-.4)*10)*20:u<.9?69:69-sm((u-.9)*10)*20,lo=u<.2?1-u*5:u<.4?0:u<.5?0:u<.7?(u-.5)*5:u<.9?1-(u-.7)*5:0,y=15-sm(Math.max(0,lo))*(z>59?5:12.5);g.position.z=z;bx.position.y=y;bx.visible=u<.7;ca.scale.y=17.5-y;ca.position.y=y+(17.5-y)/2+1})}
/* stanford life */
for(let i=0;i<3;i++){const g=grp(stan);for(const z of[-.7,.7])B(g,0,.45,z,.12,.8,.8,'#1b1f2a');B(g,0,.85,0,.12,.12,1.3,'#ff5a4e');fuse(g);const p=person({top:pick(TP,i,12),skin:SK[i],hair:HR[i+1]});p.position.y=.4;g.add(p);const r=route(RC(-6.4,-4.6,6.8,6.8));tick(t=>{const[x,z,a]=r(t*4+i*8.6);g.position.set(x,1,z);g.rotation.y=turn(g.rotation.y,a,.12);pose(p,t*10+i,.7)})}
walk(stan,RC(-8.6,-6,9.4,9.4),{bag:1,top:'#b3202c'});walk(stan,RC(-8.6,-6,9.4,9.4),{},1.6,25);idle(stan,1.4,1,8.4,{top:'#b3202c',wave:1},.4);idle(stan,2.8,1,8,{},-.8);idle(stan,-1.6,1,9,{top:'#b3202c'},0);
/* tennis: a rally that never ends */
{const N0=grp(ten,.5,1,.5);for(const z of[-6,6])B(N0,0,1.1,z,.3,2.2,.3,'#2c3444');B(N0,0,1.75,0,.16,.28,12,'#ffffff');for(let k=0;k<3;k++)B(N0,0,.45+k*.42,0,.07,.08,12,'#dfe6ee');for(let k=0;k<13;k++)B(N0,0,.9,-6+k,.07,1.6,.07,'#dfe6ee');
 for(const[x,z]of[[-.7,-7.6],[.7,-7.6],[-.7,-6.6],[.7,-6.6]])B(N0,x,1.6,z,.16,3.2,.16,'#ffffff');B(N0,0,3.2,-7.1,1.7,.2,1.4,'#1f4e9e');B(N0,0,3.9,-7.7,1.7,1.3,.2,'#1f4e9e');fuse(N0);const um=person({top:'#ffffff',leg:'#22304c',hat:'#ffffff',skin:SK[2]});um.position.set(0,2.6,-7);um.L.forEach(l=>l.rotation.x=-1.45);N0.add(um);
 const TS=1.35,zs=n=>Math.sin(n*2.4)*2.6+Math.sin(n*1.1)*1.2,ball=B(ten,0,2,0,.6,.6,.6,'#e6ff3a',1),pl=[0,1].map(s=>{const g=person({skin:SK[s?3:0],hair:HR[s?1:2],long:s,top:'#ffffff',leg:s?'#ffffff':'#1f4e9e',hat:s?'#ff5a8a':'#ffffff'});const a=g.A[1];B(a,0,-.85,.1,.12,.6,.12,'#2c3444');B(a,0,-1.45,.1,.62,.8,.1,s?'#ff5a8a':'#ffc928');fuse(a);g.scale.setScalar(1.45);ten.add(g);return g});
 tick(t=>{const n=Math.floor(t/TS),u=t/TS-n,d=n%2?-1:1,x0=-9.4*d,x1=9.4*d,z0=zs(n),z1=zs(n+1);const y=u<.68?1.9+Math.sin(u/.68*Math.PI)*2.3-u/.68*1.6:.3+Math.sin((u-.68)/.32*Math.PI*.55)*1.8;ball.position.set(.5+x0+(x1-x0)*u,1+y,.5+z0+(z1-z0)*u);
  pl.forEach((g,s)=>{const m=(n%2)===s?n:n-1,k=(t/TS-m)/2,e=k*k*(3-2*k),z=zs(m)+(zs(m+2)-zs(m))*e,h=(t/TS-m),sw=h<.25?h/.25:h>1.72?-(h-1.72)/.28*.8:0;g.position.set(.5+(s?10.4:-10.4),1,.5+z);g.rotation.y=(s?-1:1)*Math.PI/2;pose(g,t*9,Math.min(.7,Math.abs(zs(m+2)-zs(m))*.2)*Math.sin(Math.min(1,k)*Math.PI));g.A[1].rotation.x=sw>0?-1.2-sw*1.6:sw<0?-1.2-sw*1.9:-1.1;g.A[1].rotation.z=.25;g.hop=0})});
 [[-7,0],[-5,3],[5,1],[7,4]].forEach(([x,i])=>{const p=person({skin:SK[i%5],hair:HR[i%5],top:TP[i+2],leg:'#34405c'});p.scale.setScalar(1.15);p.position.set(x+.5,1.35,7.5);p.rotation.y=Math.PI;p.L.forEach(l=>l.rotation.x=-1.45);ten.add(p);tick(t=>{const c=Math.sin(t*.7+i)>.5;p.A[0].rotation.x=p.A[1].rotation.x=c?-1.5:-.5;p.A[0].rotation.z=c?.3+Math.sin(t*14)*.2:0;p.A[1].rotation.z=c?-.3-Math.sin(t*14)*.2:0})})}
/* submarine base life: one boat alongside with its crew, one slipping in and out of its pen */
{const mk=()=>{const g=grp(base),a='#3b4966',b='#2a354f';B(g,0,-.2,0,3.4,2,11,a);B(g,0,.85,0,2.2,.35,11.4,b);B(g,0,-1.2,0,2.8,.8,11,'#b23a30');B(g,0,-.2,6.1,2.7,1.7,1.4,a);B(g,0,-.2,7.1,1.7,1.1,.8,a);B(g,0,-.2,-6.3,2.4,1.5,1.8,a);B(g,0,-.2,-7.6,1.3,1,1.2,b);B(g,0,.9,-7.6,.3,2.2,1.2,b);B(g,0,-.2,-7.6,4,.3,1.1,b);B(g,0,2.2,1.6,1.5,2.6,3.2,a);B(g,0,2.6,2,4,.25,1.1,b);B(g,0,3.55,1.6,1.6,.2,3.3,b);B(g,.2,4.5,1.2,.2,2,.2,b);B(g,.2,5.4,1.4,.3,.35,.6,b);B(g,-.3,4.2,2,.14,1.4,.14,'#c9d2e2');for(const z of[-2,-3.4,-4.8])B(g,0,1.06,z,1.1,.12,.9,'#55658a');for(const x of[-.77,.77])B(g,x,2.3,1.6,.04,.8,.9,'#ffffff');return fuse(g)},SA={top:'#ffffff',leg:'#ffffff',hat:'#ffffff'},OF={top:'#1f3a68',leg:'#1f3a68',hat:'#ffffff'};
 const s1=mk();s1.position.set(-4.5,0,7);tick(t=>{s1.position.y=.1+Math.sin(t*1.1)*.1;s1.rotation.z=Math.sin(t*.8)*.02});
 for(const[z,i]of[[4.6,0],[-1.6,2],[-3,1],[-4.4,3]]){const p=person({...SA,skin:SK[i],hair:HR[i]});p.position.set(0,1.05,z);p.rotation.y=1.4;p.scale.setScalar(.9);s1.add(p);tick(t=>p.A[0].rotation.x=i?0:-2.5+Math.sin(t*5)*.4)}
 const s2=mk(),cp=person({...OF,skin:SK[2],hair:HR[1]});cp.position.set(0,3.6,1.2);cp.scale.setScalar(.85);s2.add(cp);tick((t,dt)=>{const u=(t+9)%40/40,e=q=>q*q*(3-2*q),k=u<.2?0:u<.45?e((u-.2)/.25):u<.6?1:u<.85?1-e((u-.6)/.25):0,mv=(u>.2&&u<.45)||(u>.6&&u<.85);s2.position.set(5.5,.1+Math.sin(t*1.1+1)*.1,-4.6+k*12.4);cp.A[1].rotation.x=mv?-2.5+Math.sin(t*5)*.35:0;if(mv&&dt&&smoke&&Math.random()<dt*14)smoke(43.5+R0(1.2),.3,38+s2.position.z+(u<.5?-7.5:7.5),R0(.8),.6,R0(.8),.5,'#ffffff',1.4)});
 const rd=grp(base,.5,17.2,-11.5);B(rd,0,.6,0,.3,1.2,.3,'#4b515c');B(rd,0,1.5,0,3.4,.9,.35,'#e8eef5');B(rd,0,1.5,.35,.3,.3,.6,'#e8322b');fuse(rd);tick(t=>rd.rotation.y=t*1.5);
 const fp=grp(base,-9.5,1,14.6);B(fp,0,4,0,.22,8,.22,'#ffffff');fuse(fp);const fg=B(fp,1.5,7,0,2.8,1.7,.14,'#1f3a68'),st=B(fp,1.5,7,0,2.82,.45,.18,'#ffc928');fg.keep=st.keep=1;tick(t=>{fg.rotation.y=st.rotation.y=Math.sin(t*3)*.16});
 walk(base,[[.5,1],[.5,13],[.5,13.1]],SA,1.6);walk(base,[[10,1],[10,14.5]],OF,1.5,6);idle(base,.5,1,9,{...OF,wave:1},1.2);idle(base,-9.4,1,9.5,SA,1.4);idle(base,9.8,1,9.6,SA,-1.4)}
/* houston life: a rocket that lifts off, comes home and lands; an oil pump */
let smoke=null;{const k=grp(hou,-3,2,-1),w='#ffffff',b='#1d2230';for(const[y,h,q]of[[4,8,3],[10,4,2.6],[13.4,3,2]])B(k,0,y,0,q,h,q,w);B(k,0,8.2,0,3.06,.8,3.06,b);B(k,0,12.1,0,2.4,.5,2.4,b);B(k,0,15.4,0,1.3,1.2,1.3,w);B(k,0,16.8,0,.5,1.8,.5,'#e2492f');for(const[x,z]of[[1.9,0],[-1.9,0],[0,1.9],[0,-1.9]])B(k,x,1.4,z,x?1:.4,2.8,z?1:.4,'#e2492f');B(k,.76,4.4,1.52,1.2,3,.06,b);B(k,0,-.3,0,1.8,.7,1.8,'#4b515c');fuse(k);
 const fl=B(k,0,-2.2,0,1.5,3.4,1.5,'#ffc928',1),fr=B(k,0,-1.6,0,.8,2.2,.8,'#ffffff',1);
 tick((t,dt)=>{const u=(t+24)%46,up=u<30?0:u<37?Math.pow((u-30)/7,2.4)*95:u<39?95:u<46?95*Math.pow((46-u)/7,2.4):0,on=u>28.6&&u<37||u>39.4&&u<45.8;k.position.y=2+up;k.visible=up<92;fl.visible=fr.visible=on;const f=.8+Math.sin(t*40)*.2;fl.scale.y=3.4*f;fl.position.y=-.6-1.7*f;if(on&&dt&&up<90&&smoke){const n=up<12?3:1;for(let i=0;i<n;i++)if(Math.random()<dt*32)smoke(-17+R0(1),Math.max(2,up-1),30+R0(1),R0(up<12?6:1),up<12?.8:-1,R0(up<12?6:1),1+Math.random()*1.2,'#ffffff',2.6)}});
 const o=grp(hou,4.6,1,3);B(o,0,.25,0,6,.5,1.8,'#4b515c');for(const x of[-.7,.7])B(o,x,2,0,.35,3.4,.8,'#2f5fb3');fuse(o);const a=grp(o,0,3.8,0);B(a,0,0,0,6,.55,.7,'#ffc928');B(a,-3,-.5,0,.8,1.8,.8,'#e2492f');B(a,2.6,-.5,0,1,1.3,1,'#4b515c');fuse(a);const rd=B(o,-3,1.7,0,.12,3,.12,'#2c3444');tick(t=>{const q=Math.sin(t*1.6)*.24;a.rotation.z=q;const y=2.9-Math.sin(q)*3;rd.scale.y=y;rd.position.y=y/2+.2})}
idle(hou,2,1,.6,{top:'#fff',wave:1},-.6);idle(hou,1.6,1,4.4,{hat:'#d9b27a',top:'#2f5fb3'},.8);
/* ranch life: longhorns grazing and ambling, a cowhand, a wind pump */
const longhorn=(c,p)=>{const g=new T.Group(),b=(...a)=>B(g,...a);b(0,1.35,0,1.15,1.15,2.5,c);b(0,1.98,.75,.9,.25,.8,c);b(.3,1.45,-.3,.62,.8,.9,p);b(-.4,1.3,.55,.42,.6,.6,p);b(0,1.2,-1.32,.14,1,.14,c);b(0,.68,-1.32,.24,.25,.2,'#3a2618');fuse(g);
 g.L=[[-.38,.9],[.38,.9],[-.38,-.9],[.38,-.9]].map(([x,z])=>{const l=grp(g,x,.85,z);B(l,0,-.4,0,.3,.85,.3,c);B(l,0,-.78,0,.32,.14,.32,'#3a2618');return fuse(l)});
 const h=g.h=grp(g,0,1.75,1.2),q=(...a)=>B(h,...a);q(0,.1,.45,.66,.68,.8,c);q(0,-.06,.95,.5,.44,.35,'#f0cdb0');for(const s of[-1,1]){q(s*.34,.2,.62,.04,.14,.14,'#14141a');q(s*.5,.2,.2,.4,.16,.2,c);q(s*.75,.5,.3,.95,.2,.2,'#fff4dc');q(s*1.38,.62,.3,.5,.18,.18,'#fff4dc');q(s*1.62,.88,.3,.17,.42,.17,'#8d7a62')}fuse(h);g.scale.setScalar(1.5);ran.add(g);return g};
[[[-4,-3.4],[3.6,-3],'#c9622f','#fff4e4'],[[4.4,-1],[-1,1.6],'#f3e6d0','#a5502c'],[[.4,5.2],[4.2,2.4],'#a8512a','#fff4e4'],[[-5,.4],[-.6,-1.2],'#d08a4e','#fff4e4']].forEach(([a,b,c,p],i)=>{const g=longhorn(c,p);let px=a[0],pz=a[1];tick((t,dt)=>{const u=(t*.035+i*.27)%1,sm=v=>v*v*(3-2*v),k=u<.3?0:u<.5?sm((u-.3)*5):u<.8?1:1-sm((u-.8)*5),x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,go=u>.3&&u<.5||u>.8,back=u>=.8||u<.3;
 g.position.set(x,1,z);const an=back?Math.atan2(a[0]-b[0],a[1]-b[1]):Math.atan2(b[0]-a[0],b[1]-a[1]);g.rotation.y=dt?turn(g.rotation.y,an,.04):an;g.L.forEach((l,j)=>l.rotation.x=go?Math.sin(t*5+(j===0||j===3?0:Math.PI))*.45:0);const eat=go?.05:.62+Math.sin(t*2.4+i)*.1;g.h.rotation.x+=(eat-g.h.rotation.x)*(dt?.05:1)})});
{const g=idle(ran,1.4,1,7,{top:'#2f5fb3',hat:'#c99a5b',leg:'#34507a',wave:1},.35);B(g,0,2.5,0,1.7,.1,1.6,'#c99a5b');B(g,0,2.72,0,.75,.35,.75,'#c99a5b')}
{const w=grp(ran,6,1,-6);for(const x of[-.6,.6])for(const z of[-.6,.6])B(w,x*.8,3.6,z*.8,.16,7.2,.16,'#8b97b0');for(const y of[2,4.2,6.4])B(w,0,y,0,1.1,.12,1.1,'#8b97b0');B(w,0,7.5,-.9,.12,.9,1.5,'#e2492f');fuse(w);const f=grp(w,0,7.5,.7);for(let i=0;i<6;i++){const m=B(f,Math.sin(i*Math.PI/3)*1,Math.cos(i*Math.PI/3)*1,0,.5,1.5,.1,i%2?'#ffffff':'#dfe5ee');m.rotation.z=-i*Math.PI/3}fuse(f);tick(t=>f.rotation.z=t*1.5)}
/* ski life: a chairlift and skiers carving down */
{const wire=grp(sc);for(const s of[0,1])for(let i=0;i<LIFT.length-1;i++){const[x,y,z]=LIFT[i],[,y2,z2]=LIFT[i+1],l=Math.hypot(y2-y,z2-z),m=B(wire,x+(s?4.5:-2.5),(y+y2)/2-.6,(z+z2)/2,.24,.24,l,'#1d2230');m.rotation.x=Math.atan2(y2-y,-(z2-z))*1}
 const pts=LIFT.map(p=>[p[2],p[1]]),at=k=>{const q=k*(pts.length-1),i=Math.min(pts.length-2,Math.floor(q)),f=q-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]};
 for(let i=0;i<12;i++){const g=grp(sc);B(g,0,-.8,-.5,.14,1.7,.14,'#1d2230');B(g,0,-1.75,0,2.3,.2,.9,'#ffc928');B(g,0,-1.25,-.45,2.3,.9,.16,'#ffc928');B(g,0,-.95,.55,2.3,.1,.1,'#1d2230');fuse(g);const ps=i%4===3?[]:[-.55,.55].map((q,n)=>{const p=person({skin:pick(SK,i,41+n),hair:HR[(i+n)%5],top:TP[(i*3+n*2)%8],hat:TP[(i+3+n)%8]});for(const l of p.L){B(l,0,-.76,.2,.2,.08,1.7,n?'#2f7dff':'#e2492f');fuse(l);l.rotation.x=-.9}p.scale.setScalar(.78);p.position.set(q,-2.15,-.05);g.add(p);return p});g.scale.setScalar(1.6);tick(t=>{const u=(t*.02+i/12)%1,up=u<.5,k=up?u*2:2-u*2,[z,y]=at(k);g.position.set(LX+(up?4.5:-2.5),y-.6,z);g.rotation.set(0,up?Math.PI:0,Math.sin(t*1.7+i)*.05);ps.forEach(p=>p.visible=up)})}
 for(let i=0;i<8;i++){const g=person({skin:pick(SK,i,51),hair:HR[i%5],top:TP[(i*3)%8],leg:pick(['#22304c','#5b4a6b','#1d2230'],i,3),hat:TP[(i*3+4)%8]});for(const x of[-.22,.22])B(g,x,.03,.15,.2,.1,2.1,i%2?'#e2492f':'#2f7dff');for(const x of[-.75,.75])B(g,x,.75,-.1,.07,1.4,.07,'#2c3444');g.scale.setScalar(1.12);g.A.forEach(a=>a.rotation.x=-.7);sc.add(g);let py=null,lx=0;const sp=.052+H(i,9)*.02,am=2.4+H(i,8)*2;tick((t,dt)=>{const u=(t*sp+i/8)%1,m=1.8+u*23,w=Math.sin(u*19+i)*am*Math.min(1,u*6),x=MX+DX*m+DZ*w,z=MZ+DZ*m-DX*w,y=top(Math.floor(x),Math.floor(z))+1,v=Math.cos(u*19+i);py=py===null||u<.02||!dt?y:py+(y-py)*Math.min(1,dt*9);g.position.set(x,py,z);g.rotation.set(0,Math.atan2(DX+DZ*v*.9,DZ-DX*v*.9),-v*.28);g.visible=u<.985;if(dt&&smoke&&u>.05&&u<.95&&Math.random()<dt*5)smoke(x,py+.2,z,R0(.8),.9,R0(.8),.3,'#ffffff',.6)})}}
/* two hikers on the PCT, with full packs and poles; a tent, a campfire and the trail sign */
{const mk=(o,pk,i)=>{const g=person(o);B(g,0,1.25,-.5,.86,1.15,.6,pk);B(g,0,1.95,-.5,.96,.32,.46,'#c9d2e2');B(g,0,.72,-.52,.9,.26,.36,'#ffe14a');fuse(g);for(const a of g.A){B(a,0,-.62,.7,.09,1.6,.09,'#2c3444');B(a,0,-.5,.35,.2,.2,.6,o.skin);fuse(a)}g.scale.setScalar(1.7);sc.add(g);g.y=null;tick((t,dt)=>{const T2=170,q=((t+52-i*4.6)%T2)/T2,up=q<.55?q/.55:q<.62?1:q<.97?1-(q-.62)/.35:0,mv=q<.55||q>.62&&q<.97,s=q<.6?1:-1,[x,z]=ppos(up),[x2,z2]=ppos(Math.max(0,Math.min(1,up+.004*s))),h=(TRL[Math.floor(x)+','+Math.floor(z)]??ppos(up)[2])+1;g.y=g.y===null||!dt?h:g.y+(h-g.y)*Math.min(1,dt*7);g.position.set(x+.5,g.y,z+.5);if(mv){const a=Math.atan2(x2-x,z2-z);g.rotation.y=dt?turn(g.rotation.y,a,.1):a;pose(g,t*6+i,.6)}else{g.rotation.y=turn(g.rotation.y,.45,.05);g.L[0].rotation.x=g.L[1].rotation.x=0;g.A[0].rotation.x=-.3;g.A[1].rotation.x=-2.6+Math.sin(t*4+i)*.4}});return g};
 mk({skin:SK[0],hair:HR[1],top:'#ff5a4e',leg:'#c9a26a',hat:'#ffc928'},'#2f7dff',0);mk({skin:SK[1],hair:HR[0],long:1,top:'#19b38a',leg:'#34405c',hat:'#ffffff'},'#ff8a3d',1);
 /* the camper, on a ledge beside the trail */
 const cp=grp(sc,CX,CYL+1,CZ);cp.rotation.y=.35;const tn=grp(cp,-1.2,0,-2);for(let k=0;k<5;k++)B(tn,0,.3+k*.6,0,4.8-k*1,.6,4,k&1?'#ffb347':'#ff8a2b');B(tn,0,.9,2.03,1.3,1.8,.08,'#4b2a18');fuse(tn);
 const cf=grp(cp,.2,0,2.9);B(cf,0,.15,0,1.8,.3,.4,'#6d4527');B(cf,0,.15,0,.4,.3,1.8,'#6d4527');fuse(cf);const fl=B(cf,0,.9,0,.8,1.2,.8,'#ff8a2b',1),f2=B(cf,0,.8,0,.45,.8,.45,'#ffe08a',1);
 B(cp,2.9,.35,1.5,1.5,.7,1,'#8b5a34');const w=person({skin:SK[4],hair:HR[2],top:'#2f7dff',leg:'#34405c',hat:'#e8322b'});w.scale.setScalar(1.5);w.position.set(2.9,-.1,1.6);w.rotation.y=-.35;w.L.forEach(l=>l.rotation.x=-1.45);cp.add(w);const st=grp(w.A[0],0,-.6,.1);B(st,0,0,.7,.08,.08,1.5,'#6d4527');B(st,0,0,1.45,.28,.28,.3,'#ffffff');fuse(st);w.A[0].rotation.x=-1.2;
 tick((t,dt)=>{fl.scale.y=1.2+Math.sin(t*11)*.3;fl.rotation.y=t*2;f2.scale.y=.8+Math.cos(t*13)*.2;w.A[1].rotation.x=Math.sin(t*.5)>.2?-2.6+Math.sin(t*5)*.35:-.5;if(dt&&smoke&&Math.random()<dt*3)smoke(CX+1,CYL+4,CZ+2.6,R0(.2)+.3,1.6,R0(.2),.5,'#eef3f8',2.6)})}
/* it is always snowing on the ski mountain */
{const n=130,im=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:'#ffffff'}),n),o=new T.Object3D(),q=[];im.frustumCulled=false;for(let i=0;i<n;i++){const a=H(i,61)*6.283,m=Math.sqrt(H(i,62))*29;q.push([MX+3+Math.cos(a)*m,MZ+3+Math.sin(a)*m,H(i,63),3.4+H(i,64)*2.4,.32+H(i,65)*.34])}sc.add(im);
 tick(t=>{q.forEach(([x,z,p,v,k],i)=>{const X=x+Math.sin(t*.8+i)*1.4,Z=z+Math.cos(t*.6+i)*1.2,g=Math.max(0,top(Math.floor(X),Math.floor(Z)))+1,Hh=51-g,y=51-((p*Hh+t*v)%Hh);o.position.set(X,y,Z);o.rotation.set(t+i,t*.7+i,0);o.scale.setScalar(k);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true});
 const c=grp(sc,MX+2,53,MZ+2);[[0,0,0,15,3.4,10],[-9,-.6,1,9,2.6,8],[9,-.8,-1,10,2.8,8],[2,1.8,-1,9,2.6,7],[-4,.4,5,10,2.4,5]].forEach(b=>{const m=B(c,...b,'#e6edf5',1);m.material=new T.MeshLambertMaterial({color:'#ffffff',emissive:'#9fb2c6',emissiveIntensity:.35})});tick(t=>{c.position.x=MX+2+Math.sin(t*.12)*2.5})}
/* apres: music, dancing, a fire pit, a steaming hot tub, parasols and a string of lights */
{const D=grp(sc,-5,0,-2),Yd=9;const put=(x,z,o,f)=>{const g=add(D,x,Yd,z,o,f);g.scale.setScalar(1.15);return g};
 for(let i=0;i<7;i++)put([-20.6,-19.2,-21.8,-20,-18.4,-22.6,-18.9][i],[-25.2,-24.4,-23.9,-23.3,-25.7,-25,-23.2][i],{hat:TP[(i*3+2)%8],top:TP[(i*5)%8]},(g,t)=>{g.rotation.y=t*.7+i*1.3;g.A[0].rotation.x=-2.5+Math.sin(t*7+i)*.5;g.A[1].rotation.x=-2.5+Math.cos(t*7+i)*.5;g.L[0].rotation.x=Math.sin(t*7+i)*.35;g.L[1].rotation.x=-Math.sin(t*7+i)*.35;g.hop=Math.abs(Math.sin(t*3.5+i))*.22});
 put(-18,-28.6,{top:'#1d2230',hat:'#ffc928'},(g,t)=>{g.rotation.y=-.2;g.A[0].rotation.x=-1.1+Math.sin(t*7)*.2;g.A[1].rotation.x=-2.7+Math.sin(t*7)*.3});
 for(const x of[-19.6,-16.6]){B(D,x,10,-28,.9,2,.9,'#1d2230');B(D,x,10.4,-27.5,.55,.55,.1,'#8b97b0');B(D,x,9.6,-27.5,.65,.65,.1,'#8b97b0')}
 B(D,-26,9.5,-24.3,2.9,1.1,2.9,'#7a4e2d');B(D,-26,10,-24.3,2.4,.2,2.4,'#59d0ff');for(const[x,z,i]of[[-26.7,-24.9,1],[-25.4,-24.6,3],[-26.2,-23.6,6]]){const h=person({skin:SK[i%5],hair:HR[i%5],hat:TP[i]});h.position.set(x,8.75,z);h.rotation.y=i;D.add(h)}
 for(const[x,z,c]of[[-23.6,-22.9,'#ff5a4e'],[-20.9,-28.6,'#ffc928']]){B(D,x,10.4,z,.14,2.8,.14,'#fff');B(D,x,11.9,z,2.6,.3,2.6,c);B(D,x,12.2,z,1.5,.3,1.5,'#fff')}
 B(D,-22.9,9.2,-24.6,1.3,.4,1.3,'#7f8595');const f1=B(D,-22.9,9.9,-24.6,.8,1.1,.8,'#ff8a2b',1),f2=B(D,-22.9,9.8,-24.6,.45,.8,.45,'#ffe08a',1);tick(t=>{f1.scale.y=1+Math.sin(t*11)*.25;f1.rotation.y=t*2;f2.scale.y=.8+Math.cos(t*13)*.2});
 for(const x of[-27.2,-17.2])B(D,x,11.2,-22,.2,4.6,.2,'#7a4e2d');const bl=[];for(let i=0;i<13;i++){const u=i/12;bl.push(B(D,-27.2+u*10,13.4-Math.sin(u*Math.PI)*1.1,-22,.34,.34,.34,'#ffe08a',1))}
 for(let i=0;i<6;i++)B(D,-23.8+i*.55,10.1,-31+4.3,.16,2.4,.12,TP[i]);fuse(D);
 const c2=['#ff3d6e','#ffc928','#19d3a2','#4cc3ff'];let l=-9;tick((t,dt)=>{if(Math.abs(t-l)>.35){l=t;const q=Math.floor(t/.35);bl.forEach((m,i)=>m.material=M(c2[(i+q)%4],1))}if(dt&&smoke){if(Math.random()<dt*5)smoke(-31+R0(1),10.4,-26.3+R0(1),R0(.3),1.3,R0(.3),.45,'#ffffff',1.8);if(Math.random()<dt*2)smoke(-26.5,17.4,-30.5,R0(.2)+.4,1.4,R0(.2),.6,'#eef3f8',2.6)}})}
/* naval academy life: midshipmen marching in step */
{const rt2=route(RC(-4.6,4,4.6,5.6)),row=[];for(let i=0;i<9;i++){const g=person({skin:pick(SK,i,31),hair:pick(HR,i,32),top:'#ffffff',leg:'#ffffff',hat:'#ffffff'});nav.add(g);row.push(g)}tick(t=>row.forEach((g,i)=>{const[x,z,a]=rt2(t*1.5+i*1.45);g.position.set(x,1,z);g.rotation.y=turn(g.rotation.y,a,.15);pose(g,t*7,.75)}))}
idle(nav,-6.4,1,2.4,{hat:'#fff',top:'#22304c',wave:1},.6);
/* compute life */
{const pts=[];for(let r=0;r<5;r++)for(let y=0;y<7;y++){for(let k=0;k<3;k++)pts.push([-8.65+r*4+k*.62,1.5+y,-.96,0]);for(let k=0;k<6;k++)for(const s of[0,1])pts.push([-9.02+r*4+s*2.04,1.5+y,-5.6+k*.8,1])}const im=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),pts.length),o=new T.Object3D(),c=new T.Color(),cs=['#38f2a0','#4cc3ff','#ffd23f','#1a2338'].map(x=>new T.Color(x));pts.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.scale.set(p[3]?.1:.4,.32,p[3]?.45:.1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cs[i%4])});im.frustumCulled=false;comp.add(im);let l=0;tick(t=>{if(t-l<.12)return;l=t;for(let k=0;k<60;k++)im.setColorAt(Math.floor(Math.random()*pts.length),cs[Math.floor(Math.random()*4)]);im.instanceColor.needsUpdate=true});
 for(let i=0;i<5;i++){const f=grp(comp,-8+i*4,14.2,-5);B(f,0,0,0,1.8,.16,.4,'#23304a');B(f,0,0,0,.4,.16,1.8,'#23304a');fuse(f);tick(t=>f.rotation.y=t*7)}
 const g2=grp(comp,18.5,16,-2.5),st=[];for(let i=0;i<9;i++){const m=B(g2,0,0,0,3,3,3,'#ffffff');m.castShadow=m.receiveShadow=false;st.push(m)}tick(t=>st.forEach((m,i)=>{const u=(t*.11+i/9)%1;m.position.set(Math.sin(i*3+t*.4)*1.4+u*4,u*13,Math.cos(i*2)*1.2);m.scale.setScalar(.01+Math.sin(u*Math.PI)*2.3)}));
 const r=grp(comp,9,1,9.5);B(r,0,.4,0,1.8,.8,1.8,'#23304a');const a=grp(r,0,.8,0);B(a,0,1.5,0,.7,3,.7,'#ff8a3d');const b=grp(a,0,3,0);B(b,1.4,0,0,2.8,.55,.55,'#ff8a3d');B(b,2.8,-.5,0,.3,1,.7,'#23304a');B(b,2.8,-1.2,0,1.1,.18,1.1,'#1e8f5f');tick(t=>{a.rotation.y=Math.sin(t*.8)*1.3;b.rotation.z=Math.sin(t*1.6)*.35+.15})}
walk(comp,RC(-9.5,1,9.5,3.6),{top:'#fff',leg:'#fff'});idle(comp,6.4,1,12.4,{top:'#fff',wave:1},.4);idle(comp,-5,1,1,{top:'#2f7dff'},2.6);
/* courts life */
{const j=person({skin:'#a8683f',hair:'#d8d2c8',robe:1,top:'#1d2230'});j.position.set(0,7,-9.6);cour.add(j);folk.push(j);j.hop=0;j.w=new T.Vector3(0,7,-51);const gv=grp(cour,1.3,10,-8.4);B(gv,0,.55,0,.12,1.1,.12,'#6d4527');B(gv,0,1.1,0,.35,.35,.8,'#6d4527');fuse(gv);tick(t=>{const u=(t*.8)%2;gv.rotation.z=u<.9?-.2:-Math.abs(Math.sin((u-.9)*8.6))*1.25;j.A[1].rotation.x=-1.4});
 for(let i=0;i<5;i++)idle(cour,-9.4,7,-10.4+i*1.2,{},1.57);for(const x of[-8,-6,5,7])idle(cour,x,6,-.9,{},Math.PI);idle(cour,-3.2,6,-6,{top:'#22304c',bag:1,wave:1},2.6);idle(cour,3.4,6,-6,{top:'#5b4a6b',bag:1},-2.6);
 const s=grp(cour,-11,1,11);B(s,0,.3,0,2.6,.6,1.8,'#d9a521');B(s,0,3.6,0,.45,6.4,.45,'#ffc928');fuse(s);const b=grp(s,0,6.8,0);B(b,0,0,0,7,.35,.35,'#ffc928');B(b,0,.4,0,.8,.8,.8,'#ffc928');fuse(b);const pn=[-3.3,3.3].map((x,i)=>{const p=grp(b,x,0,0);for(const k of[-.7,.7])B(p,k,-1.3,0,.08,2.6,.08,'#d9a521');B(p,0,-2.6,0,2.2,.25,1.8,'#ffc928');B(p,0,-2.1,0,.9,.8,.9,i?'#ff5a4e':'#2f7dff');return fuse(p)});tick(t=>{const a=Math.sin(t*.9)*.2;b.rotation.z=a;pn.forEach(p=>p.rotation.z=-a)})}
walk(cour,RC(-15,10,14,16),{top:'#22304c',bag:1});walk(cour,RC(-15,10,14,16),{top:'#5b4a6b',bag:1},1.5,40);idle(cour,8,1,12,{},-1);
/* yale life */
walk(yale,RC(-13,3.4,13,9),{top:'#1f4e9e',bag:1});walk(yale,RC(-13,3.4,13,9),{top:'#1f4e9e'},1.5,34);walk(yale,RC(-13,3.4,13,9),{},1.9,55);idle(yale,-2,1,3,{top:'#1f4e9e',wave:1},.6);idle(yale,-7.5,1,1.4,{top:'#1f4e9e'},0);idle(yale,8.5,1,1.4,{},0);idle(yale,11.4,1,2,{robe:1},-1.6);
/* the rave: a crowd of 72, a DJ, a wall of light, beams, confetti */
const NE2=['#ff3da5','#19e3d0','#ffe14a','#7c5cff'];
{const BPM=2.05,V=new T.Vector3(),c=new T.Color(),o=new T.Object3D(),p=new T.Object3D();p.rotation.order='YXZ';
 const cw=17,ch=11,led=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),cw*ch);led.frustumCulled=false;for(let i=0;i<cw*ch;i++){o.position.set(-8+(i%cw),3.8+Math.floor(i/cw),-10.95);o.scale.set(.94,.94,.2);o.updateMatrix();led.setMatrixAt(i,o.matrix);led.setColorAt(i,c.set('#fff'))}rave.add(led);
 const CN=72,NE=['#19e3d0','#ff3da5','#ffe14a','#7c5cff','#5dff8f'],cr=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),CN*7),gl=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),CN),P=[];cr.frustumCulled=gl.frustumCulled=false;cr.castShadow=true;
 for(let i=0;i<CN;i++){P.push([-9.3+(i%12)*1.7+H(i,1)*.7-.35,-2.6+Math.floor(i/12)*2.35+H(i,2)*.9-.45,H(i,3),Math.PI+(H(i,4)-.5)*.9]);const sk=pick(SK,i,41),tp=pick([...TP,...NE],i,42),lg=pick(['#34405c','#1d2230','#5b8def','#f4f1ea'],i,43);[lg,lg,tp,sk,H(i,44)>.8?pick(NE,i):pick(HR,i,45),sk,sk].forEach((h,k)=>cr.setColorAt(i*7+k,c.set(h)));gl.setColorAt(i,c.set(NE[i%5]))}rave.add(cr,gl);
 const part=(im,n,x,y,z,w,h,d,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);o.updateMatrix();o.matrix.premultiply(p.matrix);im.setMatrixAt(n,o.matrix)};
 const D=grp(rave);B(D,0,3.9,-8,5,1.8,1.6,'#0f1120');for(const x of[-1.5,1.5])B(D,x,4.9,-8,1.2,.15,1.1,'#c9d2e2');B(D,0,5,-8,.8,.35,.9,'#282c40');fuse(D);const strip=B(D,0,3.9,-7.15,4.6,.5,.1,'#19e3d0',1);
 add(rave,0,3.1,-9.4,{top:'#ffffff',hat:'#ff3da5',skin:SK[1]},(g,t)=>{const b=Math.abs(Math.sin(t*Math.PI*BPM));g.position.x=Math.sin(t*.5)*.4;g.hop=b*.14;g.A[0].rotation.x=-1.1+b*.3;g.A[1].rotation.x=Math.sin(t*.4)>0?-2.8+b*.5:-1.1-b*.3}).scale.setScalar(1.35);
 const cones=[];for(const x of[-13.5,13.5])for(const y of[2,4,6,8]){const m=B(D,x,y,-4.95,1.5,1.5,.12,'#c9d2e2');m.keep=1;cones.push(m)}
 const cg=new T.CylinderGeometry(.12,1.25,1,10,1,true);cg.translate(0,-.5,0);const beams=[-9,-5.4,-1.8,1.8,5.4,9].map((x,i)=>{const m=new T.Mesh(cg,new T.MeshBasicMaterial({color:NE[i%5],transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}));m.position.set(x,15.9,-6.4);m.scale.set(1,19,1);rave.add(m);B(D,x,16,-6.4,1,.9,1,'#1d2030');return m});
 const ls=[];for(let i=0;i<8;i++){const g=grp(rave,(i<4?-10.5:10.5),17.2,-6.4),m=B(g,0,13,0,.16,26,.16,NE[i%4],1);m.material=new T.MeshBasicMaterial({color:NE[i%4],transparent:true,opacity:.75,depthWrite:false});ls.push(g)}
 const ball=grp(rave);['#ff3da5','#ffffff','#19e3d0'].forEach((h,i)=>{B(ball,(i-1)*.6,0,0,.6,i===1?1.8:1.5,i===1?1.8:1.5,h)});fuse(ball);
 for(const[x,z,h]of[[-6.5,6.5,'#ffe14a'],[5.8,4.2,'#19e3d0'],[1,9,'#ff3da5']]){const g=grp(rave,x,1,z);B(g,0,2.4,0,.14,4.8,.14,'#ffffff');const f=B(g,.95,4.2,0,1.8,1.2,.1,h);f.keep=1;tick(t=>{g.position.y=1+Math.abs(Math.sin(t*Math.PI*BPM))*.35;g.rotation.z=Math.sin(t*2+x)*.12;f.rotation.y=Math.sin(t*4+x)*.25})}
 fuse(D);let l=-9;tick((t,dt)=>{const bt=t*BPM,b=Math.abs(Math.sin(bt*Math.PI)),k=1-(bt%1);
  if(Math.abs(t-l)>.06){l=t;const md=Math.floor(bt/16)%3;for(let i=0;i<cw*ch;i++){const x=i%cw-8,y=Math.floor(i/cw)-5,d=Math.max(Math.abs(x)*.75,Math.abs(y));if(md===0)c.setHSL((((d*.07-t*.16)%1)+1)%1,.95,.36+.24*(.5+.5*Math.sin(d*1.5-t*5)));else if(md===1){const e=(.25+.75*Math.abs(Math.sin(t*2.3+x*1.7)*Math.cos(t*1.4+x*.6)))*ch;y+5<e?c.setHSL((.86-(y+5)*.045+1)%1,.95,.56):c.set('#17143a')}else c.setHSL((((x+y)*.035+t*.12)%1+1)%1,.95,(Math.floor(x+y+t*5+99)%4<2)?.56:.2);led.setColorAt(i,c)}led.instanceColor.needsUpdate=true}
  P.forEach(([x,z,q,ry],i)=>{const h=Math.pow(Math.abs(Math.sin((bt+q*.12)*Math.PI)),.8)*(.35+q*.75),up=Math.sin(t*.5+i*1.9)>-.55,sw=Math.sin(bt*Math.PI+i)*.22;p.position.set(x+Math.sin(t*.7+i)*.18,1+h,z);p.rotation.set(0,ry+Math.sin(t+i)*.25,sw*.35);p.scale.setScalar(1.12);p.updateMatrix();const n=i*7,ln=.36*h;
   part(cr,n,-.2,.36+ln*.2,0,.32,.72,.36,ln);part(cr,n+1,.2,.36,0,.32,.72,.36,-ln);part(cr,n+2,0,1.08,0,.78,.76,.46);part(cr,n+3,0,1.9,0,.86,.82,.8);part(cr,n+4,0,2.36,-.03,.94,.26,.92);const ay=up?1.95:1.15,az=up?.28+sw:.15;part(cr,n+5,-.62-(up?.12:0),ay,.05,.25,.85,.27,0,az);part(cr,n+6,.62+(up?.12:0),ay,.05,.25,.85,.27,0,up?-.28+sw:-.15);part(gl,i,.62+(up?.27+sw*-.4:.1),ay+(up?.62:-.5),.05,.16,.7,.16,0,up?-.28+sw:.4)});cr.instanceMatrix.needsUpdate=gl.instanceMatrix.needsUpdate=true;
  beams.forEach((m,i)=>{m.rotation.set(-.75+Math.sin(t*.9+i*.8)*.3,0,Math.sin(t*.7+i*1.1)*.5)});ls.forEach((g,i)=>{const e=i%4,s=i<4?-1:1;g.rotation.set(.35+Math.sin(t*.8+e*.5)*.4,0,-s*(.2+e*.24+Math.sin(t*.6)*.2))});
  cones.forEach(m=>{const z=1.35+k*k*.4;m.scale.set(z,z,.12)});strip.scale.x=2+b*2.6;const u=(t*.42)%2,a=u<1?u:2-u,f=(t*.84)%1;ball.position.set(-7+a*14,4.2+Math.sin(f*Math.PI)*4.5,2+Math.sin(t*.42)*4);ball.rotation.set(t*1.7,t,0);
  if(dt&&smoke){if(bt%16<1.4)for(const x of[-9,-3,3,9])if(Math.random()<dt*16)smoke(RX+x,4,RZ-5.6,R0(.6),9,R0(.5)+1.5,.95,'#ffffff',.9);if(bt%16<5&&Math.random()<dt*26)smoke(RX+R0(9),15+R0(2),RZ+1+R0(6),R0(1.2),-2.6,R0(1.2),.34,NE[Math.floor(Math.random()*5)],4.6)}})}
/* Ibiza around it: straw parasols and sunbeds, swimmers, and a white yacht at anchor */
{const D=grp(rave);for(const[x,z,a]of[[14.5,9.5,.2],[-14.5,10.5,-.3],[-1.5,16.4,.1],[-9.5,15,-.2]]){B(D,x,2.4,z,.18,3,.18,'#b98d56');B(D,x,3.7,z,3.4,.35,3.4,'#e3c07a');B(D,x,4.05,z,2.3,.35,2.3,'#d6ae62');B(D,x,4.4,z,1.1,.35,1.1,'#e3c07a');for(const q of[-1.2,1.2]){B(D,x+q,1.35,z+1.2,.95,.25,2.4,'#ffffff');B(D,x+q,1.65,z+.2,.95,.7,.25,'#ffffff')}}fuse(D);
 for(const[x,z,i]of[[13.3,10.9,0],[-13.3,11.9,2],[-.3,17.6,4],[-10.7,16.2,1]]){const p=person({skin:SK[i],hair:HR[i],top:pick(BG,i),leg:SK[i]});p.position.set(x,1.75,z+.9);p.rotation.set(-1.35,0,0);rave.add(p)}
 for(const[x,z,i]of[[14.4,-.6,1],[16.4,1.8,3],[14.8,3.2,0]]){const p=person({skin:SK[i],hair:HR[i],top:SK[i],leg:SK[i]});rave.add(p);tick(t=>{p.position.set(x+Math.sin(t*.5+i)*.4,.95+Math.sin(t*2+i)*.1,z);p.rotation.y=Math.sin(t*.4+i)*2;p.A[0].rotation.x=p.A[1].rotation.x=-1.6+Math.sin(t*3+i)*.6})}
 idle(rave,-11.2,1,6.4,{hat:'#ffffff',top:'#ffffff',wave:1},.6);
 const y=grp(rave,-7,0,29);y.rotation.order='YXZ';const w='#ffffff',gs='#22344f';B(y,0,.7,0,15,1.9,4.6,w);B(y,8,.9,0,2,1.5,3.2,w);B(y,9.4,1.1,0,1.2,1,1.6,w);B(y,0,.2,0,15.1,.4,4.7,'#2f7dff');B(y,-7.9,.1,0,1.6,.4,4,'#c98f57');B(y,-1.5,2.6,0,9,2,3.8,w);B(y,-1.3,2.8,0,9.1,.8,3.9,gs);B(y,-2.5,4.4,0,6,1.5,3.2,w);B(y,-2.2,4.5,0,5.9,.7,3.3,gs);B(y,-3,5.4,0,5.5,.25,3.8,w);B(y,-3,6.6,0,.25,2.4,.25,w);B(y,5.4,1.8,0,3,.25,2.4,'#ff7dbd');fuse(y);
 for(const[x,h,z,i]of[[5.2,1.75,.6,0],[-3,5.5,1,3],[6.6,1.7,-.8,2]]){const p=person({skin:SK[i],hair:HR[i],top:NE2[i]});p.position.set(x,h,z);y.add(p);tick(t=>{p.rotation.y=Math.sin(t+i)*.8+.4;p.A[0].rotation.x=p.A[1].rotation.x=-2.5+Math.sin(t*6+i)*.5})}
 tick(t=>{y.position.y=.15+Math.sin(t*.9)*.15;y.rotation.set(Math.sin(t*.8)*.025,.18,0)})}

/* the dive boat, divers and the animals around them, over a bright reef */
{const K=1.3,S=grp(sc,DVX,0,DVZ),bt=grp(S,0,0,-3);S.scale.setScalar(K);bt.rotation.order='YXZ';bt.scale.setScalar(.95);const W1='#ffffff',N1='#1f4e9e';
 B(bt,0,.1,0,11,1.5,4.2,W1);B(bt,0,-.5,0,10.6,.7,4,'#ff5a4e');B(bt,6,.35,0,1.6,1.2,3,W1);B(bt,7.1,.6,0,1,.8,1.6,W1);B(bt,-.6,.95,0,10,.2,3.7,'#d9a566');for(const z of[-2.05,2.05])B(bt,.4,1.3,z,10,.6,.2,N1);B(bt,-6.3,-.1,0,1.8,.3,3.6,'#d9a566');
 B(bt,2.6,2,0,3,2,2.8,W1);B(bt,2.6,2.3,0,3.06,.8,2.86,'#7fd3f7');B(bt,4.02,2.3,0,.3,.9,2.4,'#7fd3f7');for(const x of[-3.4,.4])for(const z of[-1.7,1.7])B(bt,x,2.6,z,.18,3.4,.18,'#c9d2e2');B(bt,.6,4.35,0,8.6,.25,4,N1);B(bt,.6,4.5,0,8,.12,3.4,W1);
 for(let i=0;i<5;i++){B(bt,-2.9+i*.75,1.7,-1.45,.45,1.4,.45,i&1?'#ffc928':'#19b38a');B(bt,-2.9+i*.75,2.5,-1.45,.2,.25,.2,'#4b515c')}
 B(bt,3.6,6.4,0,.16,4,.16,'#c9d2e2');B(bt,2.2,7.4,0,2.7,1.8,.1,'#e8322b');for(let i=0;i<7;i++)B(bt,1.05+i*.38,8.05-i*.21,0,.42,.42,.16,W1);fuse(bt);
 const cap=person({top:W1,hat:N1,skin:SK[1]});cap.position.set(-.6,1,.9);cap.rotation.y=.4;bt.add(cap);tick(t=>{bt.position.y=.25+Math.sin(t*1.1)*.16;bt.rotation.set(Math.sin(t*.9)*.03,-.28,Math.sin(t*.7)*.025);cap.A[1].rotation.x=-2.4+Math.sin(t*4)*.4});
 const suit=(c,i)=>{const g=person({top:c,leg:'#1d2438',skin:SK[i%5],hair:HR[i%5],hat:c});B(g,0,1.15,-.45,.5,1,.45,'#ffe14a');B(g,0,1.95,.44,.7,.36,.14,'#7fe3ff');B(g,0,1.65,.46,.26,.18,.16,'#14141a');fuse(g);for(const q of g.L){B(q,0,-.78,.28,.42,.14,1,c);fuse(q)}g.rotation.order='YXZ';S.add(g);return g};
 const bub=(g,t,dt,e)=>{if(dt&&smoke&&Math.sin(t*1.6+e)>.2&&Math.random()<dt*9)smoke(DVX+g.position.x*K+R0(.3),g.position.y*K+1,DVZ+g.position.z*K+R0(.3),R0(.25),1.9,R0(.25),.3+Math.random()*.25,'#ffffff',Math.max(.3,-g.position.y/1.9))};
 [['#ff8a2b',4.6,2.9,-1.7,.24,0],['#ff3d7f',4.6,2.9,-1.9,.24,2.1],['#ffe14a',4.6,2.9,-1.5,.24,4.2]].forEach(([c,a,b,y,w,e],i)=>{const g=suit(c,i),q=u=>[Math.cos(u)*a,7+Math.sin(u)*b];g.scale.setScalar(1.7);tick((t,dt)=>{const u=t*w+e,[x,z]=q(u),[x2,z2]=q(u+.05*Math.sign(w));g.position.set(x,y+Math.sin(t*.8+e)*.5,z);g.rotation.set(1.12,Math.atan2(x2-x,z2-z),0);pose(g,t*5+e,.45);g.A[0].rotation.x=g.A[1].rotation.x=-.35;bub(g,t,dt,e)})});
 {const g=suit('#ff8a3d',4);g.scale.setScalar(1.25);tick((t,dt)=>{const u=t%11,f=-Math.cos(.28);let x=-6.3,y=.15,z=-4.8,rx=0;if(u<4){g.A[1].rotation.x=-Math.max(0,Math.sin(t*5))*2.6}else if(u<5.1){const k=u-4;x-=k*2.6;y+=Math.sin(k*2.6)*1.7-k*k*1.6;z+=k*.6;rx=k*.5;g.L[0].rotation.x=-.8}else{const k=Math.min(1,(u-5.1)/1.4),m=u-5.1;x=-9.1+m*1.1;y=-1.5-k*1.3;z=-4.2+m*1.25;rx=1.2*k;pose(g,t*6,.5)}g.position.set(x,y,z);g.rotation.set(rx,u<5.1?-1.9:.75,0);g.scale.setScalar(u>10?1.25*(11-u):u<.6?1.25*Math.min(1,u/.6):1.25);if(u>5.1&&u<10)bub(g,t,dt,1);if(dt&&smoke&&u>5&&u<5.35&&Math.random()<dt*70)smoke(DVX+x*K+R0(1),.2,DVZ+z*K+R0(1),R0(2.4),3.4,R0(2.4),.5,'#ffffff',.7)})}
 const orb=(g,cx,cz,a,b,y,w,e,f)=>tick(t=>{const u=t*w+e,s=Math.sign(w),x=cx+Math.cos(u)*a,z=cz+Math.sin(u)*b;g.position.set(x,y+Math.sin(t*.9+e)*.35,z);g.rotation.y=Math.atan2(-Math.sin(u)*a*s,Math.cos(u)*b*s);f&&f(t)});
 /* turtles */
 for(const[a,b,y,w,e,k]of[[10.5,7,-1.7,.16,1,1.05],[10.5,7.4,-2.4,.16,3.6,.85]]){const g=grp(S);B(g,0,.1,0,2.2,.7,2.7,'#3f8f4f');B(g,0,.5,0,1.5,.4,1.9,'#5cb565');B(g,0,-.3,0,1.9,.25,2.3,'#f0dca0');B(g,0,.1,1.8,.8,.65,.9,'#a9cf6a');for(const x of[-.41,.41])B(g,x,.22,2,.04,.18,.18,'#14141a');for(const x of[-1,1])B(g,x,0,-1.4,.7,.2,.7,'#a9cf6a');fuse(g);const w1=[-1,1].map(q=>{const p=grp(g,q*1,0,.8);B(p,q*.9,0,-.1,1.8,.2,.8,'#a9cf6a');return p});g.scale.setScalar(k);orb(g,0,7,a,b,y,w,e,t=>{w1[0].rotation.z=Math.sin(t*2.2+e)*.5;w1[1].rotation.z=-Math.sin(t*2.2+e)*.5})}
 /* manta ray */
 {const g=grp(S);B(g,0,0,0,2.4,.6,3,'#2f3f66');B(g,0,-.25,.1,2,.3,2.6,'#e8eef8');for(const x of[-.8,.8])B(g,x,0,1.9,.35,.35,1,'#2f3f66');B(g,0,.05,-3,.18,.18,3.4,'#2f3f66');fuse(g);const wg=[-1,1].map(s=>{const p=grp(g,s*1.1,0,0);B(p,s*.8,0,-.1,1.6,.4,2.3,'#3a4c7a');B(p,s*2,0,-.4,1,.3,1.3,'#3a4c7a');return fuse(p)});g.scale.setScalar(1.15);orb(g,0,7,10.5,7.4,-3,.16,5.2,t=>{const a=Math.sin(t*1.7)*.42;wg[0].rotation.z=-a;wg[1].rotation.z=a})}
 /* reef shark */
 {const g=grp(S);B(g,0,0,0,1.3,1.3,4.2,'#7f93ad');B(g,0,-.45,.2,1.2,.5,3.8,'#eef3f8');B(g,0,.05,2.5,1,.9,1.1,'#7f93ad');B(g,0,1,0,.22,1,.9,'#7f93ad');for(const x of[-1,1])B(g,x,-.3,.6,1.1,.18,.8,'#7f93ad');for(const x of[-.52,.52])B(g,x,.15,2.6,.05,.2,.2,'#14141a');fuse(g);const tl=grp(g,0,0,-2.1);B(tl,0,0,-.6,.7,.7,1.3,'#7f93ad');B(tl,0,.5,-1.5,.2,1.6,.7,'#7f93ad');fuse(tl);orb(g,3,7,11.5,10,-3.4,-.2,.5,t=>tl.rotation.y=Math.sin(t*3.4)*.4)}
 /* two dolphins, leaping */
 for(const e of[0,.55]){const g=grp(S);g.rotation.order='YXZ';B(g,0,0,0,1.2,1.2,3.4,'#5f8fc4');B(g,0,-.4,.2,1.05,.5,3,'#eaf3fb');B(g,0,-.05,2.1,.9,.8,1,'#5f8fc4');B(g,0,-.2,2.9,.45,.35,.8,'#5f8fc4');B(g,0,.85,-.2,.2,.7,.8,'#4d7bb0');for(const x of[-.8,.8])B(g,x,-.3,.7,.8,.16,.6,'#4d7bb0');B(g,0,.05,-2,.6,.5,1,'#5f8fc4');B(g,0,.05,-2.7,2,.18,.8,'#4d7bb0');for(const x of[-.47,.47])B(g,x,.12,2.2,.05,.18,.18,'#14141a');fuse(g);tick((t,dt)=>{const u=t*.3+e*5,x=3.5+Math.cos(u)*12,z=8+Math.sin(u)*10.5,h=(t*.3+e*.32)%1,j=h*Math.PI*2;g.position.set(x,Math.sin(j)*3.4-1.1,z);g.rotation.set(-Math.cos(j)*.75,Math.atan2(-Math.sin(u)*12,Math.cos(u)*10.5),0);if(dt&&smoke&&Math.abs(g.position.y)<.6&&Math.random()<dt*22)smoke(DVX+x*K+R0(.8),.2,DVZ+z*K+R0(.8),R0(1.6),2.6,R0(1.6),.4,'#ffffff',.6)})}
 /* clownfish school, jellyfish, an octopus on the reef */
 for(let i=0;i<14;i++){const g=grp(S);B(g,0,0,0,.4,.8,1.3,'#ff8a2b');B(g,0,0,.2,.43,.84,.22,'#ffffff');B(g,0,0,-.8,.2,.7,.4,i%3?'#ff8a2b':'#ffe14a');fuse(g);g.scale.setScalar(.7+H(i,51)*.35);orb(g,2.5+H(i,52)*3,5.5+H(i,53)*2.4,4.2+H(i,54)*1.6,3+H(i,55)*1.4,-1.7-H(i,56)*2.4,.5,i*.16+Math.floor(i/7)*3)}
 for(let i=0;i<4;i++){const g=grp(S,[-9.5,-7,9.5,11][i],-3,[3,12.5,13,1][i]),c=['#ff9fd0','#c9a2ff','#ffb3a0','#9fd8ff'][i];B(g,0,0,0,1.5,.8,1.5,c);B(g,0,.5,0,1,.4,1,c);for(const[x,z]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])B(g,x,-1.1,z,.18,1.6,.18,'#ffffff');fuse(g);tick(t=>{const q=Math.sin(t*1.8+i*2);g.position.y=-2.6+Math.sin(t*.5+i*2)*.9;g.scale.set(1+q*.12,1-q*.14,1+q*.12)})}
 const ry=-7/K+1.4;{const g=grp(S,8.4,ry,4.6);B(g,0,1.4,0,1.8,2,1.8,'#e8557a');for(const x of[-.45,.45]){B(g,x,1.2,.92,.4,.45,.08,'#ffffff');B(g,x,1.2,.98,.18,.25,.06,'#14141a')}fuse(g);const ar=[];for(let i=0;i<8;i++){const p=grp(g,0,.4,0);p.rotation.y=i*Math.PI/4;const q=grp(p,.7,0,0);B(q,.8,-.1,0,1.8,.4,.45,'#d9436a');B(q,1.9,.15,0,.6,.6,.4,'#ff8fae');fuse(q);ar.push(q)}tick(t=>ar.forEach((q,i)=>q.rotation.z=Math.sin(t*1.8+i)*.28))}}
/* sea life */
for(let i=0;i<46;i++){const g=grp(sc),c=pick(['#ff8a3d','#ffc928','#ff5a8a','#7ee0a1','#fff'],i);B(g,0,0,0,.35,.7,1.3,c);B(g,0,0,-.85,.2,.8,.4,c);B(g,.19,.12,.35,.04,.14,.14,'#14141a');B(g,-.19,.12,.35,.04,.14,.14,'#14141a');fuse(g);g.scale.setScalar(.6+H(i,3)*.9);const R=74+H(i,6)*22,y=-3-H(i,5)*7,d=i%2?1:-1,a0=H(i,9)*6.28,s=(1.4+H(i,8)*2.2)/R;tick(t=>{const a=a0+t*s*d;g.position.set(Math.cos(a)*R,y+Math.sin(t+i)*.6,Math.sin(a)*R);g.rotation.y=-a+(d>0?0:Math.PI)+Math.sin(t*9+i)*.18})}
{const b=grp(sc);B(b,0,0,0,4,4,11,'#4f78c4');B(b,0,-1.7,1,3.6,.9,9,'#dfeaff');B(b,0,.4,-7,1.8,1.8,4,'#4f78c4');for(const s of[-2.02,2.02])B(b,s,-.2,4.2,.06,.5,.4,'#14141a');for(const s of[-2.6,2.6])B(b,s,-1.6,.5,2,.4,2,'#3f64a8');fuse(b);const tl=B(b,0,.8,-9.4,5,.6,1.4,'#4f78c4');b.rotation.order='YXZ';tick(t=>{const a=t*.04+2.6;b.position.set(Math.cos(a)*134,-3.4+Math.sin(t*.5)*2.6,Math.sin(a)*134);b.rotation.set(-Math.cos(t*.5)*.14,-a,0);tl.rotation.x=Math.sin(t*2)*.4})}
for(let i=0;i<3;i++){const v=grp(sc);B(v,0,-.2,0,2,1,5,'#c0392f');B(v,0,3.6,0,.2,7,.2,'#6d4527');B(v,0,3.6,-1.1,.15,4.6,1.9,'#fff');B(v,0,2.8,.9,.15,3,1.4,CC[i+1]);fuse(v);tick(t=>{const a=t*.02+i*2.1+.4,R=119+i*4;v.position.set(Math.cos(a)*R,Math.sin(t+i)*.15,Math.sin(a)*R);v.rotation.set(0,-a,Math.sin(t*.9+i)*.06)})}
for(let i=0;i<8;i++){const g=grp(sc);B(g,0,0,0,.4,.3,1,'#fff');const w=[-1,1].map(s=>{const p=grp(g,s*.2,0,0);B(p,s*.6,0,0,1.2,.1,.5,'#e8eef5');return p});tick(t=>{const a=t*.13+i*.8,R=30+i*5;g.position.set(Math.cos(a)*R,27+Math.sin(t*.5+i)*3,20+Math.sin(a)*R);g.rotation.y=-a;w[0].rotation.z=Math.sin(t*7+i)*.6;w[1].rotation.z=-Math.sin(t*7+i)*.6})}
/* water, seabed, clouds */
const sg=new T.PlaneGeometry(1000,1000,170,170);sg.rotateX(-Math.PI/2);const sea=new T.Mesh(sg,new T.MeshLambertMaterial({color:'#38bdf0',transparent:true,opacity:1,vertexColors:true,flatShading:true,side:T.DoubleSide,depthWrite:false}));sea.position.y=-.1;sc.add(sea);const s0=sg.attributes.position.array.slice();{const a=[];for(let i=0;i<s0.length;i+=3){const k=Math.max(0,Math.min(1,(Math.hypot(s0[i]-DVX-1,s0[i+2]-DVZ-5)-13)/12));a.push(1,1,1,.2+.5*k*k*(3-2*k))}sg.setAttribute('color',new T.Float32BufferAttribute(a,4))}
const bed=new T.Mesh(new T.PlaneGeometry(1000,1000),M('#ecd498'));bed.rotation.x=-Math.PI/2;bed.position.y=-12.03;sc.add(bed);
/* the reef carries on past the block grid, out to the horizon */
{const q=[],cs=['#ff6f61','#ff9fb2','#7ee0a1','#b18cff'],E=440;for(let x=-E;x<E;x++)for(let z=-E;z<E;z++){if((x>=-O&&x<O&&z>=-O&&z<O)||x*x+z*z>E*E||H(x,z,5)<=.955)continue;const h=1+Math.floor(H(z,x)*4),c=pick(cs,x,z);q.push([x+.5,z+.5,Math.min(h,3),0,c]);if(h>3)q.push([x+1.5,z+.5,1,3,c])}
 const im=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),q.length),o=new T.Object3D(),c=new T.Color();q.forEach(([x,z,h,y,k],i)=>{o.position.set(x,-12+y+h/2,z);o.scale.set(1,h,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(k))});im.frustumCulled=false;sc.add(im)}
const clm=new T.MeshBasicMaterial({color:'#fff',fog:false});for(let i=0;i<22;i++){const g=grp(sc),y=10+H(i,2)*14,a=i*.9,R=165+H(i,3)*80;for(let k=0;k<4;k++){const m=B(g,k*5-7,H(i,k)*2,H(k,i)*4,6+H(k,i)*5,2.6+H(i,k+3)*2.6,7,'#fff',1);m.material=clm}tick(t=>{g.position.set(Math.cos(a+t*.004)*R,y,Math.sin(a+t*.004)*R);g.visible=!narrow||g.position.x*cam.position.x+g.position.z*cam.position.z<0})}
/* ---- submarine ---- */
const sub=grp(sc),SB='#34425f',S2='#26324b';sub.rotation.order='YXZ';B(sub,0,1.75,0,13,.6,3.4,SB);B(sub,0,-1.75,0,13,.6,3.4,'#c0392f');B(sub,-5.7,0,0,1.6,3.4,3.2,SB);B(sub,5.7,0,0,1.6,3.4,3.2,SB);B(sub,7,0,0,1.2,2.6,2.6,SB);B(sub,7.9,0,0,.8,1.6,1.6,SB);B(sub,-7,.1,0,1.4,2.4,2.4,SB);B(sub,-8.2,.1,0,1.4,1.4,1.4,S2);B(sub,-8.2,.1,0,1.1,5.2,.35,SB);B(sub,-8.2,.1,0,1.1,.35,5.2,SB);B(sub,1.4,3,0,3.4,2.2,1.6,SB);B(sub,1.4,3.2,0,.9,.35,4.4,S2);B(sub,1.9,4.9,0,.25,2.2,.25,S2);B(sub,2.15,5.9,0,.7,.4,.35,S2);B(sub,.9,4.6,0,.2,1.4,.2,S2);B(sub,-1.8,0,0,.2,2.9,2.8,'#8b97b0');B(sub,1.9,0,0,.2,2.9,2.8,'#8b97b0');B(sub,-3.4,-1.2,0,1.8,.5,1.4,'#8b97b0');B(sub,3.9,-.9,0,1.2,1,1,'#3f4d6e');fuse(sub);const core=B(sub,-3.4,-.2,0,1.3,1.8,1,'#7dffcb',1);B(sub,3.9,-.2,0,.9,.4,.8,'#38f2a0',1);B(sub,0,1.42,0,9.6,.06,2.8,'#ffe9b8',1);
{const gl=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.16,depthWrite:false}));gl.scale.set(9.8,2.9,3.3);sub.add(gl)}
const crew=[[-2.35,{top:'#22304c',hat:'#fff',skin:SK[2]}],[2.7,{top:'#22304c',hat:'#fff',skin:SK[0],hair:HR[2]}]].map(([x,o])=>{const p=person(o);p.position.set(x,-1.45,0);p.scale.setScalar(.95);sub.add(p);return p}),prop=grp(sub,-9.1,.1,0);B(prop,0,0,0,.2,3,.5,'#ffc928');B(prop,0,0,0,.2,.5,3,'#ffc928');fuse(prop);

/* now and then the submarine runs a torpedo at a practice raft, then sends up a pair of Tomahawks that fly off over the horizon */
{const CY=38,TX=-42,TZ=103,HIT=4.4,at0=t=>{const[a,q]=sp(t);return[Math.cos(a)*q,Math.sin(a)*q]};
 const raft=grp(sc,TX,0,TZ);B(raft,0,.2,0,6,.6,6,'#c98f57');for(const x of[-2.2,2.2])for(const z of[-2.2,2.2])B(raft,x,0,z,1.3,1,1.3,'#ff8a3d');B(raft,0,3.6,-.2,.4,6.4,.4,'#6d4527');for(const[q,h,d]of[[5,'#ffffff',.3],[3.7,'#e8322b',.42],[2.4,'#ffffff',.54],[1.1,'#e8322b',.66]])B(raft,0,4.6,0,q,q,d,h);fuse(raft);raft.rotation.y=.5;
 const tp=grp(sc);B(tp,0,0,0,.95,.95,5,'#2f8a57');B(tp,0,0,2.8,.8,.8,.8,'#ffc928');B(tp,0,0,-2.4,1.9,.18,.8,'#1d2230');B(tp,0,0,-2.4,.18,1.9,.8,'#1d2230');fuse(tp);
 const bits=[];for(let i=0;i<14;i++){const m=B(sc,0,-50,0,.7+H(i,91)*1.2,.4,.7+H(i,92)*1.4,['#c98f57','#ffffff','#e8322b','#ff8a3d'][i%4]);bits.push(m)}
 const col=[];for(let i=0;i<9;i++){const m=B(sc,0,-50,0,1,1,1,i%3?'#ffffff':'#dff4ff',1);col.push(m)}
 const ms=[0,1].map(()=>{const g=grp(sc);g.rotation.order='YXZ';B(g,0,0,0,.8,.8,4.6,'#eef2f6');B(g,0,0,2.6,.6,.6,.8,'#e8322b');B(g,0,0,.2,4,.14,.9,'#aab4c2');B(g,0,0,-2,1.9,.14,.7,'#aab4c2');B(g,0,.5,-2,.14,1,.7,'#aab4c2');fuse(g);g.f=B(g,0,0,-3.3,.6,.6,2,'#ffb02e',1);g.scale.setScalar(1.35);return g});
 tick((t,dt)=>{const u=((t-5)%CY+CY)%CY,t0=t-u,go=dt&&smoke;
  tp.visible=u<HIT;if(tp.visible){const[x0,z0]=at0(t0),P=k=>{const a=(1-k)*(1-k),b=2*k*(1-k),c=k*k;return[a*x0+b*2+c*TX,a*z0+b*106+c*TZ]},k=Math.pow(u/HIT,1.35),[x,z]=P(k),[x2,z2]=P(Math.min(1.02,k+.02));tp.position.set(x,.15,z);tp.rotation.y=Math.atan2(x2-x,z2-z);if(go)for(let i=0;i<2;i++)if(Math.random()<dt*42)smoke(x+R0(.7),.25,z+R0(.7),R0(.7),.25,R0(.7),.55+Math.random()*.4,'#ffffff',1.7)}
  const v=u-HIT;raft.visible=v<0||v>9;raft.position.y=(v>9?Math.min(0,(v-9)*1.6-4):0)+Math.sin(t*1.2)*.15;raft.rotation.z=Math.sin(t*.9)*.05;
  bits.forEach((m,i)=>{const a=i*2.4,s=4+H(i,93)*8,y=(13+H(i,94)*11)*v-14*v*v;m.visible=v>0&&y>-1.5;m.position.set(TX+Math.cos(a)*s*v,y,TZ+Math.sin(a)*s*v);m.rotation.set(v*5+i,v*4,i)});
  col.forEach((m,i)=>{const w=v-(i?.05:0),a=i*.785,q=i?2.2:0,h=w>0&&w<1.7?Math.sin(Math.min(1,w/1.7)*Math.PI)*(i?7+H(i,95)*6:17):0;m.visible=h>.05;m.scale.set(i?2:3,Math.max(.1,h),i?2:3);m.position.set(TX+Math.cos(a)*q*(1+w*.8),h/2-.2,TZ+Math.sin(a)*q*(1+w*.8))});
  if(go&&v>0&&v<.5)for(let i=0;i<3;i++)smoke(TX+R0(3),1,TZ+R0(3),R0(9),5+Math.random()*8,R0(9),.7+Math.random()*.7,pick(['#ffffff','#dff4ff','#ffb02e'],pn),1.2);
  ms.forEach((g,j)=>{const w=u-18-j*1.5;g.visible=w>0&&w<8;if(!g.visible)return;const[x0,z0]=at0(t0+18+j*1.5),Yp=w=>w<1.2?14*w*w-1:19.2+15*(1-Math.exp(-(w-1.2)*2.24)),Hp=w=>{const q=Math.max(0,w-1);return q<1.6?11*q*q:28.2+35.2*(q-1.6)},x=x0-Hp(w)*.78,y=Yp(w),z=z0+Hp(w)*.62+j*3,e=.03,hv=Hp(w+e)-Hp(w),vv=Yp(w+e)-Yp(w);g.position.set(x,y,z);g.rotation.set(-Math.atan2(vv,hv),Math.atan2(-.78,.62),0);g.scale.setScalar(1.35*Math.min(1,(8-w)));g.f.scale.z=1.6+Math.random()*1.2;
   if(go){if(w<.5)for(let i=0;i<2;i++)smoke(x0+R0(1.5),.4,z0+R0(1.5),R0(4),2+Math.random()*4,R0(4),.8,'#ffffff',1.1);if(Math.random()<dt*46)smoke(x+(w>1.3?4:0),y-(w<1.6?3.5:0),z,R0(.5),R0(.4),R0(.5),.75+Math.random()*.5,'#ffffff',1.9)}})})}
/* what Frank is building: a courthouse around a glowing core, laid block by block, over and over */
{const Q=[],W0='#fffdf7',W1='#e9e4d8',BL='#4cc3ff',q=(x,y,z,c)=>Q.push([x,y,z,c]),lay=(x0,x1,z0,z1,y,c)=>{const l=[];for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)l.push([x,y,z,typeof c==='function'?c(x,z):c]);l.sort((a,b)=>H(a[0],a[2],y)*3+a[2]*.6-H(b[0],b[2],y)*3-b[2]*.6);Q.push(...l)};
 lay(-6,4,-4,4,1,W1);lay(-5,3,-3,3,2,(x,z)=>x===-1||z===0||(Math.abs(x+1)===3&&Math.abs(z)<3)?BL:W0);
 for(let y=3;y<9;y++)for(const z of[-3,3])for(const x of[-5,-3,-1,1,3])if(!(z===3&&x===-1))q(x,y,z,W0);for(let y=3;y<9;y++)for(const x of[-5,3])q(x,y,0,W0);
 lay(-6,4,-4,4,9,(x,z)=>(x+z)&1?W0:W1);lay(-5,3,-4,4,10,W0);lay(-3,1,-4,4,11,W1);lay(-1,-1,-4,4,12,BL);
 const n=Q.length,im=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),n),o=new T.Object3D(),c=new T.Color();Q.forEach((p,i)=>im.setColorAt(i,c.set(p[3])));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;bld.add(im);
 const core=B(bld,-.5,5.5,.5,2.2,2.2,2.2,'#38f2c0',1),halo=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#7dffe0',transparent:true,opacity:.28,depthWrite:false}));bld.add(halo);halo.position.copy(core.position);
 const jib=grp(bld,7.5,22,-4.5);B(jib,0,.5,0,1.6,1.4,1.6,'#ffffff');B(jib,-6,.9,0,14,.6,.6,'#ffc928');B(jib,3.4,.9,0,5,.6,.6,'#ffc928');B(jib,5.2,.3,0,1.8,1.8,1.6,'#4b515c');B(jib,0,2.4,0,.5,3.2,.5,'#ffc928');fuse(jib);const ca=B(jib,-8,-4,0,.1,1,.1,'#2c3444'),ld=B(jib,-8,-8,0,1.3,1.3,1.3,BL);
 const RISE=64,HOLD=9,OUT=3,ALL=RISE+HOLD+OUT;tick(t=>{const u=(t+36)%ALL,done=u<RISE?u/RISE*n:n,gone=u>RISE+HOLD?(u-RISE-HOLD)/OUT:0;
  Q.forEach((p,i)=>{const k=Math.max(0,Math.min(1,(done-i)/5)),e=1-Math.pow(1-k,3),g=gone?Math.max(0,1-Math.max(0,gone*1.6-(1-p[1]/12)*.6)):1;o.position.set(p[0]+.5,p[1]+.5+(1-e)*7,p[2]+.5);o.scale.setScalar(k?Math.max(.001,Math.min(1,k*3)*Math.min(1,g)):.001);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true;
  const s=1+Math.sin(t*2.4)*.12;core.rotation.y=halo.rotation.y=t*.7;core.scale.setScalar(2*s);halo.scale.setScalar(3.1+Math.sin(t*2.4+.6)*.4);
  const v=(t*.22)%1,sw=v<.35?v/.35:v<.6?1:v<.95?1-(v-.6)/.35:0,m=sw*sw*(3-2*sw);jib.rotation.y=-1.25+m*1.5;const drop=v<.6?6+Math.sin(Math.min(1,Math.max(0,(v-.35)/.25))*Math.PI)*4:6;ca.scale.y=drop;ca.position.y=.6-drop/2;ld.position.y=.6-drop;ld.visible=v<.48});}
{const g=add(bld,-.5,1,8.2,{frank:1,hat:'#ffc928',top:'#ffffff',leg:'#22304c',skin:'#f0bf95',hair:'#17151a',long:0},(g,t)=>{g.rotation.y=.35+Math.sin(t*.7)*.2;g.A[1].rotation.z=Math.sin(t*.35)>-.3?2.5+Math.sin(t*8)*.35:0});g.scale.setScalar(1.25)}
walk(bld,[[-8,5],[5.6,5],[5.6,-5],[5.6,5]],{hat:'#ffc928',top:'#ff8a3d'});walk(bld,[[-7.4,5],[-7.4,-1],[-7.4,5],[4,5.4]],{hat:'#ffffff',top:'#ff8a3d'},1.4,9);idle(bld,7.5,1,1.5,{hat:'#ffc928',top:'#ff8a3d',wave:1},-.9);
/* drifting leaves and the wake */
const PN=480,pool=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),PN),ps=[],po=new T.Object3D(),pc=new T.Color();pool.frustumCulled=false;sc.add(pool);for(let i=0;i<PN;i++){ps.push({l:0});pool.setColorAt(i,pc.set('#fff'))}let pn=0;
const puff=(x,y,z,vx,vy,vz,s,c,l)=>{Object.assign(ps[pn],{x,y,z,vx,vy,vz,s,l});pool.setColorAt(pn,pc.set(c));pool.instanceColor.needsUpdate=true;pn=(pn+1)%PN},R=(a=1)=>(Math.random()-.5)*2*a;
smoke=puff;
/* signs: only places Frank has lived in or been at */
const tags=[['bld',()=>[14.5,16,31]],['hou',()=>[-17,24,30]],['nav',()=>[49,19,11]],['ny',()=>[9.5,45,-16.5]],['yale',()=>[33.5,24.5,-34]],['stan',()=>[-45,15,4]]].map(([q,f])=>({e:labels[q],f,v:new T.Vector3()}));
/* a slow, wandering camera. Drag turns the island; the page still scrolls. */
let W=1,Hh=1,narrow=false,turnBy=0,turnV=0,drag=null,time=0,T0=0,mx=0,my=0,sx=0,sy=0,seen=true,raf=0;
const size=()=>{W=host.clientWidth||1;Hh=host.clientHeight||1;narrow=W/Hh<1;re.setPixelRatio(Math.min(devicePixelRatio||1,narrow?1.75:2));re.setSize(W,Hh,false);cam.aspect=W/Hh;cam.fov=narrow?46:36;if(narrow)cam.setViewOffset(W,Hh,0,-Hh*.1,W,Hh);else cam.setViewOffset(W,Hh,-W*Math.min(.035,Math.max(0,(W/Hh-1)*.07)),-Hh*.02,W,Hh);cam.updateProjectionMatrix();if(still)draw(0)};
/* labels stay small; the one under the cursor (or the place it points at) opens up. On touch, a tap does it. */
let hx=-1,hy=-1,open=null;for(const k of['pointermove','pointerdown'])on(window,k,e=>{hx=e.clientX;hy=e.clientY;if(still)draw(0)});on(document.documentElement,'pointerleave',e=>{if(e.pointerType==='mouse'){hx=hy=-1;if(still)draw(0)}});
on(cv,'pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});on(cv,'pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/Hh-.5}if(drag!==null){turnV=(drag-e.clientX)*.004;turnBy+=turnV;drag=e.clientX;if(still)draw(0)}});for(const k of['pointerup','pointercancel'])on(cv,k,()=>drag=null);
const lerp=(a,b,k)=>a+(b-a)*k;const sp=t=>{const u=t*.055;return[1.17+.21*Math.sin(u),76+3*Math.cos(u)]};
function draw(dt){time+=dt;const t=still?14:time;
 const[a,r]=sp(t),[a2,r2]=sp(t+.5),x=Math.cos(a)*r,z=Math.sin(a)*r,dx=Math.cos(a2)*r2-x,dz=Math.sin(a2)*r2-z;sub.position.set(x,.5+Math.sin(t*1.1)*.2,z);sub.rotation.y=dt?turn(sub.rotation.y,Math.atan2(-dz,dx),.02):Math.atan2(-dz,dx);sub.rotation.z=Math.sin(t*.8)*.015;prop.rotation.x+=dt*9;core.scale.y=1.8+Math.sin(t*5)*.12;crew.forEach((c,i)=>{c.rotation.y=(i?1.2:-.8)+Math.sin(t+i)*.3;c.A[0].rotation.x=c.A[1].rotation.x=-1.1+Math.sin(t*3+i)*.25});
 for(const f of ticks)f(t,dt);
 if(dt){if(Math.random()<dt*9){const f=sub.rotation.y;puff(x-Math.cos(f)*9.5+R(.6),.3,z+Math.sin(f)*9.5+R(.6),R(.6),.3,R(.6),.4+Math.random()*.5,'#f2fbff',2.4)}if(Math.random()<dt*5)puff(33+R(16),10+Math.random()*4,-25+R(8),R(.8)-.6,-2,R(.8),.42,pick(AU,pn),4.8)}
 for(let i=0;i<PN;i++){const p=ps[i];if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;po.position.set(p.x,p.y,p.z);po.rotation.set(p.l*3,p.l*2,0);po.scale.setScalar(p.s*Math.min(1,Math.max(0,p.l*2)))}else po.scale.setScalar(0);po.updateMatrix();pool.setMatrixAt(i,po.matrix)}pool.instanceMatrix.needsUpdate=true;
 {const b=sg.attributes.position;for(let i=0;i<b.count;i++)b.array[i*3+1]=Math.sin(s0[i*3]*.35+t*1.3)*.2+Math.cos(s0[i*3+2]*.4+t)*.18;b.needsUpdate=true}
 if(drag===null){turnV*=.94;turnBy+=turnV}sx+=(mx-sx)*.04;sy+=(my-sy)*.04;
 const yaw=.43+Math.sin(t*.045)*.19+turnBy-sx*.12,pit=.56+Math.sin(t*.033+1)*.05+sy*.06,d=(narrow?Math.max(230,117/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)):262)+Math.sin(t*.05)*7;
 cam.position.set(Math.sin(yaw)*Math.cos(pit)*d,Math.sin(pit)*d,6+Math.cos(yaw)*Math.cos(pit)*d);if(narrow){cam.position.x-=4;cam.position.z+=3}cam.lookAt(narrow?-4:0,4,narrow?9:6);cam.updateMatrixWorld();
 const st=narrow?14:22,box=[];sc.fog.near=narrow?cam.position.length()+60:230;sc.fog.far=sc.fog.near+330;
 {const inn=(g,m)=>g.bx&&hx>g.bx.x-g.bx.w/2-m&&hx<g.bx.x+g.bx.w/2+m&&hy>g.bx.y-g.bx.h-m&&hy<g.bx.y+m,near=g=>g.bx?Math.hypot(hx-g.px,hy-g.py):1e9;let n=null;if(hx>=0&&drag===null||narrow){n=open&&inn(open,8)?open:tags.find(g=>inn(g,3));if(!n){n=tags.reduce((a,b)=>near(b)<near(a)?b:a);if(near(n)>(n===open?46:34))n=null}}
  if(n!==open){for(const g of[open,n])if(g)g.until=performance.now()+400;open?.e.classList.remove('big');n?.e.classList.add('big');open=n}}
 for(const g of tags){if(!g.w||g.W!==W||g.until>performance.now()){g.w=g.e.offsetWidth;g.h=g.e.offsetHeight;g.W=W}g.v.set(...g.f()).project(cam);const px=(g.v.x+1)/2*W;let y=(1-g.v.y)/2*Hh-st,x=Math.max(g.w/2+8,Math.min(W-g.w/2-8,px));const y0=y;for(const b of box)if(Math.abs(b.x-x)<(b.w+g.w)/2+6&&y>b.y-b.h-6&&y-g.h<b.y+6)y=b.y-b.h-8;
  g.p=lerp(g.p??y0-y,y0-y,.08);y=y0-g.p;g.bx={x,y,w:g.w,h:g.h};g.px=px;g.py=y0+st;box.push(g.bx);g.e.style.setProperty('--s',st+g.p+'px');g.e.style.setProperty('--x',Math.max(6,Math.min(g.w-6,px-x+g.w/2))+'px');g.e.style.transform=`translate(${(x-g.w/2).toFixed(1)}px,${(y-g.h).toFixed(1)}px)`}
 re.render(sc,cam)}
sky.set('#a9e4fb');sc.fog.color.copy(sky);sc.fog.near=230;sc.fog.far=560;sun.position.set(-51,87,53);sun.target.position.set(0,0,8);
const loop=ms=>{const dt=Math.max(0,Math.min(.05,(ms-T0)/1e3));T0=ms;draw(dt);raf=requestAnimationFrame(loop)};
on(window,'resize',size);size();draw(0);host.prepend(cv);
if(!still)raf=requestAnimationFrame(ms=>{T0=ms;loop(ms)});
return()=>{cancelAnimationFrame(raf);ac.abort();re.dispose();re.forceContextLoss();cv.remove()};
}
