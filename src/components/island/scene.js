import * as T from "three";

/**
 * The island on the home page: a block world built from code (no image or model files), drawn with three.js.
 * The land and buildings are one voxel grid turned into a mesh; the people, boats, rockets and animals are
 * small groups of boxes moved every frame by the functions in `ticks`.
 * mountIsland builds it inside `host`, keeps the `labels` pinned to their places, and returns { show, unmount }.
 * show(shot) flies the camera to a fixed spot or starts the aerial tour (see shots.ts); show(null) flies it back to the wandering home view.
 * Visitors who prefer reduced motion get one still frame. Throws if the browser has no WebGL.
 */
export function mountIsland(host, labels, shot = null, links = {}) {
const N=280,O=140,Y=72,OY=16,vox=new Uint16Array(N*N*Y),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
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
/* Newport Beach on the east shore; Oahu, its own island; and the near end of the Golden Gate */
const NX=97,NZ=5,npt=(x,z)=>Math.hypot((x-NX)/1.35,z-NZ)-10.5,OX=-36,OZ=104,
 /* Oahu's real coastline, clockwise from Kaena Point: Haleiwa, Kahuku, Kaneohe Bay, Mokapu, Makapuu, Diamond Head, Pearl Harbor, Barbers Point. Distance to it in blocks, below zero on land. */
 OAHU=[[-25.0,-7.8],[-17.9,-8.2],[-11.5,-9.9],[-7.9,-13.3],[-6.0,-16.3],[-1.2,-19.5],[3.6,-14.2],[7.5,-6.5],[10.3,-3.1],[10.3,2.4],[13.9,5.4],[15.9,1.6],[19.9,2.0],[18.3,5.8],[20.2,8.4],[21.4,12.2],[25.0,14.8],[21.0,19.2],[17.1,16.9],[12.7,19.9],[10.3,17.4],[7.5,15.7],[3.2,14.4],[2.1,10.5],[2.8,8.4],[0.0,7.8],[-3.2,8.4],[-1.6,11.0],[-0.2,14.4],[-3.6,15.0],[-11.1,15.9],[-12.7,12.2],[-14.7,8.8],[-17.9,3.7],[-21.4,0.3]],
 oahu=(x,z)=>{const u=x-OX,v=z-OZ;if(Math.abs(u)>46||Math.abs(v)>42)return Math.hypot(u,v)-30;let m=1e9,n=false;for(let i=0,j=OAHU.length-1;i<OAHU.length;j=i++){const[a,b]=OAHU[i],[c,d]=OAHU[j],e=c-a,f=d-b,k=Math.max(0,Math.min(1,((u-a)*e+(v-b)*f)/(e*e+f*f)));m=Math.min(m,Math.hypot(u-a-e*k,v-b-f*k));if(b>v!==d>v&&u<e*(v-b)/f+a)n=!n}return Math.max(n?-m:m,(3.3-Math.hypot(u+2.6,(v-9.8)*1.1))*3,(2.1-Math.hypot(u+1.6,(v-14)*.5))*3,(2.4-Math.hypot(u-13.6,v-3))*3)};
/* the Koolau range along the windward side and the Waianae range in the west, as ridge lines [x, z, height]; and Diamond Head's crater */
const RIDGE=[[[1,-13.5,5],[6,-5,10],[10,4.5,12],[15.5,9.5,8],[21,13,4]],[[-20,-4.5,6],[-15.5,0,11],[-12.5,8,6]]];
const koolau=(u,v)=>{let b=0;RIDGE.forEach((L,w)=>{for(let i=1;i<L.length;i++){const[a,c,h]=L[i-1],[d,e,h2]=L[i],k=Math.max(0,Math.min(1,((u-a)*(d-a)+(v-c)*(e-c))/((d-a)**2+(e-c)**2))),q=Math.hypot(u-a-(d-a)*k,v-c-(e-c)*k);b=Math.max(b,h+(h2-h)*k-q*(w?2:2.3)+Math.sin(u*1.7+v*.6)*.9+Math.sin(v*1.9)*.7)}});return Math.floor(b)},dhead=(u,v)=>{const q=Math.hypot(u-13.4,v-15.6);return q>4.4?0:q<1.7?1:Math.floor(5.4-Math.max(0,q-2.9)*2.2-Math.max(0,2.5-q)*2+(u-13.4)*.25-(v-15.6)*.2)};
const hills=(x,z)=>{if(oahu(x,z)<-1.2)return Math.max(0,koolau(x-OX,z-OZ),dhead(x-OX,z-OZ));return Math.max(0,Math.min(7,Math.floor(9.6-Math.hypot(x+71,z+19)*1.35)))};
const isl=(x,z)=>{const a=Math.atan2(z,x);return Math.hypot(x,z)-(64+Math.sin(a*3+1)*2.5+Math.sin(a*5)*1.8)},RX=-79,RZ=49,lobe=(x,z)=>{const a=Math.atan2(z-RZ,x-RX);return Math.hypot(x-RX,z-RZ)-(20.5+Math.sin(a*3+2)*1.1+Math.sin(a*5)*.7)},shore=(x,z)=>{return Math.min(npt(x,z),oahu(x,z),Math.hypot(x+71,z+19)-7.5,isl(x,z),lobe(x,z),-psm(x,z)/1.62-4,Math.hypot(x-MX,z-MZ)-30,Math.hypot((x-70)*.88,z-8)-14.5,Math.hypot(x+63,z+4)-11.5)},MX=-43,MZ=-40;
/* the coastline is the smooth shapes above, broken up with coves, points and ragged edges; calm keeps harbours and moorings clear */
const lump=(x,z,q,k)=>{const a=Math.floor(x/q),b=Math.floor(z/q),e=v=>v*v*(3-2*v),u=e(x/q-a),v=e(z/q-b),m=(p,r)=>H(a+p,b+r,k)*(p?u:1-u)*(r?v:1-v);return(m(0,0)+m(1,0)+m(0,1)+m(1,1))*2-1};
const calm=(x,z)=>x>14&&x<58&&z>18||x>-53&&x<-20&&z>56&&z<80||Math.abs(x)<7&&z>54||x>-65&&x<-46&&z>18&&z<68;
const EC=new Float32Array(N*N).fill(NaN),rough=(x,z)=>{const n=lump(x,z,10,31)*4.6+lump(x,z,4.5,32)*2.4+(H(x>>1,z>>1,33)-.5)*1.7+1.3,o=oahu(x,z)<16;return o?Math.max(-.7,Math.min(1.5,n*.4)):Math.max(-2.2,Math.min(calm(x,z)?.6:6,n))};
const edge=(x,z)=>{x=Math.floor(x);z=Math.floor(z);const i=(x+O)*N+z+O,ok=x>=-O&&x<O&&z>=-O&&z<O;if(ok&&EC[i]===EC[i])return EC[i];const d=shore(x,z),v=d>-9&&d<13?d-rough(x,z)*Math.min(1,(13-d)/6,(d+9)/4):d;if(ok)EC[i]=v;return v};
/* the ski mountain: a horn, shoulders and rocky ribs [x, z, height from its middle] over a low skirt. The groomed run, the lift line, the powder line and the deck keep the even slope they were built on. */
const CRAG=[[[10,-3,40],[13,-7,32],[14,-11,34],[17,-14,14],[19,-17,5]],[[10,-3,40],[15,1,25],[19,4,20],[23,6,6]],[[10,-3,40],[5,-2,33],[0,-1,30]],[[-3,-10,28],[-8,-10,31],[-12,-10,35],[-16,-9,22],[-20,-5,17],[-22,1,6]],[[-12,-10,35],[-11,-17,18],[-12,-23,4]],[[-16,-9,22],[-18,-15,12]],[[14,8,17],[21,11,4]]];
const MC=new Int16Array(N*N).fill(-1),mtn=(x,z)=>{const a=x-MX,b=z-MZ,m=Math.hypot(a,b);if(m>=28)return 0;const id=(x+O)*N+z+O;if(Number.isInteger(id)&&MC[id]>=0)return MC[id];
 const cone=Math.max(0,Math.min(30,(26-m)*1.24+(Math.sin(x*.5)*1.1+Math.cos(z*.45)*1.1)*Math.min(1,m/6)));let v=(23-m)*.8;
 for(const L of CRAG)for(let i=1;i<L.length;i++){const[p,q,h]=L[i-1],[c,d,g]=L[i],k=Math.max(0,Math.min(1,((a-p)*(c-p)+(b-q)*(d-q))/((c-p)**2+(d-q)**2)));v=Math.max(v,h+(g-h)*k-(Math.hypot(a-p-(c-p)*k,b-q-(d-q)*k,1.6)-1.2)*2.4)}
 v=Math.min(v+(H(x>>1,z>>1,77)-.5)*3.4+Math.sin(x*.9+z*.4)*.8,(28-m)*3.3);
 const e=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},lane=(u,w,q)=>a*u+b*w>-1?e(1-(Math.abs(a*w-b*u)-q)/3.5):0,k=Math.max(lane(.15,.989,6),lane(.42,-.908,3.5),b>-8?e(1-(Math.abs(a+6.5)-6.5)/2.5):0,e(1-(Math.hypot(a-17,b-16)-7)/4));
 return MC[id]=Math.max(0,Math.floor(v+(cone-v)*k))};
const cliff=(x,z)=>Math.hypot(x-MX,z-MZ)<28?top(x,z)-Math.min(top(x+1,z),top(x-1,z),top(x,z+1),top(x,z-1)):0;
const top=(x,z)=>{const d=edge(x,z);if(d>0)return Math.max(-13,Math.floor(-d*.62)+(d>20?Math.floor(Math.sin(x*.23)*1.4+Math.cos(z*.19)*1.4):0));const pm=pct(x,z);if(pm>0)return pm;const hl=hills(x,z);if(hl>0)return hl;return mtn(x,z)};
/* the submarine's patrol: a racetrack from (x,z) heading c,n for L blocks, two straight legs r either side joined by half circles. It lies along the water that stays on screen on the home page, with the seabed dredged and coral kept off it */
const SUB={x:10,z:84,c:.921,n:-.391,L:24,r:7.5,T:48},off=(x,z)=>{const u=x-SUB.x,v=z-SUB.z,a=u*SUB.c+v*SUB.n;return Math.hypot(a-Math.max(0,Math.min(SUB.L,a)),v*SUB.c-u*SUB.n)-SUB.r},inLane=(x,z)=>off(x,z)<6;
for(let x=-O;x<O;x++)for(let z=-O;z<O;z++){const d=edge(x,z),h=d>4?Math.min(top(x,z),Math.max(-12,Math.floor(-12+(off(x,z)-6)*2.5))):top(x,z);const cl=h>2?cliff(x,z):0;for(let y=Math.max(-OY,h-6-cl);y<=h;y++)set(x,y,z,oahu(x,z)<0&&h>0?(dhead(x-OX,z-OZ)===h?pick(y<4?['#7f9a4e','#8aa556']:['#b39a68','#a68c5c','#9a9a58'],x,y,z):pick((x*7+3)%5<2?['#2f7d3f','#2a7239']:['#4fae4c','#46a045','#5aba55'],x,y>>1,z)):oahu(x,z)<-1.7?pick(['#7cb955','#74b04e','#86c45e'],x,y,z):d>-2.6+lump(x,z,7,41)*2.8||lobe(x,z)<2||npt(x,z)<0||oahu(x,z)<0?pick(SAND,x,y,z):h>0&&pct(x,z)===h?(h>21+H(x>>1,z>>1,4)*3?pick(['#ffffff','#f3f8fc'],x,y,z):y===h&&(h<5||H(x>>1,z>>1,9)>.35+h*.035)?pick(['#5fa648','#6db551','#7a9a52'],x,y,z):pick(['#a9a49a','#9b968d','#b8b2a6','#8f8b86'],x,y>>1,z)):h>1+H(x>>1,z>>1,4)*3?(cl>2&&(y<h||cl>5)?pick(['#7d8494','#8a90a0','#747b8b','#959bab'],x,y>>1,z):h<20&&y<h&&H(x>>1,y,z>>1)>.8?pick(ROCK,x,y,z):pick(['#ffffff','#f6fafd','#eef5fb'],x,y,z)):h>2&&H(x,z,6)>.7?'#ffffff':y===h?pick(G,x,z):'#a8703f');
 if(d>14&&H(x,z,5)>.955&&!inLane(x,z)){const c=pick(['#ff6f61','#ff9fb2','#7ee0a1','#b18cff'],x,z),q=1+Math.floor(H(z,x)*4);for(let k=0;k<q;k++)set(x+(k>2?1:0),h+1+k,z,c)}}
const flat=(x,z,w,d,c)=>fill(x,0,z,w,1,d,c);
flat(-3,-33,6,91,ROAD);flat(-36,-3,74,6,ROAD);for(let z=-32;z<56;z+=4)if(Math.abs(z)>4)flat(0,z,1,2,'#ffd23f');for(let x=-34;x<36;x+=4)if(Math.abs(x)>4)flat(x,0,2,1,'#ffd23f');
for(const s of[-5,3]){flat(s,-24,2,21,WALK);flat(s,3,2,37,WALK)}for(const s of[-5,3]){flat(-36,s,33,2,WALK);flat(3,s,35,2,WALK)}for(let k=-3;k<3;k+=2){flat(k,-5,1,2,'#fff');flat(k,3,1,2,'#fff');flat(-5,k,2,1,'#fff');flat(3,k,2,1,'#fff')}
flat(5,-27,18,3,WALK);flat(26,5,3,30,WALK);flat(-19,-28,16,3,'#c49a62');
const tree=(x,z,h,cs,r=2,y=0)=>{fill(x,y+1,z,1,h,1,'#7a4e2d');for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)if(Math.hypot(i,j*1.1,k)<r+.35&&H(x+i,j,z+k)>.08)set(x+i,y+h+1+j,z+k,pick(cs,x+i,j,z+k))};
const palm=(x,z,h)=>{for(let y=1;y<=h;y++)set(x,y,z,y%2?'#b08a57':'#9c7848');for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){for(let r=1;r<4;r++)set(x+a*r,h+1-(r>2?1:0),z+b*r,'#3fae49');set(x+a,h+1,z+b,'#56c45c')}set(x,h+1,z,'#56c45c')};
const lamp=(x,z)=>{fill(x,1,z,1,5,1,'#2c3444');set(x,6,z,'#ffe9a0')},AU=['#ff8a2b','#ffb02e','#e8552d','#ffc94a'],dark=(c,k=.82)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
const CC=['#ff5a4e','#2f7dff','#ffc928','#19b38a','#ff8a3d','#ffffff'],crate=(x,y,z,c,w=6)=>{const e=dark(c);fill(x,y,z,w,3,3,i=>(i-x)%2?c:e)};
const DI=[],dist=(x,z,r=0)=>{ox=x;oz=z;rt=r;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r===1?Math.PI/2:r===3?-Math.PI/2:0;DI.push(g);return g};
/* ---- the Golden Gate Bridge, straight out from the west shore, in whole blocks ---- */
const fadeOut=[];
dist(-70,-19);{const OR=['#d8492f','#cf422a'],OD='#b23822',o=(x,y,z)=>pick(OR,x,y>>1,z),DK=8,TOP=25,T1=-13,T2=-41,END=-54,CUT=-43,mid=(T1+T2)/2;
 /* deck: a road between orange girders */
 for(let x=2;x>=CUT;x--){for(let z=-2;z<=2;z++)set(x,DK,z,z===0&&((x%4)+4)%4<2?'#ffd23f':ROAD);for(const z of[-3,3]){set(x,DK,z,o(x,DK,z));set(x,DK-1,z,x&1?OD:o(x,DK-1,z))}}
 /* towers: a pier in the water, two legs that thin out on the way up, and four cross-beams */
 for(const x of[T1,T2]){fill(x-2,-8,-6,5,9,13,'#cfc8ba');fill(x-1,1,-5,3,1,11,'#dcd6c9');for(const s of[-1,1]){const a=s<0?-4:3;fill(x-1,2,a,3,10,2,o);fill(x-1,12,a,2,7,2,o);fill(x-1,19,s*3,2,TOP-18,1,o)}for(const y of[4,13,17,21,24])fill(x-1,y,-2,2,y===13||y===24?2:1,5,(i,j,k)=>j===y?OD:o(i,j,k))}
 /* main cables, and the hangers down to the deck */
 const cab=x=>x>T1?DK+1+(TOP-DK-1)*Math.pow(Math.max(0,(2-x)/(2-T1)),1.4):x<T2?DK+1+(TOP-DK-1)*Math.pow(Math.max(0,(x-END)/(T2-END)),1.4):DK+2+(TOP-DK-2)*Math.pow((x-mid)/((T1-T2)/2),2);
 for(const z of[-3,3])for(let x=2;x>=CUT;x--){const y=Math.round(cab(x)),q=Math.round(cab(Math.max(END,x-1)));for(let j=Math.min(y,q+1);j<=Math.max(y,q-1);j++)set(x,j,z,o(x,j,z));if((x-T1)%4===0&&Math.abs(x-T1)>2&&Math.abs(x-T2)>2)for(let j=DK+1;j<y;j++)set(x,j,z,OD)}
 for(let x=CUT-1;x>=END;x--){const y=Math.round(cab(x)),q=Math.round(cab(Math.max(END,x-1))),p=[[DK,0,1,5,ROAD]];if(((x%4)+4)%4<2)p.push([DK+.05,0,1,1,'#ffd23f']);for(const z of[-3,3]){p.push([DK-1,z,2,1,OR[x&1]]);if(q>DK)p.push([Math.min(y,q+1),z,Math.abs(y-Math.min(y,q+1))+1,1,OR[0]]);if((x-T1)%4===0&&y>DK+1)p.push([DK+1,z,y-DK-1,1,OD])}fadeOut.push([x,p])}}
/* ---- city ---- */
const city=dist(0,0);
const tower=(x,z,w,h,d,c,win='#bfe6ff')=>{fill(x,1,z,w,h,d,c);const a=(i,y,k)=>set(i,y,k,H(i,y>>1,k)>.3?win:'#ffe08a');for(let y=4;y<h-1;y+=3)for(let q=0;q<2;q++){for(let i=x+1;i<x+w-1;i+=2){a(i,y+q,z);a(i,y+q,z+d-1)}for(let k=z+1;k<z+d-1;k+=2){a(x,y+q,k);a(x+w-1,y+q,k)}}fill(x+1,h+1,z+1,w-2,1,d-2,dark(c,.7))};
for(const[x,z]of[[5,-22],[5,5],[-24,5]])flat(x,z,19,18,'#cfcabf');
/* New York: the famous towers and a corner of the West Village */
const tank=(x,y,z)=>{for(const[a,b]of[[0,0],[2,0],[0,2],[2,2]])fill(x+a,y,z+b,1,1,1,'#3a3f4c');fill(x,y+1,z,3,2,3,'#a8693c');fill(x,y+3,z,3,1,3,'#6d4527');set(x+1,y+4,z+1,'#6d4527')};

/* across from the rocket, not part of New York: a coffee and matcha study shop, open at the front, with a reading patio and two giant cups on the roof */
{const WD=(x,y,z)=>pick(['#d9b184','#d2a878','#dfba90'],x,z>>2),CR=(x,y,z)=>pick(['#f6eedd','#f1e7d2'],x>>1,y,z>>1),OAK='#8a5a35',MT='#8fb65a',MD='#6f9a45';
 fill(-23,0,6,17,1,17,WD);fill(-22,1,6,15,6,8,(x,y,z)=>z===6||x===-22||x===-8?(y>1&&y<5&&(z===6?(x+22)%4>1:z>7&&z<12)?'#a9d4d8':CR(x,y,z)):0);
 fill(-21,1,7,13,4,1,(x,y)=>(x+21)%4===3?OAK:y===4&&H(x,y,1)>.6?0:pick(['#c8553d','#e0a43a','#3f7f8c','#f0e2c4','#6f9a45','#7a4a6a'],x,y,3));fill(-21,5,7,13,1,1,OAK);
 fill(-14,1,10,5,2,1,OAK);fill(-14,2,10,5,1,1,'#f3ead8');fill(-13,3,10,2,1,1,'#c9d0d6');set(-10,3,10,MT);for(const x of[-22,-15,-8])fill(x,1,13,1,5,1,OAK);
 fill(-22,6,6,15,1,8,OAK);fill(-23,7,5,17,1,10,MD);fill(-22,8,6,15,1,8,'#a3c76c');for(let x=-23;x<-6;x++)fill(x,6,14,1,1,2,x&1?'#ffffff':MT);
 for(const x of[-23,-7])for(const z of[15,19]){fill(x,1,z,1,1,3,'#b5734a');fill(x,2,z,1,1,3,(a,y,b)=>pick(['#4f9a4a','#64b356','#f2a7b5'],a,b,4))}
 /* a mug of coffee and a glass of iced matcha */
 fill(-20,9,8,4,4,4,'#fbf6ea');fill(-19,12,9,2,1,2,'#5b3420');fill(-16,9,9,1,3,2,'#fbf6ea');fill(-16,10,9,1,1,2,0);fill(-13,9,8,4,2,4,'#7fae4a');fill(-13,11,8,4,2,4,'#a9cf74');fill(-13,13,8,4,1,4,'#f4f7ea');fill(-11,14,10,1,3,1,'#ffffff')}
/* one storey-stack of a tower, centred on (x,z) and an odd number of blocks wide: stone piers with windows between them */
const tier=(x,z,w,d,y0,y1,st,gl,cap)=>{const a=w>>1,b=d>>1;for(let y=y0;y<=y1;y++)for(let i=-a;i<=a;i++)for(let k=-b;k<=b;k++){const e=Math.abs(i)===a,f=Math.abs(k)===b,n=e&&f?0:f?i+a:e?k+b:0;set(x+i,y,z+k,cap&&y===y1?cap:n%2&&y>y0&&y%5?(H(x+i,y>>1,z+k)>.13?gl:'#ffe08a'):pick(st,x+i,y>>1,z+k))}};
/* Two Manhattan West: only its core is in blocks, so the cursor finds it. The glass goes on with the city's moving parts, below. In front, a paved plaza with trees */
for(let y=1;y<40;y++)for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++){const m=Math.max(Math.abs(i),Math.abs(k)),n=Math.min(Math.abs(i),Math.abs(k));if(y<7?m<2:y<22?n<3:m<3)set(20+i,y,-18+k,y<7?'#fff3d6':'#5b93cc')}
flat(5,-13,19,9,(x,y,z)=>(x+z)&1?'#a9acb0':'#b5b8bb');for(const x of[7,13,23])tree(x,-6,3,['#6db84f','#7cc65c','#5aa845'],1);
/* the West Village: low brick and brownstone townhouses round a cobbled corner, with stoops, cornices, a fire escape, ivy, and a bistro on the end */
{const cob=['#a9a196','#9c948a','#b5ada1'],LT='#e9dcc4',IV=['#4f9a4a','#64b356','#3f8542'];
 fill(6,0,12,13,1,11,(x,y,z)=>pick(cob,x,z));
 /* one house: three blocks to a floor, pale lintels, a cornice; dr is the door's column on the south (f=0) or west (f=1) face */
 const house=(x,z,w,d,h,cs,cap,f,dr,col)=>{for(let y=1;y<=h;y++)for(let i=0;i<w;i++)for(let k=0;k<d;k++){const e=i===0||i===w-1,g=k===0||k===d-1,n=e&&g?0:g?i:e?k:0,c=n%2&&y>2&&y<h-1&&y%3!==2;set(x+i,y,z+k,y===h?(e||g?cap:'#57524d'):c?(H(x+i,y>>1,z+k)>.16?'#a9cfe0':'#ffe08a'):n%2&&y%3===2&&y>2&&y<h?LT:y===1?dark(cs[0],.8):pick(cs,x+i,y,z+k))}
  if(f)fill(x-1,h,z,1,1,d,cap);else fill(x,h,z+d,w,1,1,cap);
  const at=(o,y,q,c)=>f?set(x-o,y,z+dr+q,c):set(x+dr+q,y,z+d-1+o,c);if(dr<0)return;
  for(const y of[3,4])at(0,y,0,col);for(const q of[0,1]){at(1,1,q,LT);at(1,2,q,LT);at(2,1,q,LT)}};
 const RED=['#a5503c','#9b4937','#b05a44'],BR=['#7f4f3b','#764835','#8a5842'],CRM=['#e4d3b8','#dccaad','#ebdcc4'],PK=['#cf8f7d','#c78573','#d79b89'];
 house(6,6,5,6,11,RED,'#3f6b57',0,-1);house(11,6,5,6,14,BR,'#5a3a2c',0,1,'#1f6f6a');house(16,6,3,6,11,CRM,'#8a7a62',0,1,'#c0392f');
 house(19,6,5,6,11,RED,'#e9dcc4',0,-1);house(19,12,5,5,8,PK,'#f3e7d2',1,1,'#22304c');house(19,17,5,6,11,BR,'#5a3a2c',1,3,'#2f6b46');
 /* the bistro under the corner house: a glass front, a striped awning */
 fill(7,2,11,3,2,1,'#ffe3a1');fill(6,4,11,5,1,1,'#1f5a46');for(let i=6;i<11;i++)fill(i,5,12,1,1,2,i&1?'#ffffff':'#c0392f');
 /* ivy up the pink house */
 for(const[z,h]of[[12,7],[13,4],[14,6],[16,7]])for(let y=z===13?5:1;y<=h;y++)if(H(9,y,z)>.2)set(18,y,z,pick(IV,18,y,z));
 /* rooftops: a water tank, chimneys, a garden */
 tank(12,15,7);for(const[x,z,h]of[[6,6,11],[18,6,11],[23,16,8],[19,22,11],[23,6,11]])fill(x,h+1,z,1,2,1,'#8a4a3a');fill(20,12,8,3,1,3,(x,y,z)=>pick(IV,x,y,z));set(21,13,9,'#f2a7b5');
 /* street trees, window boxes, iron lamps */
 tree(16,20,5,['#6db84f','#7cc65c','#5aa845'],2);fill(6,1,21,6,1,1,'#7a4e2d');for(let x=6;x<12;x++)set(x,2,21,pick([...IV,'#f2a7b5'],x,2,21));}
/* the Dish, in the foothills above Stanford: dry golden hills, a paved loop round them, a few oaks. The telescope itself goes on with the moving parts, below */
const DISH=[-14.5,-13.5];for(let x=-24;x<-5;x++)for(let z=-22;z<-5;z++){const q=Math.hypot((x+.5-DISH[0])/9.5,(z+.5-DISH[1])/8.5),n=(H(x>>1,z>>1,71)-.5)*.14,road=Math.abs(q-.7)<.085,h=road?1:q<.7?Math.min(4,1+Math.round((.72-q-n)*6.4)):q+n<.98?1:0;
 for(let y=0;y<=h;y++)set(x,y,z,road&&y===h?pick(['#b9b4aa','#c3beb4'],x,z):pick(['#e6c56e','#dcb95f','#edd084','#d3ae55',y===h&&H(x,z,72)>.8?'#b9b25a':'#e2bf66'],x,y,z))}
for(const[x,z,h,q]of[[-23,-20,3,2],[-7,-21,3,2],[-23,-7,3,2],[-24,-14,2,1],[-7,-7,1,1],[-18,-17,1,1]])tree(x,z,h,['#5f7a35','#6d8a3e','#54702f'],q,(()=>{let y=6;while(y>0&&!get(x,y,z))y--;return y})());
[[-4,-20],[3,-14],[-4,12],[3,20],[-4,28],[3,34],[12,-4],[24,3],[-12,3],[-26,-4],[34,-4]].forEach(p=>lamp(...p));
/* ---- port ---- */
const port=dist(0,0);
flat(-20,39,45,20,(x,y,z)=>pick(['#bfc3ca','#b6bac2'],x>>1,z>>1));flat(-3,39,6,20,ROAD);fill(-20,-9,58,45,9,1,'#8f95a1');
fill(-3,0,59,6,1,13,(x,y,z)=>z%2?'#b07a45':'#a06c3a');for(const x of[-3,2])for(const z of[62,66,70])fill(x,-9,z,1,11,1,'#7a4e2d');
/* the container crane on its own quay, west of the ranch */
fill(-46,-9,49,12,9,12,'#8f95a1');fill(-46,1,49,12,30,12,0);flat(-46,49,12,12,(x,y,z)=>x===-46||z===60?'#ffc928':pick(['#bfc3ca','#b6bac2'],x>>1,z>>1));
for(const x of[-45,-36])for(const z of[51,59])fill(x,1,z,1,17,1,'#ff7a2e');for(const z of[51,59])fill(-45,17,z,10,1,1,'#ff7a2e');for(const x of[-42,-39])fill(x,18,49,1,1,28,'#ff7a2e');fill(-42,19,54,4,5,2,'#ff7a2e');for(let i=0;i<5;i++)fill(-41,23-i,56+i*4,2,1,4,'#ffb07a');
/* ---- stanford ---- */
const stan=dist(-44,6,1);
flat(-17,-14,34,26,'#e7cf9f');flat(-9,-6,19,14,(x,y,z)=>Math.abs(z-1)<1||Math.abs(x-.5)<1.6?'#e9dcc2':pick(G,x,z));
/* Stanford GSB: cream walls, terracotta-edged roofs carrying solar panels, a round hall in the courtyard */
const gsb=(x,z,w,d,h)=>{const x2=x+w-1,z2=z+d-1;fill(x,1,z,w,h,d,(i,y,k)=>{const side=i===x||i===x2?k-z:i-x,n=i===x||i===x2?d:w,e=side===0||side===n-1;return y<3?(e||side%3===0?'#cdb48a':'#54708a'):y===5?'#d9c49c':!e&&side%3&&y!==h?'#4f7391':'#f1e2c4'});
 fill(x-1,h+1,z-1,w+2,1,d+2,(i,y,k)=>(i+k)%2?'#cf6a48':'#c25d3d');fill(x,h+2,z,w,1,d,(i,y,k)=>i===x||i===x2||k===z||k===z2?'#d97a56':'#f3f4f5');if(w>4&&d>4)fill(x+1,h+3,z+1,w-2,1,d-2,(i,y,k)=>((w>d?i-x:k-z)%4===0)?'#eef1f4':((w>d?k-z:i-x)%2?'#24406e':'#2f5590'))};
gsb(-16,-13,13,6,7);gsb(3,-13,13,6,7);fill(-3,4,-12,6,1,4,'#e2cfa9');gsb(-16,-5,6,13,6);gsb(11,-5,6,13,6);
for(let i=-5;i<6;i++)for(let k=-5;k<6;k++){const d=Math.hypot(i,k);if(d<4.6){fill(i,1,k+1,1,5,1,(x,y)=>d>3.6?(y>1&&y<4&&(i+k)&1?'#4f7391':'#e9d6b0'):'#e9d6b0');set(i,6,k+1,d>3.7?'#d3c09a':i%2?'#24406e':'#7fa3cf')}}
[[-12,9,8],[12,9,8],[-16,9,7],[16,9,7]].forEach(p=>palm(...p));/* the round hall's door, red banners, flower beds and a low sign beside the path */fill(-1,1,6,3,4,1,(x,y)=>x===0&&y<4?'#54708a':y===4?'#d9c49c':'#7fb4d8');for(const x of[-3,3])fill(x,1,5,1,5,1,'#b3202c');for(const s of[-11,6])for(let x=0;x<5;x++)set(s+x,1,8,pick(['#ff5a4e','#ffc928','#3f9f4a','#3f9f4a'],x,s));fill(1,1,10,8,1,1,'#ecd9b4');for(const[x,z]of[[-8,-5],[8,-5]])tree(x,z,3,G,1);
/* ---- compute ---- */
const comp=dist(38,-8,0);
flat(-13,-10,38,15,'#c7d0db');fill(-11,1,-9,22,10,1,'#23304a');fill(-11,1,-8,1,10,10,'#e8eef5');fill(10,1,-8,1,10,10,'#e8eef5');fill(-12,11,-10,24,1,13,'#fff');fill(-12,12,-10,24,1,1,'#1b3cff');fill(-12,12,2,24,1,1,'#1b3cff');fill(-10,0,-8,20,1,10,'#9fd8ff');for(let i=0;i<5;i++)fill(-9+i*4,12,-6,2,2,2,'#aab6c6');for(let r=0;r<5;r++)fill(-9+r*4,1,-6,2,7,5,'#1a2338');
flat(3,5,12,9,'#c7d0db');flat(5,7,8,5,'#1e8f5f');flat(7,8,4,3,'#23304a');for(const x of[6,11])for(const z of[8,10])set(x,0,z,'#ffd23f');
/* the nuclear plant that powers it: two pinched cooling towers, a domed reactor building, a turbine hall and a vent stack */
dist(0,0);fill(50,-6,-18,26,6,16,'#aeb6c0');fill(50,1,-18,26,30,16,0);flat(50,-18,26,16,(x,y,z)=>pick(['#c7d0db','#bec8d3'],x>>1,z>>1));{const CN=(x,y,z)=>pick(['#eeece6','#e4e1d9','#f5f3ee'],x,y>>1,z),RD='#e2492f';
for(const cx of[56,69])for(let y=1;y<21;y++){const q=3.5*Math.sqrt(1+Math.pow((y-14.5)/9.6,2));for(let i=-7;i<=7;i++)for(let k=-7;k<=7;k++){const d=Math.hypot(i,k);if(d<q+.45&&d>q-.75&&!(y<3&&(i+k)&1))set(cx+i,y,-12+k,y===20?'#cfcbc1':y===3?'#c9c5ba':CN(cx+i,y,k))}if(y===2)for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++)if(Math.hypot(i,k)<4.6)set(cx+i,1,-12+k,'#4cc3ff')}
for(let y=1;y<14;y++)for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++){const d=Math.hypot(i,k),q=y<9?3.9:Math.sqrt(Math.max(0,16.4-Math.pow(y-9,2)*.95));if(d<q)set(63+i,y,-6+k,y===8?'#8f98a5':y<9&&(Math.abs(i)===3&&Math.abs(k)>1)?'#d3d0c7':y>8?((i+k)&1?'#dfe4e9':'#d3dae1'):CN(63+i,y,k))}fill(63,13,-6,1,2,1,RD);fill(62,1,-3,3,3,1,'#5a606c');
fill(50,1,-6,8,5,4,(x,y,z)=>y===4?'#1b3cff':y===2&&(x&1)?'#8fd0ee':'#f4f6f8');fill(50,6,-6,8,1,4,'#8f98a5');for(const x of[51,54])fill(x,7,-5,2,1,2,'#aab6c6');fill(58,3,-5,2,1,1,'#ff8a3d');fill(58,3,-3,2,1,1,'#4cc3ff');
fill(63,1,-16,1,24,1,(x,y)=>(y>>2)&1?RD:'#f4f6f8');for(const x of[69,72])for(const z of[-4])fill(x,1,z,2,2,1,'#6f7a88'),fill(x,3,z,1,2,1,'#c98f57')}
/* ---- courts ---- */
const cour=dist(0,-42);
flat(-17,6,34,12,'#ded8cb');for(let s=0;s<5;s++)fill(-14+(s>3?1:0),1+s,-15,28-(s>3?2:0),1,24-s,s%2?'#f7f4ec':'#ece8de');
fill(-12,6,-14,24,11,16,'#efeae0');fill(-11,6,-13,22,10,14,0);fill(-3,6,1,6,8,1,0);fill(-3,5,-13,6,1,18,'#c0392f');for(let i=0;i<6;i++){const x=-12+i*4+(i>2?2:0);fill(x,6,3,2,10,2,'#fffdf7')}fill(-13,16,-15,26,2,21,'#fffdf7');for(let k=0;k<6;k++)fill(-12+k*2,18+k,-15,24-k*4,1,20,k?'#f7f4ec':'#ece8de');fill(-1,18,5,2,2,1,'#ffc928');
fill(-5,6,-11,10,1,4,'#6d4527');fill(-4,7,-9,8,2,1,'#8b5a34');fill(-4,9,-9,8,1,1,'#a86c40');for(const z of[-4,-2])for(const x of[-9,4])fill(x,6,z,5,1,1,'#a86c40');fill(-10,6,-11,1,1,6,'#a86c40');for(const x of[-11,10])for(const z of[-10,-6,-2])fill(x,9,z,1,4,2,'#bfe6ff');for(const x of[-12,11])for(const z of[-10,-6,-2])fill(x,9,z,1,4,2,'#bfe6ff');
/* red earth for Oahu's pineapple field */
dist(OX,OZ);for(let x=-9;x<2;x++)for(let z=-3;z<7;z++)if(oahu(OX+x,OZ+z)<-2&&get(OX+x,0,OZ+z)&&!get(OX+x,1,OZ+z)&&!get(OX+x,2,OZ+z))set(x,0,z,z&1?'#8f4527':'#a9552f');
/* room for Waihonua's front, back against the ridge */
for(let x=8;x<13;x++)for(let z=9;z<12;z++)for(let y=2;y<12;y++)set(x,y,z,0);
/* a level shelf cut into the ridge for the house's parking and its ramp */
for(let x=12;x<21;x++)for(let z=9;z<16;z++)for(let y=z===15?4:z>12?3:x<16&&z>10?(x<14?3:4):5;y<14;y++)set(x,y,z,0);dist(0,-42);
/* the back of the courthouse: its own steps, columns, gable and garden door, and pilasters down the sides */
fill(-14,1,-17,28,5,2,'#ece8de');for(let s=0;s<5;s++)fill(-8,1+s,-20+s,16,1,5-s,s%2?'#f7f4ec':'#ece8de');for(let i=0;i<6;i++)fill(-12+i*4+(i>2?2:0),6,-17,2,10,2,(x,y)=>y===6||y===15?'#ffffff':x&1?'#fffdf7':'#e3dccb');fill(-12,6,-14,24,10,1,'#c9c0ac');fill(-13,16,-18,26,2,3,'#fffdf7');for(let k=0;k<6;k++)fill(-12+k*2,18+k,-17,24-k*4,1,2,k?'#f7f4ec':'#ece8de');fill(-1,18,-18,2,2,1,'#ffc928');
fill(-3,6,-14,6,8,1,'#fffdf7');fill(-2,6,-14,4,7,1,(x,y)=>x===-2||x===1||y===9||y===12?'#6d4527':'#8b5a34');for(const x of[-10,-6,4,8])fill(x,8,-14,2,6,1,(a,y)=>y===11?'#fffdf7':'#7fb4d8');for(const x of[-13,12])for(const z of[-12,-8,-4,0])fill(x,6,z,1,10,1,'#fffdf7');for(const s of[-1,1])for(let k=0;k<4;k++)fill(s<0?-13:10,1,-23+k*1,3,k?2:1,1,'#3f8f4a');
/* ---- yale ---- */
const yale=dist(33,-36);const GO=(x,y,z)=>pick(['#c7b79a','#bcab8c','#d1c2a6'],x,y,z);
flat(-15,-10,30,25,(x,y,z)=>Math.abs(x)<2||z<0||H(x,z,3)>.86?(z<0?'#a8703f':Math.abs(x)<2?WALK:pick(AU,x,z)):pick(G,x,z));flat(-15,5,12,3,WALK);
/* Yale Law School, after the Sterling Law Building: weathered brick with limestone trim, a tall hall with one great traceried window between turrets, three-storey wings with gabled bays, steep slate roofs and high chimneys */
const BK=(x,y,z)=>pick(['#a9553f','#b05c45','#9f4d39'],x,y,z),ST=(x,y,z)=>pick(['#dccdb0','#d1c1a2','#e4d7bd'],x,y,z),SL=(x,y,z)=>pick(['#59657a','#525d72'],x,y,z);
{const YB=(x,y,z)=>pick(['#9c5f4a','#a3664f','#965a46'],x,y,z),LS=(x,y,z)=>pick(['#e6dcc4','#ddd1b6','#ece3ce'],x,y,z),GLS=(x,y,z)=>pick(['#ffdf95','#ffdf95','#a9c4cf'],x>>1,y>>1,z>>1),CAP='#efe6d2',MU='#cfc3a8';
/* the hall: buttressed sides, a steep roof, a stone-edged gable */
fill(-4,1,-10,9,15,10,(x,y,z)=>Math.abs(x)===4?((z&1)?LS(x,y,z):y>5&&y<13?GLS(x,y,z):YB(x,y,z)):y===15?LS(x,y,z):YB(x,y,z));
for(let k=0;k<5;k++)fill(-4+k,16+k*2,-9,9-2*k,2,8,SL);for(const z of[-1,-10])for(let k=0;k<5;k++)fill(-4+k,16+k*2,z,9-2*k,2,1,(x,y,q)=>(x===-4+k||x===4-k)&&y===17+k*2?CAP:YB(x,y,q));fill(0,26,-1,1,2,1,CAP);
fill(-1,18,-1,3,3,1,(x,y)=>x===0&&y<20?'#6f7f88':CAP);
/* its window: five tall lights under a pointed arch */
for(let x=-3;x<4;x++){const h=[15,14,13,11][Math.abs(x)];for(let y=6;y<=h;y++)set(x,y,-1,Math.abs(x)===3||y===h||y===6?CAP:Math.abs(x)===1||y===10?MU:GLS(x,y,-1))}
for(const s of[-1,1]){const x=s<0?-6:5;fill(x,1,-2,2,20,2,(a,y,z)=>y===1||y===9||y>17?LS(a,y,z):YB(a,y,z));fill(x,21,-2,2,1,2,CAP);for(const a of[0,1])for(const z of[-2,-1])if((a+z)&1)set(x+a,22,z,CAP);fill(x,1,-10,1,18,1,LS)}
/* the porch: battlements over two arched doors */
fill(-4,1,0,9,5,2,LS);for(let x=-4;x<5;x+=2)set(x,6,1,LS(x,6,1));for(const x of[-3,1]){fill(x,1,1,3,2,1,'#3a2618');set(x+1,3,1,'#3a2618')}set(0,3,1,'#ffdf95');
/* the wings */
for(const s of[-14,6]){const E=s+8;fill(s,1,-8,9,9,8,(x,y,z)=>{const end=x===s||x===E,n=end?-z:x-s,c=end&&(z===-1||z===-8);return y===1?LS(x,y,z):!c&&y%3!==1&&n%3===(end?0:1)?GLS(x,y,z):!c&&y%3===1&&n%3===(end?0:1)?CAP:YB(x,y,z)});
 fill(s,10,-8,9,1,8,LS);for(let k=0,y=11;k<4;k++){const h=k<2?2:1;fill(s,y,-8+k,9,h,8-2*k,(x,q,z)=>x===s||x===E?CAP:SL(x,q,z));y+=h}
 const b=s+2;fill(b,1,0,5,10,1,(x,y,z)=>{const n=x-b;return n===0||n===4?YB(x,y,z):y===1||y===4||y===7||y===10?CAP:n===2?MU:GLS(x,y,z)});for(let k=0;k<3;k++)fill(b+k,11+k,-3,5-2*k,1,4,(x,y,z)=>x===b+k||x===b+4-k||k===2?CAP:z===0?YB(x,y,z):SL(x,y,z));
 for(const x of[s+1,s+7]){fill(x,11,-5,1,9,2,YB);fill(x,20,-5,1,1,2,CAP)}}}
[[-13,5,5],[13,6,5]].forEach(([x,z,h])=>tree(x,z,h,AU,2));
/* hedges and lanterns by the walk, and at the back a tall window over the garden */
for(const s of[-14,3])for(let x=0;x<11;x++)if(x%4!==3)fill(s+x,1,2,1,1,1,x%2?'#3f8f4a':'#4a9c54');for(const x of[-10,10])for(const z of[6]){fill(x,1,z,1,3,1,'#2c3444');set(x,4,z,'#ffe9a0')}
for(let x=-2;x<3;x++)for(let y=5;y<13-Math.abs(x);y++)set(x,y,-10,x===0||y===8?'#8c7a5c':'#ffd76e');for(let x=-3;x<4;x++)if(Math.abs(x)===3)fill(x,4,-10,1,8,1,'#f1e7d2');fill(-1,1,-10,3,3,1,'#3a2618');for(const s of[-14,6])for(let x=0;x<9;x+=1)if(x%3)fill(s+x,1,-10,1,1,1,'#3f8f4a');
/* ---- houston ---- */
const hou=dist(-14,31);flat(-8,-6,16,13,(x,y,z)=>pick(['#cfccc4','#c6c3ba'],x>>1,z>>1));flat(-7,-5,8,8,'#5a606c');fill(-6,1,-4,6,1,6,'#8f95a1');fill(-5,1,-3,4,1,4,'#3a4050');
for(const z of[-3,0])for(const x of[-8,-7])fill(x,1,z,1,21,1,'#e2492f');for(let y=3;y<22;y+=3)fill(-8,y,-3,2,1,4,'#e2492f');fill(-6,14,-2,1,1,2,'#e2492f');fill(-6,8,-2,1,1,2,'#e2492f');fill(3,1,-5,5,4,4,'#f4f1ea');fill(3,5,-5,5,1,4,'#2f5fb3');fill(4,2,-1,3,2,1,'#7fb4d8');
/* the oil rig beside the rocket: a West Texas pumpjack on a pad of red dirt; the machine itself is with the rig life below */
dist(-28,27);fill(-5,1,-4,11,40,14,0);flat(-5,-4,11,14,(x,y,z)=>pick(['#b5613a','#a95732','#c06d44'],x,z));fill(-4,1,3,8,1,4,(x,y,z)=>pick(['#b9b2a6','#aea798'],x,z));
/* the longhorn pasture, running round from the ranch, and north of it a walled garden from Korea */
dist(0,0);const land=(x,z)=>top(x,z)===0&&shore(x,z)<-4.5,kor=(x,z)=>x>=-58&&x<-33&&z>=25&&z<=36&&land(x,z),past=(x,z)=>x>=-58&&x<-20&&z>=39&&z<=55&&land(x,z),nb=[[1,0],[-1,0],[0,1],[0,-1]];
for(let x=-58;x<-20;x++)for(let z=25;z<57;z++){const K=kor(x,z);if(!K&&!past(x,z))continue;fill(x,1,z,1,14,1,0);if(K){const gate=z===36&&Math.abs(x+43)<2,leaf=Math.hypot(x+38,z-31)<4+H(x,z,5)*3;set(x,0,z,leaf&&H(x,z,9)>.35?pick(['#ffc928','#ffd84a','#f2b21e'],x,z):Math.abs(x+43)<2&&z>32?pick(['#b9bec6','#a9afb8'],x,z):pick(['#e9dcc0','#e2d3b4','#efe4cc'],x>>1,z>>1));if(nb.some(([a,b])=>!kor(x+a,z+b))&&!gate){set(x,1,z,z===25||x===-34?pick(['#c2b8a6','#b3a994','#cdc4b3'],x,z):'#667184');if(z===25||x===-34)set(x,2,z,'#667184')}}
else{set(x,0,z,H(x>>1,z>>1,8)>.76?pick(['#ecc97e','#e5c072'],x,z):pick(['#9fd457','#a9dc60','#97cc50'],x,z));if(nb.some(([a,b])=>!past(x+a,z+b)&&!(x+a>=-20)))fill(x,(x+z)&1?2:1,z,1,(x+z)&1?1:2,1,'#ffffff')}}
fill(-23,1,51,2,2,2,'#e8c14f');
/* Korea: a hanok with an upswept tiled roof, and a great golden ginkgo */
{const TL='#667184',TD='#566074',WD='#6b3b24';fill(-52,1,27,9,1,6,'#b9bec6');fill(-51,2,28,8,3,4,(x,y,z)=>(x+51)%7===0||(z===31&&(x===-48||x===-47+0||x===-46+1))?WD:z===31&&y<4?((x+y)&1?'#f7ecd2':'#e8d3a4'):y===4?((x+z)&1?'#2f8f6b':'#d9412f'):'#fbf7ee');
for(let k=0;k<4;k++)fill(-53+(k?1:0),5+k,26+k,k?9:11,1,k===3?2:8-2*k,(x)=>x&1?TL:TD);for(const x of[-54,-42])for(const z of[25,33]){set(x,6,z,TL);set(x+(x<-50?1:-1),5,z,TD);set(x+(x<-50?1:-1),6,z,TL)}fill(-52,9,29,9,1,2,TD);for(const x of[-53,-43])fill(x,9,29,1,1,2,'#dfe3e8');
fill(-38,1,31,2,6,2,'#8d7a62');for(const[x,z]of[[-39,31],[-36,32],[-38,33],[-37,30]])set(x,1,z,'#7d6b55');fill(-40,5,31,2,1,1,'#8d7a62');fill(-36,6,32,2,1,1,'#8d7a62');
for(let i=-6;i<=6;i++)for(let j=-6;j<=7;j++)for(let k=-6;k<=6;k++){const q=Math.hypot(i/(j>1?4.9-j*.35:4.9),j/(j<0?3.6:7.2),k/(j>1?4.9-j*.35:4.9));if(q<1+(H(i,j,k)-.5)*.22&&H(i>>1,j+50,k>>1)>.07)set(-37+i,11+j,31+k,pick(['#ffc928','#ffd84a','#f7bb1f','#ffe07a'],i+40,j+40,k+40))}
fill(-45,1,34,1,2,1,'#b9bec6');set(-45,3,34,'#ffe9a8');set(-45,4,34,'#8f98a5')}
/* ---- the ranch, next to the rocket ---- */
const ran=dist(-12,47);flat(-8,-8,16,17,(x,y,z)=>H(x>>1,z>>1,8)>.72?pick(['#ecc97e','#e5c072'],x,z):pick(['#9fd457','#a9dc60','#97cc50'],x,z));
for(let x=-8;x<8;x++)for(const z of[-8,8])if(z<0||Math.abs(x-1)>1)fill(x,(x&1)?2:1,z,1,(x&1)?1:2,1,'#ffffff');for(let z=-7;z<8;z++)for(const x of[-8,7])if(x>0)fill(x,(z&1)?2:1,z,1,(z&1)?1:2,1,'#ffffff');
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
/* the LegalTech campus is one paved square: courthouse at the back, a wing on each side, and a blue path up the middle */
const bld=dist(15,31);for(let x=-10;x<10;x++)for(let z=-6;z<25;z++)if(get(15+x,0,31+z)&&!get(15+x,1,31+z)&&(z<21||edge(15+x,31+z)<-3))set(x,0,z,x===-1&&z>4?'#4cc3ff':x===-10||x===9||z===-6?'#22304c':(x>>1)+(z>>1)&1?'#f1ece0':'#e5dfd0');
for(const x of[-9,8])for(const z of[7,9])fill(x,1,z,1,1,2,z%4===3?'#ffc928':'#ffffff');
fill(7,1,-5,1,21,1,(x,y)=>y%2?'#ffc928':'#e0a81c');fill(6,1,-6,3,1,3,'#22304c');fill(-9,1,-5,2,1,3,'#f4f1ea');fill(-9,2,-5,2,1,2,'#ece8de');fill(-9,1,1,1,2,3,'#4cc3ff');
/* ---- ski mountain ---- */
dist(0,0);const DX=.15,DZ=.989,onRun=(x,z)=>{const a=x-MX,b=z-MZ;return a*DX+b*DZ>0&&Math.abs(a*DZ-b*DX)<6.2},LX=-50,LIFT=[[-19,8],[-27,20],[-36,30],[-44,33]].map(([z,y])=>[LX,y,z]);
/* the off-piste line down the back of the mountain: where it is m blocks from the top */
const BX=.42,BZ=-.908,line=m=>{const w=Math.sin(m*.62)*2.6*Math.min(1,m/5);return[MX+BX*m-BZ*w,MZ+BZ*m+BX*w]},offRun=(x,z)=>{const a=x-MX,b=z-MZ;return a*BX+b*BZ>0&&Math.abs(a*BZ-b*BX)<5};
const pine=(x,z)=>{const y=top(x,z);fill(x,y+1,z,1,1,1,'#7a4e2d');for(let k=0;k<4;k++){const q=k<2?1:0;for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)if(!(k===1&&i&&j))set(x+i,y+2+k,z+j,k>=2||(k===1&&H(x+i,z+j)>.5)?(k===3?'#ffffff':'#2f8a57'):'#2a7a4e')}};
for(let x=-70;x<-15;x+=3)for(let z=-68;z<-14;z+=3){const a=x+Math.floor(H(x,z,7)*2),b=z+Math.floor(H(z,x,7)*2),h=top(a,b);if(h<3||h>22||onRun(a,b)||offRun(a,b)||Math.abs(a-LX)<6||H(a,b,11)>.6||get(a,h+1,b)||a>-22||pct(a,b)>0)continue;pine(a,b)}
for(let i=1;i<3;i++){const[x,y,z]=LIFT[i];fill(x,1,z,2,y-1,2,'#e2492f');fill(x-3,y,z,8,1,2,'#ffffff');fill(x-3,y-1,z,1,1,2,'#2c3444');fill(x+4,y-1,z,1,1,2,'#2c3444')}
/* lift stations, bottom and top */
fill(LX-4,1,-20,10,30,5,0);fill(LX-4,0,-21,10,1,7,'#eef3f8');for(const x of[LX-4,LX+5])for(const z of[-20,-16])fill(x,1,z,1,8,1,'#8b5a34');fill(LX-5,9,-21,12,1,7,'#e2492f');fill(LX-4,10,-20,10,1,5,'#ffffff');fill(LX-1,1,-20,4,8,2,'#a5683a');
{const y=27;fill(LX-4,y-9,-47,10,9,6,(a,b,c)=>get(a,b,c)?null:b===y-1?'#eef3f8':a===LX-4||a===LX+5||b===y-2?'#8b5a34':(c===-47||a===LX-4)&&b>y-6&&b<y-2&&(a-LX+9)%3===0?'#ffe08a':pick(ROCK,a,b,c));fill(LX-4,y,-47,10,1,6,'#eef3f8');fill(LX-4,y+1,-47,10,14,6,0);for(const x of[LX-4,LX+5])for(const z of[-47,-42])fill(x,y+1,z,1,6,1,'#8b5a34');fill(LX-5,y+7,-48,12,1,8,'#e2492f');fill(LX-4,y+8,-47,10,1,6,'#ffffff')}
for(let m=4;m<24;m+=.2){const[x,z]=line(m),a=Math.floor(x),b=Math.floor(z),h=top(a,b);if(h>1)set(a,h,b,'#c3dcf0')}for(const[x,z]of[[-31,-49],[-41,-58],[-28,-56]]){const h=top(x,z);fill(x,h+1,z,3,1,2,(a,b,c)=>pick(ROCK,a,b,c));fill(x,h+2,z,2,1,2,'#f4f8fb')}
/* a lighthouse on the rocks off the north shore */
for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){const h=Math.floor(3-Math.hypot(x,z)*1.1+H(x,z,71)*1.6);for(let y=-13;y<=Math.max(-13+Math.floor(14-Math.hypot(x,z)*1.6),h);y++)set(6+x,y,-74+z,pick(ROCK,x,y,z))}for(let y=2;y<15;y++)for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)+Math.abs(z)<(y<9?4:3))set(6+x,y,-74+z,(y>>1)%3===0?'#e2492f':'#ffffff');fill(4,15,-76,5,1,5,'#22304c');fill(5,16,-75,3,2,3,'#ffe9a0');fill(5,18,-75,3,1,3,'#e2492f');set(6,19,-74,'#e2492f');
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
/* rocky outcrops and sea stacks along the waterline */
const RK=new Set();
for(let x=-O+4;x<O-4;x++)for(let z=-O+4;z<O-4;z++){const d=edge(x,z);if(d<-.6||d>5||calm(x,z)||oahu(x,z)<8||lobe(x,z)<7&&z>RZ-14)continue;const n=lump(x,z,3.4,51)+lump(x,z,17,52)*.55-Math.max(0,d-2)*.12;if(n<.62)continue;let free=true;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(get(x+a,1,z+b)&&!RK.has(x+a+','+(z+b)))free=false;if(!free)continue;RK.add(x+','+z);const h=Math.min(4,Math.floor((n-.62)*8+H(x,z,53)*1.3));for(let y=top(x,z);y<=h;y++)set(x,y,z,y===h&&h>1&&H(x,z,54)>.55?'#7fae5a':pick(['#a49b8c','#8f8778','#b5ac9b','#99907f'],x,y,z))}
for(const[x,z,h]of[[NX-12,NZ+3,5],[NX+2,NZ+8,4],[NX+9,NZ+5,5],[OX+2,OZ+13,4],[OX+8,OZ+15,4],[OX-9,OZ+13,4],[OX-13,OZ+13,5],[OX-6,OZ-10,4],[OX+1,OZ-1,5]])if(edge(x,z)<-.5)palm(x,z,h);
/* ---- the reef under the dive boat ---- */
const DVX=67,DVZ=40;for(let x=-24;x<25;x++)for(let z=-24;z<25;z++){const a=DVX+x,b=DVZ+z,q=Math.hypot(x-1,z-5)+H(a>>1,b>>1,8)*1.6;if(q>21||top(a,b)>-3)continue;const f=q<16?-7:Math.max(top(a,b),-7-Math.floor((q-16)*1.2));for(let j=f+1;j<4;j++)set(a,j,b,0);for(let j=Math.min(f,top(a,b))-3;j<=f;j++)set(a,j,b,pick(['#fff0c4','#fbe6b0'],a,b));
 const m=Math.hypot(x-11,z-6)<3.4?2:Math.hypot(x+9,z-9)<2.6?1:0;for(let j=1;j<=m;j++)set(a,f+j,b,pick(['#e0937c','#d9808f'],a,j,b));
 if(H(a,b,71)>(m?.6:q>14?.95:2)){const c=pick(['#ff5a6e','#ff9f1c','#ff6fc4','#a05cff','#2fe0a0'],a,b,3),h=1+Math.floor(H(b,a,72)*3);for(let k=1;k<=h;k++)set(a,f+m+k,b,c)}}
/* ---- tennis ---- */
const ten=dist(70,8);fill(-12,1,-8,25,30,16,0);fill(-12,0,-8,25,1,16,(x,y,z)=>{const a=Math.abs(x),b=Math.abs(z);return a>9||b>5?'#3f9a5c':a===9||b===5||(a===5&&b<5)||(z===0&&a<5)?'#ffffff':'#2f74d6'});
for(const x of[-12,12])for(let z=-8;z<8;z++)fill(x,1,z,1,z%4===0||z===7?4:1,1,'#2b5a44');for(let x=-11;x<12;x++)fill(x,1,-8,1,x%4===0?4:1,1,'#2b5a44');for(const x of[-12,12])fill(x,4,-8,1,1,16,'#2b5a44');fill(-12,4,-8,25,1,1,'#2b5a44');
fill(-8,1,7,5,1,1,'#b8743c');fill(4,1,7,5,1,1,'#b8743c');
/* ---- Hoover Tower, behind the business school ---- */
/* a plain square shaft with broad blank corners and three tall window strips a side, a balustraded deck, an open arcaded belfry set back from it, and an eight-sided red dome under a small lantern */
dist(-63,-5);{const HT=(x,y,z)=>pick(['#ecdcbd','#e9d8b8','#efe0c4'],x>>1,y>>2,z>>1),TR='#f6ecd6',GL='#4a5368',RT=['#b8442f','#a93c29'],oct=(y,m,n,c)=>{for(let x=-m;x<=m;x++)for(let z=-m;z<=m;z++)if(Math.abs(x)+Math.abs(z)<=n)set(x,y,z,typeof c==='function'?c(x,y,z):c)},sides=f=>{for(const s of[-1,1])for(const q of[-2,0,2]){f(q,s,0);f(q,s,1)}};
fill(-6,1,-6,12,58,12,0);fill(-6,0,-6,12,1,12,'#e9dcc2');
/* the library at its foot */
fill(-5,1,-5,11,4,11,HT);fill(-5,5,-5,11,1,11,TR);for(const s of[-1,1])for(const q of[-3,3])for(const f of[0,1])fill(f?s*5:q,2,f?q:s*5,1,2,1,GL);fill(-1,1,5,3,3,1,'#5a3a22');
/* the shaft */
fill(-4,6,-4,9,25,9,HT);sides((q,s,f)=>{for(let y=8;y<28;y++){set(f?s*4:q,y,f?q:s*4,0);set(f?s*3:q,y,f?q:s*3,y%6===1?'#8d8878':GL)}});
/* the deck and its balustrade */
fill(-5,31,-5,11,1,11,TR);for(let i=-5;i<6;i++)for(const s of[-5,5]){if(i&1){set(i,32,s,TR);set(s,32,i,TR)}}
/* the belfry, with bells inside */
fill(-3,32,-3,7,7,7,HT);fill(-2,33,-2,5,5,5,0);sides((q,s,f)=>fill(f?s*3:q,33,f?q:s*3,1,4,1,0));fill(-1,35,-1,3,2,3,'#8a6a34');fill(0,37,0,1,2,1,'#3a3f4c');fill(-4,39,-4,9,1,9,TR);for(const a of[-4,4])for(const b of[-4,4])set(a,40,b,TR);
/* the dome */
oct(40,3,4,HT);oct(41,3,4,(x,y,z)=>x===0||z===0?GL:HT(x,y,z));oct(42,3,4,TR);oct(43,3,4,RT[0]);oct(44,3,4,RT[1]);oct(45,2,3,RT[0]);oct(46,1,2,RT[1]);fill(0,47,0,1,2,1,TR);set(0,49,0,RT[0])}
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
/* ---- the spa, below the tennis court: a big hot tub and a barrel sauna, on a deck looking over the reef ---- */
dist(11,3);fill(51,1,19,18,14,11,0);fill(51,0,20,17,1,10,(x)=>pick(['#c9955c','#bf8b53','#d1a068'],x,2));for(const x of[52,58,66])fill(x,-8,29,1,8,1,'#6b4326');
fill(51,1,21,8,2,8,(x,y,z)=>y===2?'#e3b57c':pick(['#a8683a','#b9763f'],x+z,1));fill(52,1,22,6,2,6,(x,y,z)=>y===1?'#2fa7b8':0);fill(54,1,29,2,1,1,'#6b4326');
dist(0,0);
/* 500 Pearl Street, the federal courthouse: its core in blocks, so the cursor finds it. The stone goes on with the city's moving parts, below */
fill(6,1,-20,9,28,6,'#b3ada1');
/* the Empire State Building: broad base, setbacks, a tall shaft, the mooring mast and its antenna */
{const x=-12,z=-29;fill(-17,1,-33,11,32,9,0);const L=['#e6d9bd','#dfd0b1','#ecdfc6'],W='#66748a',C='#cbbb98';tier(x,z,11,9,1,5,L,W,C);tier(x,z,9,9,6,11,L,W,C);tier(x,z,9,7,12,15,L,W,C);tier(x,z,7,7,12,34,L,W,C);tier(x,z,5,5,35,38,L,W,C);fill(x-1,39,z-1,3,2,3,'#d9d0bd');fill(x,1,z+4,1,3,1,'#c9a24a');
 for(let y=41;y<46;y++){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(y<45)set(x+a,y,z+b,y%2?'#dfe6ec':'#aeb9c4');set(x,y,z,'#eef4f8')}fill(x,46,z,1,6,1,(i,y)=>y%2?'#8d99a5':'#c5ccd3')}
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
/* moving things with a Wikipedia link, as spheres of radius r at points along their length */
const live=[];
/* ---- light and sky ---- */
sc.add(new T.HemisphereLight('#e4f4ff','#b79a78',1.8));const sun=new T.DirectionalLight('#fff0d2',2.5);sun.castShadow=true;sun.shadow.mapSize.set(matchMedia('(pointer:coarse)').matches?2048:4096,matchMedia('(pointer:coarse)').matches?2048:4096);Object.assign(sun.shadow.camera,{left:-118,right:132,top:116,bottom:-104,near:1,far:320});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
const AIR=new T.Color('#9fdfff'),DEEP=new T.Color('#5fc4ec'),sky=AIR.clone();sc.background=sky;sc.fog=new T.Fog(sky,90,260);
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
/* the big white radio telescope on its hill, turning slowly to track the sky, and people out walking and running the loop */
{const g=grp(city,DISH[0],5,DISH[1]),W='#f7f8fa',W2='#e6eaef',ST='#c3cad3',up=new T.Vector3(0,1,0),bar=(P,a,b,w,c)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),m=B(P,0,0,0,w,d.length(),w,c);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.normalize());return m};
 B(g,0,.12,0,4.6,.3,4.6,'#a9adb3');for(let i=0;i<4;i++){const c=(k,R)=>[Math.cos(Math.PI/4+k*Math.PI/2)*R,Math.sin(Math.PI/4+k*Math.PI/2)*R],[a,b]=c(i,2.6),[d,e]=c(i+1,2.6),[u,v]=c(i,1.3),[m,n]=c(i+1,1.3);bar(g,[a,.2,b],[u,3.6,v],.26,ST);bar(g,[a,.3,b],[m,3.5,n],.12,ST);bar(g,[d,.3,e],[u,3.5,v],.12,ST)}B(g,0,3.7,0,2.7,.35,2.7,W2);fuse(g);
 const az=grp(g,0,3.9,0);for(const s of[-1,1]){bar(az,[s*1.1,0,.7],[s*1.1,2.1,0],.24,ST);bar(az,[s*1.1,0,-.7],[s*1.1,2.1,0],.24,ST)}B(az,0,2.1,0,2.5,.34,.34,'#8d96a3');fuse(az);
 const el=grp(az,0,2.1,0),R=5.4,N=24,K=5,y=q=>.5+q*q*.055;for(let k=0;k<K;k++)for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,q0=k*R/K,q1=(k+1)*R/K,q=(q0+q1)/2,m=B(el,Math.cos(a)*q,y(q),Math.sin(a)*q,Math.hypot(q1-q0,y(q1)-y(q0))+.03,.1,2*Math.PI*q1/N+.02,(i>>1)+k&1?W:W2);m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=Math.atan2(y(q1)-y(q0),q1-q0)}
 for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,m=B(el,Math.cos(a)*R,y(R)+.02,Math.sin(a)*R,.16,.24,2*Math.PI*R/N+.05,'#cfd6de');m.rotation.y=-a}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bar(el,[0,-.7,0],[Math.cos(a)*4.3,y(4.3)-.1,Math.sin(a)*4.3],.13,ST)}B(el,0,-.3,0,1.7,1.1,1.7,ST);
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;bar(el,[Math.cos(a)*3.6,y(3.6),Math.sin(a)*3.6],[0,5.2,0],.13,'#aab3bf')}B(el,0,5.1,0,.8,.7,.8,W);B(el,0,4.7,0,.45,.4,.45,'#ff5a4e');fuse(el);
 el.rotation.x=.72;tick(t=>{az.rotation.y=.42+Math.sin(t*.09)*.5;el.rotation.x=.72+Math.sin(t*.13)*.12});
 for(const[i,v,o]of[[0,1.5,{}],[1,1.4,{long:1}],[2,3.4,{hat:'#ff5a4e'}],[3,-1.6,{hat:'#ffffff'}],[4,-3.1,{long:1}]])add(city,0,2,0,o,(p,t)=>{const u=i*1.27+t*v/6.3,s=Math.sign(v);p.position.x=DISH[0]+Math.cos(u)*6.65;p.position.z=DISH[1]+Math.sin(u)*5.95;p.rotation.y=Math.atan2(-Math.sin(u)*6.65*s,Math.cos(u)*5.95*s);pose(p,t*4.4*Math.min(2,Math.abs(v))+i,Math.abs(v)>2?.95:.6)})}
/* 500 Pearl Street: grey granite, a bowed front between two square corner towers, a white colonnade under a dark curved cornice, and a heavy entrance with three tall slit windows */
{const g=grp(city,10.5,1,-17),A='#b7b1a5',A2='#aca698',A3='#c4beb2',DK='#5b635a',WH='#f3f1ea',win=(i,k,q)=>{const h=H(i,k,q);return h>.93?'#ffe3a0':h>.6?'#a9c8dc':h>.25?'#6d95b8':'#47668a'};
 B(g,0,12.8,-.6,10,25.6,7.2,A);B(g,0,26.4,-1.2,8.6,2.2,5,A2);for(let i=0;i<6;i++)B(g,-2.5+i,26.6,1.35,.42,1,.08,win(i,9,61));
 /* corner towers */
 for(const s of[-1,1]){B(g,s*4.25,14.4,2.3,1.9,28.8,2.4,A3);B(g,s*4.25,28.9,2.3,2.1,.35,2.6,A2);B(g,s*4.25,14,-3.2,1.9,28,2.2,A);B(g,s*4.25,28.1,-3.2,2.1,.3,2.4,A2);for(let k=0;k<20;k++){const y=2+k*1.33;B(g,s*4.25,y,3.52,.5,.78,.06,win(s+2,k,62));B(g,s*5.22,y,2.3,.06,.78,.5,win(s+2,k,63))}
  /* the long sides, with ledges and a shallow buttress */
  B(g,s*5.06,8.5,-.5,.5,17,2,A3);for(const z of[-2.8,-1.9,-1,.1])for(let k=0;k<18;k++)B(g,s*(z>-1.6&&z<.6?5.33:5.03),2+k*1.33,z,.06,.8,.42,z>-1.6&&z<.6&&k>10?A2:win(k,z*10|0,64));for(const y of[4.2,11.2,17.2,23.4])B(g,s*4.35,y,-.5,2.05,.16,8,A2)}
 for(let i=0;i<6;i++)for(let k=0;k<20;k++)B(g,-2.9+i*1.16,2+k*1.25,-4.22,.5,.75,.06,win(i,k,65));
 /* the bow: seven facets, each a column of windows */
 const n=7,bow=u=>3.15+1.15*Math.cos(u*1.25),fac=(i,f)=>{const a=-3.4+i*6.8/n,b=a+6.8/n,za=bow(a/3.4),zb=bow(b/3.4),q=grp(g,(a+b)/2,0,(za+zb)/2);q.rotation.y=-Math.atan2(zb-za,b-a);f(q,Math.hypot(b-a,zb-za)+.04);q.updateMatrix();for(const m of[...q.children]){m.applyMatrix4(q.matrix);g.add(m)}g.remove(q)};
 for(let i=0;i<n;i++)fac(i,(q,w)=>{B(q,0,11.2,-.7,w,22.4,1.4,i&1?A:A2);for(let k=0;k<11;k++)B(q,0,9.4+k*1.17,.02,.5,.78,.08,win(i,k,66));B(q,0,23.7,-.7,w,2.4,1.4,'#33465c');for(const s of[-1,1])B(q,s*w/2,23.7,.02,.4,2.4,.14,WH);B(q,0,22.45,0,w,.2,.3,A3);B(q,0,23.7,.03,.07,2.2,.06,'#8aa7bd');B(q,0,25.1,-.4,w+.06,.4,1.9,DK);B(q,0,25.4,-.6,w,.2,1.5,'#4a524a')});
 /* the entrance block */
 B(g,0,5.2,4.3,3.9,10.4,1.7,A2);for(const s of[-1,1]){B(g,s*2.45,5.8,4.5,1.5,11.6,2.2,A);B(g,s*2.45,11.7,4.5,1.35,.3,2,A3);for(const y of[2.7,8.6])B(g,s*2.45,y,4.5,1.62,.2,2.32,A3);B(g,s*.52,5.5,5.2,.42,5.6,.2,A3)}
 for(const x of[-1.05,0,1.05]){B(g,x,5.5,5.17,.46,5.4,.08,'#26313f');for(const y of[4.2,5.6,7])B(g,x,y,5.22,.46,.08,.05,'#5a6673');B(g,x,9.4,5.17,.42,.6,.08,'#26313f')}
 B(g,0,8.6,5.2,3.4,.2,.25,A3);B(g,0,2.45,5.25,3.6,.5,.35,A3);for(let i=0;i<13;i++)B(g,-1.45+i*.24,2.45,5.45,.13,.2,.04,'#7d776a');B(g,0,1.1,5.18,2.7,2.2,.08,'#2a2f36');for(const x of[-.8,0,.8])B(g,x,1,5.24,.55,1.8,.05,'#c9a56a');B(g,0,.12,6,4.6,.24,1.4,'#cfcac0');fuse(g)}
/* Two Manhattan West: smooth blue glass with rounded corners, narrowing a little as it rises, a line at every floor, a paler band above a tall lit lobby on white columns; and the bronze loop on its plaza */
{const g=grp(city,20.5,1,-17.5),ring=(h,y,t,c,q=1.2)=>{B(g,0,y,0,h*2,t,(h-q)*2,c);B(g,0,y,0,(h-q)*2,t,h*2,c);for(const[a,b,o]of[[1,1,0],[1,-1,1],[-1,-1,2],[-1,1,3]])for(let i=0;i<4;i++){const u=(i+.5)*Math.PI/8,m=B(g,a*(h-q)+a*Math.sin(u)*(q-.3),y,b*(h-q)+b*Math.cos(u)*(q-.3),.52,t,.6,Array.isArray(c)?c[1]:c);m.rotation.y=a*b*u}},
 top=41,at=y=>3.75-.6*Math.max(0,(y-10)/(top-10)),GL=['#a5d2f0','#8cc0e8','#78b0e0','#689fd8','#5b91cf','#5085c7','#477abf','#3f70b6'];
 B(g,0,.15,0,8.6,.3,8.6,'#8d9197');B(g,0,.4,0,8,.25,8,'#a3a7ac');
 /* the lobby */
 ring(3.7,6.55,.9,'#9a7560');for(const a of[-1,0,1])for(const b of[-1,0,1])if(a||b){B(g,a*2.9,2.8,b*2.9,.42,4.8,.42,'#f6f4ee');B(g,a*2.9,5.5,b*2.9,.8,1.1,.8,'#f6f4ee')}for(const s of[-1,1])for(let i=0;i<7;i++){B(g,-2.7+i*.9,3.4,s*3.66,.06,5.6,.06,'#c4d4de');B(g,s*3.66,3.4,-2.7+i*.9,.06,5.6,.06,'#c4d4de')}
 for(const s of[-1,1]){B(g,0,3,s*1.62,3.1,4.6,.06,'#ffeebf',1);B(g,s*1.62,3,0,.06,4.6,3.1,'#ffeebf',1)}
 /* the glass */
 ring(3.75,8.5,3,'#b9e0f4');for(const y of[7.05,8.5,10])ring(3.79,y,.08,'#6f9fc0');
 for(let k=0;k<8;k++){const a=10+k*(top-10)/8,l=(top-10)/8,h=at(a+l/2);ring(h,a+l/2,l,GL[k]);for(const q of[-1,1])for(const e of[-1,1]){const m=B(g,q*(h-.5),a+l/2,e*(h-.5),.62,l+.01,.62,'#c4e2f6');m.rotation.y=Math.PI/4}
  for(const q of[-1,1])for(let i=0;i<5;i++){const u=-2+i;B(g,u,a+l/2,q*h,.045,l,.05,'#3b689c');B(g,q*h,a+l/2,u,.05,l,.045,'#3b689c')}for(let y=a+.05;y<a+l-.1;y+=.97)ring(h+.04,y,.07,'#345f92')}
 ring(at(top),top+.25,.5,'#a9d0ee');ring(at(top)-.5,top+.55,.15,'#4a6f97',.9);fuse(g);
 /* the loop */
 const l=grp(city,19.4,1,-9.6);l.rotation.y=.35;for(let i=0;i<40;i++){const u=i/40*Math.PI*2,x=v=>Math.sin(v)*1.9,y=v=>1.35+Math.sin(2*v+.35)*1.05,z=v=>Math.cos(v)*.55,v=u+.16,dx=x(v)-x(u),dy=y(v)-y(u),m=B(l,(x(u)+x(v))/2,(y(u)+y(v))/2,(z(u)+z(v))/2,Math.hypot(dx,dy)+.12,.16,.75+Math.cos(u)*.2,i%2?'#8f5a3a':'#9c6543');m.rotation.z=Math.atan2(dy,dx)}fuse(l);
 idle(city,17.2,1,-8.2,{top:'#22304c',bag:1},.9);idle(city,21.6,1,-7.8,{top:'#e8dcc4',long:1},-.6)}
/* the fire escape down the tall house */
{const g=grp(city,14,0,12),K='#23262d';for(const y of[5.1,8.1,11.1]){B(g,0,y,.45,3.4,.14,.9,K);B(g,0,y+.8,.88,3.4,.1,.1,K);for(const x of[-1.65,-.55,.55,1.65])B(g,x,y+.4,.88,.1,.8,.1,K)}for(const[y,q]of[[6.6,1],[9.6,-1]]){const l=B(g,0,y,.55,3.9,.14,.3,K);l.rotation.z=q*.88}fuse(g);B(city,7.2,3.2,20.5,.2,4.6,.2,'#2c3038')}
/* the bistro's tables on the cobbles, and lights strung across to the trees */
for(const[x,z,i]of[[7.6,15.6,0],[11.6,16.4,1]]){const t=grp(city,x,1,z);B(t,0,1,0,1.3,.15,1.3,'#f3ead8');B(t,0,.5,0,.2,1,.2,'#2c3038');B(t,.2,1.2,.1,.22,.3,.22,'#c0392f');for(const s of[-1.3,1.3])B(t,s,.35,0,.7,.7,.7,'#7a4e2d');fuse(t);for(const s of[-1.3,1.3])add(t,s,.05,0,{top:['#2f7dff','#e0a43a','#5f7f9a','#c8553d'][i*2+(s>0)],skin:SK[(i*2+(s>0)+1)%5],long:s>0},(p,q)=>{p.rotation.y=-s/1.3*Math.PI/2;p.L[0].rotation.x=p.L[1].rotation.x=-1.45;p.A[1].rotation.x=-.5-Math.max(0,Math.sin(q*1.3+i*2+s))*.9})}
for(let i=0;i<9;i++)B(city,7.4+i*.95,5.4-Math.sin(i/8*Math.PI)*.9,20.5,.26,.3,.26,'#ffe08a',1);
/* city life */
for(let i=0;i<5;i++){walk(city,RC(4,-23,24.5,-4),{bag:i%3===0,hat:i%4===0?pick(TP,i):0},1.3+H(i),i*17);walk(city,RC(4,4,24.5,23.6),{bag:i%2},1.3+H(i,2),i*16);walk(city,RC(-25,4,-4,24),{},1.3+H(i,3),i*15)}idle(city,5.2,1,-6,{wave:1},.6);
const wheels=(g,xs,z=1)=>xs.forEach(x=>[-z,z].forEach(k=>B(g,k,.45,x,.3,.9,.9,'#1b1f2a')));
const cars=[];const car=(pts,sp,off,mk)=>{const g=grp(sc),r=route(pts);mk(g);fuse(g);cars.push(g);tick(t=>{const[x,z,a]=r(t*sp+off);g.position.set(x,1+Math.abs(Math.sin(t*9+off))*.04,z);g.rotation.y=turn(g.rotation.y,a,.12)})};
const cab=c=>g=>{B(g,0,1.1,0,2,1,4.2,c);B(g,0,1.95,-.2,1.8,.8,2.2,c);B(g,0,1.95,.92,1.6,.55,.04,'#bfe6ff');B(g,0,1.95,-1.32,1.6,.55,.04,'#bfe6ff');for(const s of[-.92,.92])B(g,s,1.95,-.2,.04,.55,1.8,'#bfe6ff');B(g,.6,1.15,2.12,.4,.3,.04,'#fff3c4');B(g,-.6,1.15,2.12,.4,.3,.04,'#fff3c4');wheels(g,[-1.3,1.3],.95)},bus=(c,w)=>g=>{B(g,0,2.1,0,2.4,2.8,8,c);for(let i=-3;i<4;i++)for(const s of[-1.22,1.22])B(g,s,2.6,i*1.1,.04,.95,.8,w);B(g,0,2.5,4.02,2,1.2,.04,w);wheels(g,[-2.6,2.7],1.1)};
/* drive on the right: out along one lane, back along the other */
const NS=[[1.6,54],[1.6,-30],[-1.6,-30],[-1.6,54]],EW=[[-27,1.6],[27,1.6],[27,-1.6],[-27,-1.6]];
car(NS,6,0,cab('#ffc928'));car(NS,6,60,bus('#2f7dff','#e4f4ff'));car(NS,6,115,cab('#ffc928'));car(EW,5,10,cab('#ffc928'));car(EW,5,80,bus('#ffc928','#bfe6ff'));
{const g=grp(city,-5,1,10);B(g,0,1,0,1.4,1.2,2.6,'#fff');B(g,0,3,0,2.2,.25,3.2,'#ff5a4e');B(g,.6,2.2,-1.4,.1,1.6,.1,'#2c3444');B(g,.6,2.2,1.4,.1,1.6,.1,'#2c3444');wheels(g,[-.8,.8],.6);fuse(g);idle(city,-6.6,1,10,{hat:'#fff',top:'#fff',wave:1},1.4);
 const d=grp(city);B(d,0,.55,0,.45,.45,1,'#c98a3b');B(d,0,.85,.6,.45,.5,.5,'#c98a3b');for(const x of[-.15,.15])for(const z of[-.35,.35])B(d,x,.18,z,.14,.36,.14,'#a8703f');B(d,0,.85,-.6,.12,.45,.12,'#c98a3b');fuse(d);const r=route(RC(-22,-21,-7,-6));tick(t=>{const[x,z,a]=r(t*4);d.position.set(x,1+Math.abs(Math.sin(t*9))*.25,z);d.rotation.y=turn(d.rotation.y,a,.12)})}
/* port life */
walk(port,RC(-19,57,-5,58),{hat:'#ffc928',top:'#ff8a3d'});walk(port,RC(4.7,42,24.2,57.6),{bag:1,top:'#2f7dff'},1.7,20);idle(port,-38.5,1,56.5,{hat:'#ffc928',top:'#ff8a3d',wave:1},.4);idle(port,-4.4,1,57,{top:'#22304c',hat:'#fff',wave:1},.2);
{const s=grp(sc,-37,-1,69);s.rotation.y=Math.PI/2;B(s,0,-.3,0,8,3.4,27,'#c0392f');B(s,0,2.4,0,8.4,2.2,28,'#22304c');B(s,0,7,10.5,7,8,5,'#fff');B(s,0,9,7.9,6,1.6,.3,'#4cc3ff');B(s,0,12,11,2,3,2,'#ff7a2e');for(let i=0;i<3;i++)for(let k=0;k<2+i%2;k++)B(s,0,4.8+k*2.7,-9.5+i*5.6,6.4,2.6,5,CC[(i*2+k)%6]);fuse(s);tick(t=>{s.position.y=-1+Math.sin(t*.9)*.2;s.rotation.z=Math.sin(t*.7)*.008});
 const g=grp(sc,-40,0,0),ca=B(g,0,8,0,.14,18,.14,'#2c3444'),bx=B(g,0,0,0,2.6,2.6,5,'#ff5a4e');B(g,0,18.9,0,4,.5,2.4,'#2c3444');const sm=v=>v*v*(3-2*v);tick(t=>{const u=(t*.09)%1,z=u<.4?55:u<.5?55+sm((u-.4)*10)*14:u<.9?69:69-sm((u-.9)*10)*14,lo=u<.2?1-u*5:u<.4?0:u<.5?0:u<.7?(u-.5)*5:u<.9?1-(u-.7)*5:0,y=15-sm(Math.max(0,lo))*(z>62?5:12.5);g.position.z=z;bx.position.y=y;bx.visible=u<.7;ca.scale.y=17.5-y;ca.position.y=y+(17.5-y)/2+1})}
/* lettering in little blocks: a line of text centred on x, standing on y, facing +z */
const GL={A:'.#.#.####.##.#',B:'##.#.###.#.###.',C:'.###..#..#...##',D:'##.#.##.##.###.',E:'####..##.#..###',F:'####..##.#..#..',G:'.###..#.##.#.##',H:'#.##.####.##.#',L:'#..#..#..#..###',M:'#...###.###.#.##...##...#',N:'#..###.##.###..##..#',O:'####.##.##.####',R:'##.#.###.#.##.#',S:'####..###..####',T:'###.#..#..#..#.',U:'#.##.##.##.####',W:'#...##...##.#.###.###...#',Y:'#.##.#.#..#..#.',B2:''};GL.A='.#.#.#####.##.#';GL.H='#.##.#####.##.#';
const word=(g,text,x,y,z,q,c,d=.16)=>{const L=[...text].map(k=>GL[k]||''),W1=L.map(k=>k?k.length/5:1.5),tot=W1.reduce((a,b)=>a+b+1,-1);let u=x-tot*q/2;L.forEach((k,i)=>{const w=W1[i];for(let j=0;j<k.length;j++)if(k[j]==='#')B(g,u+(j%w+.5)*q,y+(4.5-Math.floor(j/w))*q,z,q*1.02,q*1.02,d,c);u+=(w+1)*q})};
{const g=grp(stan);word(g,'STANFORD GSB',5,1.13,11.06,.15,'#8c1515',.12);fuse(g)}
{const g=grp(yale),BLU='#1f4e9e';/* the blue Yale sign on the lawn, and a bench */const sg=grp(yale,3.6,1,6.6);sg.rotation.y=-.6;sg.scale.setScalar(.75);for(const x of[-2.2,2.2])B(sg,x,1.7,0,.22,3.4,.22,'#2c3444');B(sg,0,2.35,0,5.2,2.5,.22,'#00356b');word(sg,'YALE',0,2.35,.14,.19,'#ffffff',.08);word(sg,'LAW SCHOOL',0,1.45,.14,.105,'#ffffff',.08);fuse(sg);
 B(g,-7,1.6,7.4,3.4,.2,1,'#8b5a34');B(g,-7,2.2,6.95,3.4,.8,.16,'#8b5a34');for(const x of[-8.3,-5.7])B(g,x,1.3,7.4,.2,.6,.9,'#2c3444');fuse(g);idle(yale,-9.4,1,6.4,{top:BLU,bag:1},.4);idle(yale,12.6,1,9.6,{top:'#5b4a6b',wave:1,bag:1},-.6);idle(yale,4,1,3.4,{robe:1},-.4)}
/* a crew in Yale blue rowing past the north shore */
{const b=grp(sc);b.rotation.order='YXZ';B(b,0,.3,0,1,.5,15,'#f4f1ea');B(b,0,.3,8,.5,.4,2,'#f4f1ea');B(b,0,.3,-8,.5,.4,2,'#f4f1ea');fuse(b);const cr=[-5.4,-3.6,-1.8,0,1.8,3.6].map((z,i)=>{const p=person({skin:SK[i%5],hair:HR[i%5],top:'#1f4e9e'});p.position.set(0,.1,z);p.rotation.y=Math.PI;p.L.forEach(l=>l.rotation.x=-1.4);b.add(p);const o=grp(b,0,1,z);B(o,(i%2?1:-1)*2.6,-.3,0,4.4,.1,.12,'#c98f57');B(o,(i%2?1:-1)*4.8,-.4,0,1,.12,.45,'#ffffff');fuse(o);return[p,o]});tick(t=>{const u=t*.05,a=-1.78+Math.sin(u)*.3,d=Math.cos(u)>0?1:-1,x=Math.cos(a)*92,z=Math.sin(a)*92;b.position.set(x,Math.sin(t*1.2)*.1,z);b.rotation.y=turn(b.rotation.y,Math.atan2(-Math.sin(a)*d,Math.cos(a)*d),.03);const k=Math.sin(t*2.6);cr.forEach(([p,o])=>{p.rotation.x=k*.25;p.A.forEach(q=>q.rotation.x=-1.3+k*.4);o.rotation.y=k*.4;o.rotation.z=Math.cos(t*2.6)*.06})})}
/* the lighthouse beam */
{const l=grp(sc,6.5,17,-73.5);for(const s of[-1,1]){const m=B(l,s*9,0,0,16,.9,.9,'#fff3b8',1);m.material=new T.MeshBasicMaterial({color:'#fff3b8',transparent:true,opacity:.28,depthWrite:false})}tick(t=>l.rotation.y=t*.5)}
/* stanford life */
for(let i=0;i<3;i++){const g=grp(stan);for(const z of[-.7,.7])B(g,0,.45,z,.12,.8,.8,'#1b1f2a');B(g,0,.85,0,.12,.12,1.3,'#ff5a4e');fuse(g);const p=person({top:pick(TP,i,12),skin:SK[i],hair:HR[i+1]});p.position.y=.4;g.add(p);const r=route(RC(-6.4,-4.6,6.8,6.8));tick(t=>{const[x,z,a]=r(t*4+i*8.6);g.position.set(x,1,z);g.rotation.y=turn(g.rotation.y,a,.12);pose(p,t*10+i,.7)})}
walk(stan,RC(-8.6,-6,9.4,9.4),{bag:1,top:'#b3202c'});walk(stan,RC(-8.6,-6,9.4,9.4),{},1.6,25);idle(stan,11.4,1,11.4,{top:'#b3202c',wave:1},.4);idle(stan,12.8,1,11,{},-.8);idle(stan,-8.4,1,11.6,{top:'#b3202c'},.3);
/* tennis: a rally that never ends */
{const N0=grp(ten,.5,1,.5);for(const z of[-6,6])B(N0,0,1.1,z,.3,2.2,.3,'#2c3444');B(N0,0,1.75,0,.16,.28,12,'#ffffff');for(let k=0;k<3;k++)B(N0,0,.45+k*.42,0,.07,.08,12,'#dfe6ee');for(let k=0;k<13;k++)B(N0,0,.9,-6+k,.07,1.6,.07,'#dfe6ee');
 for(const[x,z]of[[-.7,-7.6],[.7,-7.6],[-.7,-6.6],[.7,-6.6]])B(N0,x,1.6,z,.16,3.2,.16,'#ffffff');B(N0,0,3.2,-7.1,1.7,.2,1.4,'#1f4e9e');B(N0,0,3.9,-7.7,1.7,1.3,.2,'#1f4e9e');fuse(N0);const um=person({top:'#ffffff',leg:'#22304c',hat:'#ffffff',skin:SK[2]});um.position.set(0,2.6,-7);um.L.forEach(l=>l.rotation.x=-1.45);N0.add(um);
 const TS=1.35,zs=n=>Math.sin(n*2.4)*2.6+Math.sin(n*1.1)*1.2,ball=B(ten,0,2,0,.6,.6,.6,'#e6ff3a',1),pl=[0,1].map(s=>{const g=person({skin:SK[s?3:0],hair:HR[s?1:2],long:s,top:'#ffffff',leg:s?'#ffffff':'#1f4e9e',hat:s?'#ff5a8a':'#ffffff'});const a=g.A[1];B(a,0,-.85,.1,.12,.6,.12,'#2c3444');B(a,0,-1.45,.1,.62,.8,.1,s?'#ff5a8a':'#ffc928');fuse(a);g.scale.setScalar(1.45);ten.add(g);return g});
 tick(t=>{const n=Math.floor(t/TS),u=t/TS-n,d=n%2?-1:1,x0=-9.4*d,x1=9.4*d,z0=zs(n),z1=zs(n+1);const y=u<.68?1.9+Math.sin(u/.68*Math.PI)*2.3-u/.68*1.6:.3+Math.sin((u-.68)/.32*Math.PI*.55)*1.8;ball.position.set(.5+x0+(x1-x0)*u,1+y,.5+z0+(z1-z0)*u);
  pl.forEach((g,s)=>{const m=(n%2)===s?n:n-1,k=(t/TS-m)/2,e=k*k*(3-2*k),z=zs(m)+(zs(m+2)-zs(m))*e,h=(t/TS-m),sw=h<.25?h/.25:h>1.72?-(h-1.72)/.28*.8:0;g.position.set(.5+(s?10.4:-10.4),1,.5+z);g.rotation.y=(s?-1:1)*Math.PI/2;pose(g,t*9,Math.min(.7,Math.abs(zs(m+2)-zs(m))*.2)*Math.sin(Math.min(1,k)*Math.PI));g.A[1].rotation.x=sw>0?-1.2-sw*1.6:sw<0?-1.2-sw*1.9:-1.1;g.A[1].rotation.z=.25;g.hop=0})});
 [[-7,0],[-5,3],[5,1],[7,4]].forEach(([x,i])=>{const p=person({skin:SK[i%5],hair:HR[i%5],top:TP[i+2],leg:'#34405c'});p.scale.setScalar(1.15);p.position.set(x+.5,1.35,7.5);p.rotation.y=Math.PI;p.L.forEach(l=>l.rotation.x=-1.45);ten.add(p);tick(t=>{const c=Math.sin(t*.7+i)>.5;p.A[0].rotation.x=p.A[1].rotation.x=c?-1.5:-.5;p.A[0].rotation.z=c?.3+Math.sin(t*14)*.2:0;p.A[1].rotation.z=c?-.3-Math.sin(t*14)*.2:0})})}
/* submarine base life: one boat alongside with its crew, one slipping in and out of its pen */
{const mk=()=>{const g=grp(base),a='#3b4966',b='#2a354f';B(g,0,-.2,0,3.4,2,11,a);B(g,0,.85,0,2.2,.35,11.4,b);B(g,0,-1.2,0,2.8,.8,11,'#b23a30');B(g,0,-.2,6.1,2.7,1.7,1.4,a);B(g,0,-.2,7.1,1.7,1.1,.8,a);B(g,0,-.2,-6.3,2.4,1.5,1.8,a);B(g,0,-.2,-7.6,1.3,1,1.2,b);B(g,0,.9,-7.6,.3,2.2,1.2,b);B(g,0,-.2,-7.6,4,.3,1.1,b);B(g,0,2.2,1.6,1.5,2.6,3.2,a);B(g,0,2.6,2,4,.25,1.1,b);B(g,0,3.55,1.6,1.6,.2,3.3,b);B(g,.2,4.5,1.2,.2,2,.2,b);B(g,.2,5.4,1.4,.3,.35,.6,b);B(g,-.3,4.2,2,.14,1.4,.14,'#c9d2e2');for(const z of[-2,-3.4,-4.8])B(g,0,1.06,z,1.1,.12,.9,'#55658a');for(const x of[-.77,.77])B(g,x,2.3,1.6,.04,.8,.9,'#ffffff');return fuse(g)},SA={top:'#ffffff',leg:'#ffffff',hat:'#ffffff'},OF={top:'#1f3a68',leg:'#1f3a68',hat:'#ffffff'};
 const s1=mk();live.push({id:'submarine',o:s1,at:[0],r:4});s1.position.set(-4.5,0,7);tick(t=>{s1.position.y=.1+Math.sin(t*1.1)*.1;s1.rotation.z=Math.sin(t*.8)*.02});
 for(const[z,i]of[[4.6,0],[-1.6,2],[-3,1],[-4.4,3]]){const p=person({...SA,skin:SK[i],hair:HR[i]});p.position.set(0,1.05,z);p.rotation.y=1.4;p.scale.setScalar(.9);s1.add(p);tick(t=>p.A[0].rotation.x=i?0:-2.5+Math.sin(t*5)*.4)}
 const s2=mk(),cp=person({...OF,skin:SK[2],hair:HR[1]});live.push({id:'submarine',o:s2,at:[0],r:4});cp.position.set(0,3.6,1.2);cp.scale.setScalar(.85);s2.add(cp);tick((t,dt)=>{const u=(t+9)%40/40,e=q=>q*q*(3-2*q),k=u<.2?0:u<.45?e((u-.2)/.25):u<.6?1:u<.85?1-e((u-.6)/.25):0,mv=(u>.2&&u<.45)||(u>.6&&u<.85);s2.position.set(5.5,.1+Math.sin(t*1.1+1)*.1,-4.6+k*12.4);cp.A[1].rotation.x=mv?-2.5+Math.sin(t*5)*.35:0;if(mv&&dt&&smoke&&Math.random()<dt*14)smoke(43.5+R0(1.2),.3,38+s2.position.z+(u<.5?-7.5:7.5),R0(.8),.6,R0(.8),.5,'#ffffff',1.4)});
 const rd=grp(base,.5,17.2,-11.5);B(rd,0,.6,0,.3,1.2,.3,'#4b515c');B(rd,0,1.5,0,3.4,.9,.35,'#e8eef5');B(rd,0,1.5,.35,.3,.3,.6,'#e8322b');fuse(rd);tick(t=>rd.rotation.y=t*1.5);
 const fp=grp(base,-9.5,1,14.6);B(fp,0,4,0,.22,8,.22,'#ffffff');fuse(fp);const fg=B(fp,1.5,7,0,2.8,1.7,.14,'#1f3a68'),st=B(fp,1.5,7,0,2.82,.45,.18,'#ffc928');fg.keep=st.keep=1;tick(t=>{fg.rotation.y=st.rotation.y=Math.sin(t*3)*.16});
 walk(base,[[.5,1],[.5,13],[.5,13.1]],SA,1.6);walk(base,[[10,1],[10,14.5]],OF,1.5,6);idle(base,.5,1,9,{...OF,wave:1},1.2);idle(base,-9.4,1,9.5,SA,1.4);idle(base,9.8,1,9.6,SA,-1.4)}
/* houston life: a rocket that lifts off, comes home and lands */
let smoke=null;{const k=grp(hou,-3,2,-1),w='#ffffff',b='#1d2230';for(const[y,h,q]of[[4,8,3],[10,4,2.6],[13.4,3,2]])B(k,0,y,0,q,h,q,w);B(k,0,8.2,0,3.06,.8,3.06,b);B(k,0,12.1,0,2.4,.5,2.4,b);B(k,0,15.4,0,1.3,1.2,1.3,w);B(k,0,16.8,0,.5,1.8,.5,'#e2492f');for(const[x,z]of[[1.9,0],[-1.9,0],[0,1.9],[0,-1.9]])B(k,x,1.4,z,x?1:.4,2.8,z?1:.4,'#e2492f');B(k,.76,4.4,1.52,1.2,3,.06,b);B(k,0,-.3,0,1.8,.7,1.8,'#4b515c');fuse(k);
 const fl=B(k,0,-2.2,0,1.5,3.4,1.5,'#ffc928',1),fr=B(k,0,-1.6,0,.8,2.2,.8,'#ffffff',1);
 tick((t,dt)=>{/* 14 s on the pad, then up, and back down to the same spot */const u=(t+3)%34,up=u<18?0:u<26?Math.pow((u-18)/8,2.4)*95:u<27?95:95*Math.pow((34-u)/7,2.2),on=u>16.4&&u<26||u>27,big=u>16.4&&u<26?1.35:1;k.position.y=2+up;k.visible=up<92;fl.visible=fr.visible=on;const f=.8+Math.sin(t*40)*.2;fl.scale.set(1.5*big,3.4*f*big,1.5*big);fl.position.y=-.6-1.7*f*big;if(on&&dt&&up<90&&smoke){const n=up<12?5:2;for(let i=0;i<n;i++)if(Math.random()<dt*32)smoke(-17+R0(1),Math.max(2,up-1),30+R0(1),R0(up<12?6:1),up<12?.8:-1,R0(up<12?6:1),1+Math.random()*1.2,'#ffffff',2.6)}});}
idle(hou,2,1,.6,{top:'#fff',wave:1},-.6);idle(hou,1.6,1,4.4,{hat:'#d9b27a',top:'#2f5fb3'},.8);
/* rig life: the pumpjack nods. The crank turns, a pitman arm on each side drives the back of the beam, and the horsehead lifts the rod out of the well */
{const g=grp(sc,-28,2,32),K='#23262e',K2='#343842',RD='#8f2a1c',VX=.9,VY=6.9,AR=3.6,CX=-2.6,CY=2.5,CR=1,LP=4.35;
 B(g,-.2,.2,0,7.4,.4,2.2,K2);for(const s of[-1,1])for(const e of[-1,1]){const m=B(g,VX+e*.8,3.5,s*.75,.42,6.9,.42,K);m.rotation.z=e*.2;m.rotation.x=-s*.08}
 for(const y of[1.7,3.4,5])B(g,VX,y,0,2.5-y*.32,.24,1.7,K);for(let k=0;k<6;k++)B(g,VX-1.75+k*.17,.9+k*.95,0,.14,.14,.9,'#6f7784');for(const s of[-1,1]){const m=B(g,VX-1.32,3.4,s*.42,.14,6,.14,'#6f7784');m.rotation.z=-.18}
 B(g,VX,VY,0,.9,.6,1.7,K2);B(g,CX,1.3,0,1.7,1.9,1.3,K);B(g,CX,2.5,0,1.1,.9,1,K2);B(g,CX-1.7,.95,0,1.2,1.1,1.1,'#4b515c');
 for(const x of[-4.4,-2.9,-1.4])B(g,x,.2,2.4,.16,1.7,.16,'#d8a22a');B(g,-2.9,1,2.4,3.2,.14,.14,'#d8a22a');B(g,-2.9,.5,2.4,3.2,.14,.14,'#d8a22a');
 B(g,5,-.5,0,1,1,1,'#4b515c');B(g,5,.4,0,.6,.9,.6,'#6f7784');B(g,5,.2,.9,.4,.4,1.6,'#6f7784');fuse(g);
 const bm=grp(g,VX,VY,0);B(bm,-.4,.3,0,7.2,.8,.8,K);B(bm,-AR,-.05,0,.6,.5,2.5,K2);for(const[x,y,w,h]of[[3.35,1.35,.7,1],[3.55,.35,1.1,1.2],[3.6,-.8,1.2,1.2],[3.4,-1.8,.8,.9]])B(bm,x,y,0,w,h,.9,RD);fuse(bm);
 const ck=grp(g,CX,CY,0);for(const s of[-1,1]){B(ck,-.35,0,s*.95,2.9,.75,.35,K);B(ck,-1.5,0,s*1,1.1,1.5,.5,RD)}fuse(ck);const pt=[-1,1].map(s=>B(g,0,0,s*1.25,.24,LP,.24,K2)),rod=B(g,5,3,0,.16,1,.16,'#c9d0d8'),bar=B(g,5,3,0,.6,.35,.8,K);
 tick(t=>{const a=-t*1.5,px=CX+Math.cos(a)*CR,py=CY+Math.sin(a)*CR,dx=px-VX,dy=py-VY,d=Math.hypot(dx,dy),e=Math.atan2(dy,dx)-Math.acos(Math.max(-1,Math.min(1,(AR*AR+d*d-LP*LP)/(2*AR*d)))),ex=VX+Math.cos(e)*AR,ey=VY+Math.sin(e)*AR,q=Math.atan2(-Math.sin(e),-Math.cos(e));
  bm.rotation.z=q;ck.rotation.z=a;for(const m of pt){m.position.set((px+ex)/2,(py+ey)/2,m.position.z);m.rotation.z=Math.atan2(ey-py,ex-px)-Math.PI/2}const hy=VY-1.9+Math.sin(q)*4,lo=3+Math.sin(q)*4;rod.scale.y=hy-.8;rod.position.y=(hy+.8)/2;bar.position.y=lo});
 const h={top:'#c0392f',leg:'#34507a',hat:'#7a4a2c'};for(const[x,z,r,o]of[[1.2,3.2,.2,{...h,wave:1}],[-3.6,3.4,-.2,{...h,top:'#e9dcc0'}]]){const p=idle(g,x,-1,z,o,r);B(p,0,2.5,0,1.7,.1,1.6,'#7a4a2c')}}
/* the study shop: a barista, people at laptops and books, and steam off the coffee */
{const g=grp(sc,-14.5,1,0);B(g,0,5.55,15.98,11,1.5,.2,'#3f5f2f');word(g,'MATCHA',-2.75,5.13,16.12,.165,'#fff6df');word(g,'COFFEE',2.8,5.13,16.12,.165,'#fff6df');
for(const x of[-7.6,0,7.6])B(g,x,2.4,22.4,.2,4.8,.2,'#8a5a35');for(let i=0;i<13;i++)B(g,-7.2+i*1.2,4.5-Math.sin((i%6.5)/6.5*Math.PI)*.5,22.4,.26,.3,.26,'#ffe08a',1);
const study=(x,z,i,pr)=>{const t=grp(g,x,0,z);B(t,0,.95,0,2.6,.18,1.4,'#c98f57');B(t,0,.45,0,.25,.9,.25,'#6b4326');for(const s of[-.7,.7])B(t,s,.35,-1.35,.8,.7,.7,'#8a5a35');B(t,-.7,1.08,.05,.8,.08,.55,'#c9d0d6');const l=B(t,-.7,1.35,.36,.8,.55,.07,'#aeb7c0');l.rotation.x=.25;B(t,.65,1.07,0,.75,.08,.5,'#ffffff');B(t,0,1.2,.2,.24,.32,.24,i&1?'#8fb65a':'#fbf6ea');
if(pr){B(t,0,2.3,.5,.14,3,.14,'#e8dcc4');B(t,0,3.75,.5,3.6,.25,2.6,pr);B(t,0,4,.5,2.2,.25,1.5,pr)}fuse(t);
[-.7,.7].forEach((s,k)=>add(t,s,0,-1.3,{skin:SK[(i+k)%5],hair:HR[(i*2+k)%5],long:(i+k)%2,top:['#e8dcc4','#5f7f9a','#c8553d','#8fb65a','#3f4a5c','#e0a43a'][(i*2+k)%6]},(p,u,n)=>{p.L[0].rotation.x=p.L[1].rotation.x=-1.45;p.position.y=-.02;p.A[0].rotation.x=p.A[1].rotation.x=-1.05+(k?Math.sin(u*.6+n)*.05:Math.sin(u*9+n)*.07);p.rotation.y=Math.sin(u*.3+n)*.12}))};
study(-5,20.2,0,'#fff6df');study(0,18.6,1);study(5,20.2,2,'#a3c76c');study(-4.6,12.2,3);
add(g,2,0,9.4,{top:'#fbf6ea',leg:'#3f5f2f',hat:'#3f5f2f',skin:SK[1]},(p,t)=>{p.A[1].rotation.x=-1.1+Math.sin(t*2.4)*.35;p.rotation.y=Math.sin(t*.5)*.3});
tick((t,dt)=>{if(dt&&smoke&&Math.random()<dt*3)smoke(-18+R0(.8),13.4,10+R0(.8),R0(.2),1.2,R0(.2),.45,'#ffffff',2.4)})}
/* spa life: six in the hot tub with the jets on, one cooling off on the sauna's porch, and one with a towel on the way across */
{const g=grp(sc,66,0,28),w=B(g,0,2.45,0,6,.3,6,'#4fd3e0',1),bath=(i,o)=>({skin:SK[i%5],hair:HR[i%5],top:SK[i%5],leg:o,long:i%2});w.keep=1;
for(const[x,z,i,r]of[[-2.3,-1.9,0,.8],[0,-2.35,4,0],[2.3,-1.8,1,-.8],[-2.35,.9,3,1.6],[2.35,1,2,-1.6],[.5,2.3,5,3.1]])add(g,x,1.2,z,bath(i,'#2f5fb3'),(p,t,n)=>{p.rotation.y=r+Math.sin(t*.5+n)*.25;p.A[0].rotation.x=p.A[1].rotation.x=-1.25+Math.sin(t*1.3+n)*.12});
const bb=[];for(let i=0;i<34;i++)bb.push(B(g,0,0,0,.26,.16,.26,'#ffffff',1));tick(t=>bb.forEach((m,i)=>{const u=(t*(.7+H(i,91)*.6)+H(i,92))%1;m.position.set((H(i,93)-.5)*5.4,2.62,(H(i,94)-.5)*5.4);m.scale.setScalar(.08+Math.sin(u*Math.PI)*.24)}));
/* the barrel: cedar staves round a cylinder, metal bands, a porch with a bench, and a glass door in the round front wall */
{const b=grp(sc,74.2,3.55,26.6),R=2.45,N=20,CE=['#c08048','#b37440','#cb8d54'],hoop=(rr,z,l,c,h)=>{for(let i=0;i<N;i++){const a=i/N*Math.PI*2,m=B(b,Math.sin(a)*rr,Math.cos(a)*rr,z,2*Math.PI*rr/N+.05,h,l,Array.isArray(c)?c[(i*7)%3]:c);m.rotation.z=-a}},disc=(z,c)=>{for(let k=0;k<12;k++){const y=-2.2+k*.4;B(b,0,y,z,2*Math.sqrt(Math.max(.2,R*R-y*y))-.1,.38,.18,c[(k*5)%3])}};
 hoop(R,0,6.4,CE,.22);for(const z of[-2.7,-.2,2.3])hoop(R+.13,z,.22,'#3c4149',.12);disc(-3,CE);disc(1.7,['#d79a5e','#cf9054','#dda568']);
 B(b,0,-.35,1.82,1.5,3,.1,'#6b4326');B(b,0,-.35,1.87,1.16,2.66,.08,'#ffcf7a',1);B(b,.42,-.4,1.96,.1,.6,.08,'#3c4149');for(const x of[-1.45,1.45])B(b,x,.5,1.82,.6,.6,.08,'#ffcf7a',1);
 B(b,0,-1.85,2.45,2.9,.14,1.3,'#a96a38');for(const s of[-1,1])B(b,s*1.6,-1.25,2.45,.8,.16,1.3,'#d79a5e');for(const z of[-2.2,2.2])B(b,0,-2.4,z,3.4,.7,.6,'#6b4326');B(b,.2,3.05,-2,.5,1.7,.5,'#4a4f58');B(b,.2,4,-2,.8,.16,.8,'#4a4f58');fuse(b)}
const q=add(sc,72.6,1.62,29.1,bath(4,'#ffffff'),(p,t)=>{p.L[0].rotation.x=p.L[1].rotation.x=-1.45;p.rotation.y=.5+Math.sin(t*.4)*.2});q.rotation.y=0;
const tw=idle(sc,70.3,1,30.8,{...bath(0,'#ffffff'),wave:1},.3);B(tw,.55,1.42,0,.34,.14,.7,'#ffffff');
tick((t,dt)=>{if(!dt||!smoke)return;if(Math.random()<dt*7)smoke(66+R0(2.6),2.9,28+R0(2.6),R0(.25),1.1,R0(.25),.35+Math.random()*.35,'#ffffff',2.4);if(Math.random()<dt*2.5)smoke(74.4,7.7,24.6,.3+R0(.2),1.3,R0(.2),.5,'#ffffff',2.6)})}
/* Korea life: two in hanbok under the tree, jars by the wall, leaves coming down */
{const g=grp(sc,-37,1,31);const hb=(x,z,a,b,ry,w)=>{const p=idle(g,x,0,z,{top:a,leg:'#ffffff',hair:'#1b1512',skin:SK[1],wave:w},ry);B(p,0,.62,0,1.15,.8,.95,b);B(p,0,.95,0,.95,.3,.75,b);B(p,.1,1.15,.26,.16,.5,.06,'#ffffff')};hb(-4.6,3.2,'#ffd84a','#d9366f',.1,1);hb(-2.6,3.7,'#7fc8b4','#2f5fb3',-.3,0);
for(const[x,z,k]of[[1.5,3.6,1],[2.7,3.4,.8],[2.1,2.4,.7]]){const j=grp(g,x,0,z);B(j,0,.55*k,0,1.1*k,1.1*k,1.1*k,'#6d3a22');B(j,0,1.15*k,0,.8*k,.25*k,.8*k,'#54301c');fuse(j)}
const lf=[];for(let i=0;i<16;i++)lf.push(B(g,0,0,0,.34,.1,.34,i%2?'#ffc928':'#ffe07a'));tick(t=>lf.forEach((m,i)=>{const u=(t*.07+i*.31)%1;m.position.set(Math.cos(i*2.4)*(2.5+i%4)+Math.sin(t*1.3+i)*.7,8.5-u*8.4,Math.sin(i*2.4)*(2.5+i%3)+Math.cos(t+i)*.5);m.rotation.set(t*1.5+i,t+i,0)}))}
/* the ranch gate, a Texas flag, and bluebonnets along the fence */
{const g=grp(ran),W='#8b5a34',x0=1;for(const s of[-1,1]){B(g,x0+s*4.6,3.6,9.2,.6,6,.6,W);B(g,x0+s*4.6,6.8,9.2,.9,.4,.9,'#6d4527')}B(g,x0,6.2,9.2,10.4,1.9,.35,'#a86c40');B(g,x0,7.2,9.2,11,.25,.6,W);word(g,'HOUSTON',x0,5.5,9.42,.27,'#fff4dc');
 for(let i=0;i<26;i++){const x=-7.5+H(i,81)*15,z=8.8+H(i,82)*1.6;if(Math.abs(x-x0)<1.4)continue;B(g,x,1.2,z,.14,.5,.14,'#3f9f4a');B(g,x,1.65,z,.34,.55,.34,i%5?'#3f5fd0':'#ffffff')}
 B(g,8.4,6.4,8.6,.24,11.4,.24,'#e8eef5');B(g,8.4,12.2,8.6,.5,.4,.5,'#ffc928');fuse(g);const f=grp(ran,8.4,10,8.6);B(f,1.05,0,0,1.9,3.4,.1,'#1f3f8f');B(f,3.85,.85,0,3.7,1.7,.1,'#ffffff');B(f,3.85,-.85,0,3.7,1.7,.1,'#c8202f');for(const s of[-1,1]){const z=s*.08;B(f,1.05,.12,z,.3,1.3,.04,'#ffffff');B(f,1.05,.22,z,1.3,.32,.04,'#ffffff');B(f,.78,-.42,z,.3,.75,.04,'#ffffff').rotation.z=-.5;B(f,1.32,-.42,z,.3,.75,.04,'#ffffff').rotation.z=.5}fuse(f);tick(t=>f.rotation.y=Math.PI+Math.sin(t*1.7)*.22)}
/* ranch life: longhorns grazing and ambling, a cowhand, a wind pump */
const longhorn=(c,p)=>{const g=new T.Group(),b=(...a)=>B(g,...a);b(0,1.35,0,1.15,1.15,2.5,c);b(0,1.98,.75,.9,.25,.8,c);b(.3,1.45,-.3,.62,.8,.9,p);b(-.4,1.3,.55,.42,.6,.6,p);b(0,1.2,-1.32,.14,1,.14,c);b(0,.68,-1.32,.24,.25,.2,'#3a2618');fuse(g);
 g.L=[[-.38,.9],[.38,.9],[-.38,-.9],[.38,-.9]].map(([x,z])=>{const l=grp(g,x,.85,z);B(l,0,-.4,0,.3,.85,.3,c);B(l,0,-.78,0,.32,.14,.32,'#3a2618');return fuse(l)});
 const h=g.h=grp(g,0,1.75,1.2),q=(...a)=>B(h,...a);q(0,.1,.45,.66,.68,.8,c);q(0,-.06,.95,.5,.44,.35,'#f0cdb0');for(const s of[-1,1]){q(s*.34,.2,.62,.04,.14,.14,'#14141a');q(s*.5,.2,.2,.4,.16,.2,c);q(s*.75,.5,.3,.95,.2,.2,'#fff4dc');q(s*1.38,.62,.3,.5,.18,.18,'#fff4dc');q(s*1.62,.88,.3,.17,.42,.17,'#8d7a62')}fuse(h);g.scale.setScalar(1.5);ran.add(g);return g};
[[[-4,-3.4],[3.6,-3],'#c9622f','#fff4e4'],[[4.4,-1],[-1,1.6],'#f3e6d0','#a5502c'],[[.4,5.2],[4.2,2.4],'#a8512a','#fff4e4'],[[-5,.4],[-.6,-1.2],'#d08a4e','#fff4e4'],
 [[-27,-3.4],[-24.6,-.4],'#c9622f','#fff4e4'],[[-33,-6.6],[-29.4,-6],'#8a4527','#fff4e4'],[[-16.4,-2],[-14.4,.4],'#f3e6d0','#a5502c']].forEach(([a,b,c,p],i)=>{const g=longhorn(c,p);let px=a[0],pz=a[1];tick((t,dt)=>{const u=(t*.035+i*.27)%1,sm=v=>v*v*(3-2*v),k=u<.3?0:u<.5?sm((u-.3)*5):u<.8?1:1-sm((u-.8)*5),x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,go=u>.3&&u<.5||u>.8,back=u>=.8||u<.3;
 g.position.set(x,1,z);const an=back?Math.atan2(a[0]-b[0],a[1]-b[1]):Math.atan2(b[0]-a[0],b[1]-a[1]);g.rotation.y=dt?turn(g.rotation.y,an,.04):an;g.L.forEach((l,j)=>l.rotation.x=go?Math.sin(t*5+(j===0||j===3?0:Math.PI))*.45:0);const eat=go?.05:.62+Math.sin(t*2.4+i)*.1;g.h.rotation.x+=(eat-g.h.rotation.x)*(dt?.05:1)})});
{const g=idle(ran,1.4,1,7,{top:'#2f5fb3',hat:'#c99a5b',leg:'#34507a',wave:1},.35);B(g,0,2.5,0,1.7,.1,1.6,'#c99a5b');B(g,0,2.72,0,.75,.35,.75,'#c99a5b')}
{const w=grp(ran,6,1,-6);for(const x of[-.6,.6])for(const z of[-.6,.6])B(w,x*.8,3.6,z*.8,.16,7.2,.16,'#8b97b0');for(const y of[2,4.2,6.4])B(w,0,y,0,1.1,.12,1.1,'#8b97b0');B(w,0,7.5,-.9,.12,.9,1.5,'#e2492f');fuse(w);const f=grp(w,0,7.5,.7);for(let i=0;i<6;i++){const m=B(f,Math.sin(i*Math.PI/3)*1,Math.cos(i*Math.PI/3)*1,0,.5,1.5,.1,i%2?'#ffffff':'#dfe5ee');m.rotation.z=-i*Math.PI/3}fuse(f);tick(t=>f.rotation.z=t*1.5)}
/* one skier has ducked the rope and is floating down the back in deep powder, with a drop off the rocks halfway */
{const g=person({skin:SK[1],hair:HR[1],top:'#ff8a3d',leg:'#19b38a',hat:'#22304c'});for(const x of[-.26,.26])B(g,x,.03,.15,.28,.1,2.4,'#ffc928');for(const x of[-.8,.8])B(g,x,.75,-.1,.07,1.5,.07,'#2c3444');B(g,0,1.95,.42,.8,.26,.06,'#4cc3ff');B(g,0,1.15,-.42,.62,.8,.4,'#e2392f');g.scale.setScalar(1.3);sc.add(g);let py=null;
 tick((t,dt)=>{const u=(t*.045+.3)%1.12,m=2.5+Math.min(1,u)*21,[x,z]=line(m),[x2,z2]=line(m+.4),gy=top(Math.floor(x),Math.floor(z))+1,j=u>.44&&u<.56?Math.sin((u-.44)/.12*Math.PI)*3.6:0,y=gy+j;py=py===null||u<.02||!dt?y:py+(y-py)*Math.min(1,dt*7);const v=Math.cos(m*.62);g.position.set(x,py-.15,z);g.rotation.set(j?-.25:.12,Math.atan2(x2-x,z2-z),v*.3);g.A.forEach((a,i)=>{a.rotation.x=j?-2.4:-.8;a.rotation.z=j?(i?.9:-.9):0});g.visible=u<1;
  if(dt&&smoke&&!j&&u>.02&&u<.98)for(let i=0;i<3;i++)if(Math.random()<dt*26)smoke(x+R0(.5),py+.3,z+R0(.5),-(x2-x)*4+R0(1.6),1.6+Math.random()*1.4,-(z2-z)*4+R0(1.6),.45+Math.random()*.55,'#ffffff',.9)})}
/* a cowhand riding the big pasture */
{const h=grp(sc),C='#7a4a2c';B(h,0,1.7,0,1.1,1.2,2.6,C);B(h,0,2.6,1.4,.6,1.5,.7,C);B(h,0,3.3,1.85,.6,.6,1.2,C);B(h,0,3,1.05,.3,1.4,.3,'#2b1a10');B(h,0,1.6,-1.45,.3,1.4,.3,'#2b1a10');B(h,0,2.35,-.1,1.2,.2,1.1,'#c0392f');fuse(h);h.L=[[-.38,.95],[.38,.95],[-.38,-.95],[.38,-.95]].map(([x,z])=>{const l=grp(h,x,1.2,z);B(l,0,-.6,0,.32,1.2,.36,C);return fuse(l)});const p=person({top:'#2f5fb3',leg:'#34507a',skin:SK[1],hair:HR[0]});B(p,0,2.5,0,1.7,.1,1.6,'#c99a5b');B(p,0,2.72,0,.75,.35,.75,'#c99a5b');p.L.forEach((l,i)=>{l.rotation.x=-.5;l.rotation.z=i?.6:-.6});p.position.set(0,1.75,-.1);h.add(p);h.scale.setScalar(1.25);const rt1=route([[-32.5,41.6],[-23,41.6],[-22.5,48],[-28,50.5],[-32.5,48]]);tick(t=>{const[x,z,a]=rt1(t*2.6);h.position.set(x,1+Math.abs(Math.sin(t*5))*.12,z);h.rotation.y=turn(h.rotation.y,a,.07);h.L.forEach((l,j)=>l.rotation.x=Math.sin(t*6+(j===0||j===3?0:Math.PI))*.5);p.A.forEach(q=>q.rotation.x=-.9)})}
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
 /* steam off both towers, and the sign on the reactor */
 for(const cx of[56.5,69.5]){const g2=grp(sc,cx,19.5,-11.5),st=[];for(let i=0;i<9;i++){const m=B(g2,0,0,0,3,3,3,'#ffffff');m.castShadow=m.receiveShadow=false;st.push(m)}tick(t=>st.forEach((m,i)=>{const u=(t*.09+i/9+cx*.1)%1;m.position.set(Math.sin(i*3+t*.4)*1.5+u*5,u*15,Math.cos(i*2)*1.4);m.scale.setScalar(.01+Math.sin(Math.min(1,u*1.15)*Math.PI)*3.4)}))}
 {const g=grp(sc,63.5,6,-1.5),K='#1b1f2a';B(g,0,0,0,2.7,2.7,.2,K);B(g,0,0,.08,2.4,2.4,.2,'#ffc928');B(g,0,0,.2,.46,.46,.12,K);for(let i=0;i<3;i++){const a=Math.PI/2+i*Math.PI*2/3,m=B(g,Math.cos(a)*.72,Math.sin(a)*.72,.2,.62,.78,.12,K);m.rotation.z=a}fuse(g);idle(sc,60.5,1,-1.2,{top:'#f4f6f8',hat:'#ffffff',wave:1},.3)}
 const r=grp(comp,9,1,9.5);B(r,0,.4,0,1.8,.8,1.8,'#23304a');const a=grp(r,0,.8,0);B(a,0,1.5,0,.7,3,.7,'#ff8a3d');const b=grp(a,0,3,0);B(b,1.4,0,0,2.8,.55,.55,'#ff8a3d');B(b,2.8,-.5,0,.3,1,.7,'#23304a');B(b,2.8,-1.2,0,1.1,.18,1.1,'#1e8f5f');tick(t=>{a.rotation.y=Math.sin(t*.8)*1.3;b.rotation.z=Math.sin(t*1.6)*.35+.15})}
walk(comp,RC(-9.5,1,9.5,3.6),{top:'#fff',leg:'#fff'});idle(comp,6.4,1,12.4,{top:'#fff',wave:1},.4);idle(comp,-5,1,1,{top:'#2f7dff'},2.6);
/* courts life */
{const j=person({skin:'#a8683f',hair:'#d8d2c8',robe:1,top:'#1d2230'});j.position.set(0,7,-9.6);cour.add(j);folk.push(j);j.hop=0;j.w=new T.Vector3(0,7,-51);const gv=grp(cour,1.3,10,-8.4);B(gv,0,.55,0,.12,1.1,.12,'#6d4527');B(gv,0,1.1,0,.35,.35,.8,'#6d4527');fuse(gv);tick(t=>{const u=(t*.8)%2;gv.rotation.z=u<.9?-.2:-Math.abs(Math.sin((u-.9)*8.6))*1.25;j.A[1].rotation.x=-1.4});
 for(let i=0;i<5;i++)idle(cour,-9.4,7,-10.4+i*1.2,{},1.57);for(const x of[-8,-6,5,7])idle(cour,x,6,-.9,{},Math.PI);idle(cour,-3.2,6,-6,{top:'#22304c',bag:1,wave:1},2.6);idle(cour,3.4,6,-6,{top:'#5b4a6b',bag:1},-2.6);
 const s=grp(cour,-2.6,1,10.6);B(s,0,.3,0,2.6,.6,1.8,'#d9a521');B(s,0,3.6,0,.45,6.4,.45,'#ffc928');fuse(s);const b=grp(s,0,6.8,0);B(b,0,0,0,7,.35,.35,'#ffc928');B(b,0,.4,0,.8,.8,.8,'#ffc928');fuse(b);const pn=[-3.3,3.3].map((x,i)=>{const p=grp(b,x,0,0);for(const k of[-.7,.7])B(p,k,-1.3,0,.08,2.6,.08,'#d9a521');B(p,0,-2.6,0,2.2,.25,1.8,'#ffc928');B(p,0,-2.1,0,.9,.8,.9,i?'#ff5a4e':'#2f7dff');return fuse(p)});tick(t=>{const a=Math.sin(t*.9)*.2;b.rotation.z=a;pn.forEach(p=>p.rotation.z=-a)})}
walk(cour,RC(-6,10,14,16),{top:'#22304c',bag:1});walk(cour,RC(-6,10,14,16),{top:'#5b4a6b',bag:1},1.5,40);idle(cour,8,1,12,{},-1);
/* yale life */
walk(yale,RC(-13,3.2,13,5),{top:'#1f4e9e',bag:1});walk(yale,RC(-13,3.2,13,5),{top:'#1f4e9e'},1.5,34);walk(yale,RC(-13,3.2,13,5),{},1.9,55);idle(yale,-2,1,3,{top:'#1f4e9e',wave:1},.6);idle(yale,-7.5,1,1.4,{top:'#1f4e9e'},0);idle(yale,8.5,1,1.4,{},0);idle(yale,11.4,1,2,{robe:1},-1.6);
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

/* someone riding a wave in, over and over: from (x,z), heading toward (dx,dz) */
const surf=(x,z,dx,dz,len,off,o)=>{const g=grp(sc),w=grp(g);B(w,0,.35,0,6.5,.9,1.1,'#ffffff');B(w,0,.75,-.5,5.4,.5,.7,'#d9f4ff');B(w,-3.6,.1,.2,1.6,.5,1,'#ffffff');B(w,3.6,.1,.2,1.6,.5,1,'#ffffff');fuse(w);const b=grp(g,0,.8,1);B(b,0,0,0,.8,.16,3.2,o.board||'#ffc928');B(b,0,.09,0,.14,.04,3.1,'#ffffff');fuse(b);const p=person({leg:o.top,...o});p.position.y=.08;p.rotation.y=1.2;p.L[0].rotation.x=.4;p.L[1].rotation.x=-.4;b.add(p);const ry=Math.atan2(dx,dz),l=Math.hypot(dx,dz);
 tick(t=>{const u=((t*.075+off)%1+1)%1,k=Math.min(1,u*5,(1-u)*6);g.position.set(x+dx/l*len*u,-.55+k*.55,z+dz/l*len*u);g.rotation.y=ry;w.scale.set(.4+k*.6,Math.max(.05,k),1);b.position.x=Math.sin(t*.9+off*9)*1.6;b.rotation.set(-.12,Math.sin(t*.9+off*9+1.4)*.4,Math.sin(t*1.3+off)*.12);p.A[0].rotation.z=-1.2+Math.sin(t*3)*.2;p.A[1].rotation.z=1.2+Math.sin(t*3.3)*.2})};
/* past its far tower the bridge fades away over open water, a slice at a time */
fadeOut.forEach(([x,parts],i)=>{const g=grp(sc,-69.5+x,0,-18.5),mats={};for(const[y,z,h,d,c]of parts){const m=new T.Mesh(cube,mats[c]??=new T.MeshLambertMaterial({color:c,transparent:true,opacity:1-(i+.7)/fadeOut.length}));m.position.set(0,y+h/2,z);m.scale.set(1,h,d);m.renderOrder=2;g.add(m)}});
/* cars crossing the Golden Gate */
[['#ffffff',1,0],['#ffc928',1,24],['#2f7dff',-1,9],['#ff8fb2',-1,37]].forEach(([c,d,o])=>{const v=grp(sc);B(v,0,.45,0,1.9,.6,1,c);B(v,-.1,.95,0,1.1,.5,.9,'#bfe6ff');fuse(v);tick(t=>{const u=((t*3.4+o)%54+54)%54;const x=-68-(d>0?u:54-u);v.position.set(x,9.02,-18.5+d*1.45);v.scale.setScalar(Math.max(.01,Math.min(1,(x+122)/9)))})});
/* ---- Newport Beach: the pier with its diner, a Ferris wheel, cottages, lifeguard towers, volleyball ---- */
{const g=grp(sc,NX,0,NZ),D=grp(g);
 ['#8fd3e8','#ffd9a0','#f7b7c0','#fff4d6','#a9dcc0'].forEach((c,i)=>{const x=-10+i*3.7,z=-6.3,h=i%2?4:3.2;B(D,x,1+h/2,z,3,h,3.2,c);for(let k=0;k<4;k++)B(D,x,1+h+.2+k*.42,z,3.5-k*.95,.42,3.7,k?'#7d8794':'#ffffff');B(D,x-.6,1.95,z+1.64,.75,1.7,.08,'#ffffff');B(D,x-.6,1.9,z+1.68,.52,1.5,.08,i%2?'#2f7dff':'#e2492f');B(D,x+.7,2.2,z+1.64,.95,.95,.08,'#ffffff');B(D,x+.7,2.2,z+1.68,.7,.7,.08,'#6fa9c9');if(i%2)B(D,x,4.1,z+1.68,1.1,.8,.08,'#6fa9c9');B(D,x,1.15,z+2.3,3,.3,1.2,'#e8dcc2');for(const s of[-1.3,1.3])B(D,x+s,1.9,z+2.8,.14,1.6,.14,'#ffffff');B(D,x,2.75,z+2.35,3.1,.18,1.3,'#ffffff')});
 B(D,-2,1.05,-2.6,21,.12,1.6,'#d3cec3');
 for(const[x,z]of[[-5.5,5.2],[4.4,5.6]]){for(const a of[-.8,.8])for(const b of[-.7,.7])B(D,x+a,1.9,z+b,.18,2,.18,'#ffffff');B(D,x,2.95,z,2.5,.2,2.3,'#e9eef3');B(D,x,3.9,z-.1,1.9,1.7,1.7,'#5ab4e6');B(D,x,4.1,z+.78,1.5,.8,.06,'#22344f');B(D,x,4.85,z-.1,2.5,.25,2.3,'#ffffff');const m=B(D,x+1.9,2,z,2.2,.14,.8,'#ffffff');m.rotation.z=-.95;B(D,x-1,5.8,z-.8,.1,1.8,.1,'#ffffff');B(D,x-.55,6.4,z-.8,.9,.55,.06,'#ffc928')}
 /* pier */
 const PZ1=4.2;B(D,21,2.5,PZ1,24,.35,2.8,'#b88a57');for(let x=9.5;x<33;x+=1)B(D,x,2.7,PZ1,.08,.06,2.8,'#8f683c');for(let x=10;x<33;x+=3)for(const s of[-1.1,1.1]){B(D,x,-1,PZ1+s,.36,7,.36,'#7a5633');B(D,x+1.5,3.1,PZ1+s*1.2,.12,.9,.12,'#e9e2d2')}for(const s of[-1.33,1.33])B(D,21,3.5,PZ1+s,24,.1,.1,'#e9e2d2');for(const x of[13,19,25])B(D,x,4.6,PZ1-1.2,.12,3.8,.12,'#4b515c'),B(D,x,6.5,PZ1-.9,.3,.25,.8,'#ffe9a0');
 B(D,33.5,2.5,PZ1,7.5,.4,7,'#b88a57');for(const a of[-3,0,3])for(const b of[-3,3])B(D,33.5+a,-1,PZ1+b,.4,7,.4,'#7a5633');B(D,33.8,4.1,PZ1-.3,5,2.8,4.4,'#ffffff');B(D,33.8,4.4,PZ1+1.95,4.2,1.1,.08,'#6fa9c9');B(D,31.25,4.4,PZ1-.3,.08,1.1,3.4,'#6fa9c9');for(let k=0;k<3;k++)B(D,33.8,5.7+k*.45,PZ1-.3,5.8-k*1.7,.45,5.2-k*1.6,'#e2392f');B(D,33.8,7.1,PZ1-.3,.2,1.2,.2,'#ffffff');
 /* towels and umbrellas */
 for(const[x,z,c]of[[-9,3,'#ff5a4e'],[-2,2,'#ffc928'],[1,6.8,'#2f7dff'],[8,.6,'#ff8fb2'],[-1,8.4,'#19b38a']]){B(D,x,2.1,z,.14,2.4,.14,'#ffffff');B(D,x,3.2,z,2.6,.25,2.6,c);B(D,x,3.42,z,1.5,.22,1.5,'#ffffff');B(D,x+1.7,1.06,z+.5,1,.1,2.1,c)}
 fuse(D);for(const[x,z,i]of[[-7.3,3.5,0],[2.7,7.3,2],[9.7,1.1,4]]){const p=person({skin:SK[i],hair:HR[i],top:TP[i],leg:SK[i],long:i===2});p.position.set(x,1.25,z+.8);p.rotation.x=-1.4;g.add(p)}
 /* Ferris wheel */
 const fx=9.5,fy=7.2,fz=-4.6,F1=grp(g);for(const s of[-1,1])for(const q of[-1,1]){const m=B(F1,fx+q*1.35,4,fz+s*.8,.3,6.9,.25,'#ffffff');m.rotation.z=q*.4}B(F1,fx,1.2,fz,4.6,.5,2.4,'#2f7dff');fuse(F1);const wh=grp(g,fx,fy,fz),cb=[];for(let i=0;i<16;i++){const a=(i+.5)/16*6.283;for(const s of[-.45,.45]){const m=B(wh,Math.cos(a)*4.6,Math.sin(a)*4.6,s,.2,1.86,.18,i%2?'#ff5a4e':'#ffffff');m.rotation.z=a}}for(let i=0;i<4;i++)B(wh,0,0,0,9.2,.14,.14,'#e8eef5').rotation.z=i*Math.PI/4;B(wh,0,0,0,.9,.9,1.5,'#ffc928');fuse(wh);for(let i=0;i<8;i++){const c=grp(g);B(c,0,-.55,0,1,.7,1,CC[i%5]);B(c,0,.25,0,1.15,.14,1.15,'#ffffff');B(c,0,-.1,0,.1,.7,.1,'#ffffff');fuse(c);cb.push(c)}tick(t=>{wh.rotation.z=t*.22;cb.forEach((c,i)=>{const a=t*.22+i*Math.PI/4;c.position.set(fx+Math.cos(a)*4.6,fy+Math.sin(a)*4.6-.1,fz)})});
 /* volleyball */
 const vx=-2,vz=5.2;for(const s of[-1,1])B(g,vx,2.4,vz+s*2.1,.15,2.9,.15,'#4b515c');B(g,vx,3.2,vz,.06,.9,4.2,'#ffffff');const vb=B(g,0,0,0,.55,.55,.55,'#ffef7a',1),vp=[-1,1].map((s,i)=>{const p=person({skin:SK[i+2],hair:HR[i],top:i?'#ff5a8a':'#19b38a',leg:SK[i+2],long:i});p.position.set(vx+s*2.1,1,vz);p.rotation.y=-s*Math.PI/2;g.add(p);return p});tick(t=>{const n=Math.floor(t/1.5),u=t/1.5-n,d=n%2?1:-1;vb.position.set(vx-d*1.8+d*3.6*u,3+Math.sin(u*Math.PI)*2.6,vz);vp.forEach((p,i)=>{const h=(n%2===1)===(i===0)?Math.max(0,1-u*4):Math.max(0,(u-.75)*4);p.A[0].rotation.x=p.A[1].rotation.x=-.6-h*2.1;p.position.y=1+h*.5})});
 walk(g,[[-12,-2.6],[8,-2.6]],{bag:1});walk(g,[[8,-2.6],[-12,-2.6]],{},1.3,9);idle(g,-5.5,3.05,6.1,{top:'#e2392f',hat:'#ffffff',wave:1});for(const[o,c]of[[0,'#ff8a3d'],[21,'#2f7dff']]){const rt1=route([[11,4.7],[29,4.7],[29,3.7],[11,3.7]]);add(g,0,2.7,0,{top:c},(p,t,i)=>{const[x,z,a]=rt1(t*1.5+o);p.position.x=x;p.position.z=z;p.rotation.y=turn(p.rotation.y,a,.15);pose(p,t*6+i,.6)})}
 surf(NX+3,NZ+23,-.25,-1,11,.1,{top:'#22304c',skin:SK[0],hair:HR[2],board:'#ffffff'});surf(NX+12,NZ+22,-.35,-1,11,.6,{top:'#ff5a8a',skin:SK[1],hair:HR[0],long:1,board:'#ff8a3d'})}
/* ---- Oahu: two Kakaako condo towers and a house up on the ridge, the Koolau range behind, a canoe and a rainbow ---- */
{const o=grp(sc,OX,0,OZ),g=grp(o,13.2,0,6),D=grp(g);
 /* a wall of glass panes that catch the light differently; f=0 faces the front, 1 and -1 the sides */
 const panes=(g,f,x0,y0,w,h,at,nx,ny,cs,q)=>{for(let i=0;i<nx;i++)for(let k=0;k<ny;k++){const u=x0+(i+.5)*w/nx,y=y0+(k+.5)*h/ny,c=cs[Math.min(cs.length-1,Math.floor((H(i>>1,k>>1,q)*.6+H(i,k,q+1)*.4)*cs.length))];f?B(g,f*at,y,u,.06,h/ny-.05,w/nx-.04,c):B(g,u,y,at,w/nx-.04,h/ny-.05,.06,c)}};
 /* Hokua: a broad, flat-topped sheet of sea-green glass, very slightly bent, with fine balcony lines up the middle, on a deck with a pool and palms */
 {const K=grp(o,4.55,0,10.9);K.scale.x=.83;const GR=['#1f8580','#2c9f97','#3fb5aa','#5fc9bd','#92dcd2','#c8f0ea'],WH='#eef4f0',h=17,y0=2.5;
  B(K,.1,1.7,.45,5.8,1.7,4.3,'#d8cfbe');B(K,.1,2.55,.45,6,.14,4.5,'#efe8da');B(K,1.4,2.68,2,2.4,.1,.8,'#38b6e8');B(K,1.4,2.62,2,2.7,.1,1.1,WH);B(K,-1.4,2.7,2.05,1.7,.16,.8,'#5cb552');
  for(const[x,z]of[[-2.4,2.3],[-.3,2.3],[2.8,1.4]]){B(K,x,3.1,z,.14,1.1,.14,'#8a6a45');B(K,x,3.7,z,.9,.14,.3,'#3f9a4a');B(K,x,3.72,z,.3,.14,.9,'#4fae4c')}
  for(const s of[-1,1]){const w=grp(K,s*1.32,0,.1);w.rotation.y=s*.1;B(w,0,y0+h/2,0,2.72,h,2.5,'#1b716d');panes(w,0,-1.33,y0+.6,2.66,h-1.4,1.27,5,16,GR,s+80);panes(w,s,-1.2,y0+.6,2.4,h-1.4,1.38,4,16,GR.slice(0,3),s+84);
   for(let k=0;k<17;k++){B(w,-s*.75,y0+.6+k*.94,1.32,1.15,.07,.12,'#d5ebe5')}B(w,s*1.36,y0+h/2,1.24,.1,h,.1,'#8fcfc2');B(w,0,y0+h-.35,0,2.78,.7,2.56,'#1b5a57');B(w,0,y0+h+.03,0,2.84,.1,2.62,'#a9cfc8')}
  B(K,0,y0+h+.3,-.1,3.2,.5,1.4,'#8fa8a4');fuse(K)}
 /* Waihonua: dark blue glass, a white frame up one side and over the front, two stacks of white balconies, and a slanted white crown */
 {const K=grp(o,10.3,0,8.5);K.scale.x=.94;const h=18.6,y0=2.1,BL=['#17365f','#1e4a80','#2a62a0','#3d7dbb','#6fa8d6'],WH='#f7f7f4';
  B(K,.1,1.5,.5,3.6,1.3,4.2,'#e2dccf');B(K,.1,2.15,.5,3.8,.12,4.4,WH);B(K,1,2.25,2.2,1.3,.1,.8,'#38b6e8');B(K,-.9,2.35,2.2,1.4,.3,.7,'#5cb552');
  B(K,0,y0+h/2,0,3,h,2.7,'#142c4e');panes(K,0,-1.48,y0+.5,2.96,h-.9,1.37,6,17,BL,90);for(const f of[-1,1])panes(K,f,-1.3,y0+.5,2.6,h-.9,1.52,5,17,BL,f+93);
  /* the frame */
  B(K,-1.42,y0+h/2-.4,1.46,.22,h-.8,.2,WH);B(K,-.62,y0+h-.8,1.46,1.8,.24,.2,WH);for(const x of[.28,1.2])B(K,x,y0+h/2,1.5,.13,h,.26,WH);B(K,1.6,y0+h/2,.3,.24,h,.13,WH);
  /* balconies: a stack on the front, one round the corner, and thin lines on the side */
  for(let k=0;k<17;k++){const y=y0+.75+k*1.03;if(k<16)B(K,-.6,y,1.55,1.15,.13,.42,WH);B(K,.75,y,1.55,.8,.13,.4,WH);B(K,1.6,y,.85,.36,.13,.95,WH);B(K,1.57,y,-.6,.14,.07,1.4,'#dfe8ef')}
  /* the crown: an open white frame leaning up to one side */
  B(K,0,y0+h+.2,-.1,2.6,.4,2.2,'#24405f');const sl=.36;for(const z of[-.95,1.3]){const m=B(K,.35,y0+h+.95,z,2.7,.2,.2,WH);m.rotation.z=sl;B(K,1.5,y0+h+.65,z,.2,1.5,.2,WH)}for(let k=0;k<5;k++){const x=-.8+k*.55;B(K,x,y0+h+.95+(x-.35)*.376,.18,.12,.14,2.3,WH)}fuse(K)}
 /* a house on the ridge above town: a blue-grey gabled room out on tall braced posts, a black Audi parked underneath, a low wing on a lava-rock wall, and a dog that runs the concrete ramp */
 {const K=grp(o,16.7,5.4,10.4),W='#8fa3ad',WD='#7d919c',TR='#eef1ee',PO='#a9adb8',RK=['#5a4a45','#6b5550','#4d423f','#77655c'];K.rotation.y=.12;
  /* the rock wall, and the wing on top */
  B(K,-2.4,-.4,-.7,3.8,6.6,3,RK[0]);for(let q=0;q<9;q++)for(let i=0;i<7;i++){const g=q===5,e=H(i,q,71);B(K,-4.05+i*.55+(q&1)*.12,-2.6+q*.64,.8+e*.1,.44+H(i,q,72)*.2,g?.36:.62,.12+e*.22,g?pick(['#8d8c88','#9b9993','#7d7c79'],i,q,3):pick(['#4a403d','#5e4641','#3f3937','#6b5049','#54484a'],i,q,3))}B(K,-2.4,2.98,-.6,3.9,.2,3.1,'#cfd3d0');
  B(K,-2.4,4,-.7,3.8,1.9,2.9,W);B(K,-2.4,5.05,-.6,4.2,.24,3.6,WD);B(K,-2.4,5.2,-.6,4.2,.1,3.6,TR);B(K,-1.5,4.35,.78,1.5,.55,.08,TR);for(const x of[-1.84,-1.16])B(K,x,4.35,.83,.58,.36,.06,'#1f2a38');B(K,-3.4,4.2,.78,.7,.8,.08,'#2a3646');
  /* the gabled room */
  B(K,1.7,-.4,-1.5,4.2,6.6,1.4,RK[0]);B(K,1.7,3.3,.5,4.6,.3,4.2,'#5d6068');for(let i=0;i<7;i++)B(K,-.4+i*.7,3.62,2.66,.14,.3,.5,WD);
  B(K,1.7,4.75,.5,4.6,2.6,4.1,W);for(const x of[.6,2.8]){B(K,x,5.2,2.57,2,1.15,.08,TR);B(K,x,5.2,2.62,1.8,.98,.06,'#1c2a42')}for(let i=0;i<6;i++){const w=grp(K,-.13+i*.73,4.4,2.62);w.rotation.x=-.28;B(w,0,-.22,0,.66,.5,.08,TR);B(w,0,-.22,.05,.5,.34,.04,'#5f8fa8')}
  for(let i=0;i<4;i++)B(K,1.7,6.15+i*.2,.45,4.6-i*1.15,.22,4,i&1?WD:W);
  for(const s of[-1,1]){const r=B(K,1.7+s*1.55,6.62,.7,3.35,.2,5.3,'#5b6670');r.rotation.z=-s*.24;const e=B(K,1.7+s*1.55,6.68,3.34,3.35,.26,.12,TR);e.rotation.z=-s*.24}
  /* posts and their cross braces */
  for(const z of[2.3])for(const x of[-.4,1,2.4,3.8])B(K,x,.6,z,.2,5.4,.2,PO);B(K,1.7,2.5,2.3,4.4,.12,.12,PO);for(let i=0;i<3;i++)for(const s of[-1,1]){const b=B(K,.3+i*1.4,2.85,2.3,.07,1.5,.07,PO);b.rotation.z=s*1.15}
  /* the parking pad, and the ramp up to it from the left */
  B(K,1.7,-.3,.8,4.9,.5,3.6,'#c4c3bd');B(K,1.7,-1.4,.8,4.7,1.8,3.4,RK[0]);{const m=B(K,-2.45,-.93,1.75,3.95,.26,1.7,'#cfcec8');m.rotation.z=.405;for(let i=0;i<6;i++){const l=B(K,-3.9+i*.58,-1.29+i*.249,1.75,.05,.03,1.6,'#a9a8a2');l.rotation.z=.405}}
  /* the lava-rock wall that holds the ramp up, its top sloping with it, under a concrete curb */
  const rt=x=>Math.min(-.05,-1.47+(x+4.2)*.4286);for(let i=0;i<17;i++){const x=-3.98+i*.5,h=rt(x)+3.4;B(K,x,-3.4+h/2,2.7,.5,h,.34,'#4b4a48');for(let q=0;q*.46<h-.12;q++){const e=H(i,q,73),t=Math.min(.4,h-q*.46);B(K,x+(q&1?.12:-.06),-3.4+q*.46+t/2,2.86,.34+H(i,q,74)*.16,t-.02,.1+e*.14,pick(['#77756f','#5f5e5b','#8a8579','#6e5f55','#84705f','#55585a'],i,q,5))}}
  {const m=B(K,-2.45,-.68,2.7,3.95,.16,.44,'#d4d2cb');m.rotation.z=.405;B(K,1.75,.03,2.7,4.95,.16,.44,'#d4d2cb')}
  /* the hibiscus leaning over the foot of the ramp, and the mailbox */
  for(const[y,x,r]of[[-1.6,-4.6,.12],[-.3,-4.55,-.2],[.9,-4.5,.16]]){const m=B(K,x,y,3.1,.24,1.5,.24,'#a39a8c');m.rotation.z=r}for(const[x,y,z,w]of[[-4.5,2,3,1.9],[-4.5,2.75,2.9,1.2],[-3.8,1.7,3.1,.9]])B(K,x,y,z,w,.85,w*.8,y>2.5?'#3f7d3c':'#356e35');for(const[x,y,z]of[[-5.1,2.1,3.8],[-4.4,1.8,3.8],[-3.8,1.75,3.5],[-4.6,2.8,3.4],[-3.5,2.1,3]])B(K,x,y,z,.24,.24,.16,'#ff4a2e');
  B(K,-3.3,-1.9,3.6,.13,1.2,.13,'#8a8f96');B(K,-3.3,-1.2,3.6,.75,.4,.42,'#fbfaf5');B(K,-3.12,-1.2,3.82,.3,.1,.04,'#c0563a');for(const[x,w]of[[-4.3,.9],[-2.5,.7],[.2,1],[2.9,.8]])B(K,x,-2.25,3.45,w,.5,.6,'#4f9a4a');
  fuse(K);
  /* the Audi, backed in with its nose to the ramp: black, silver trim, a red bar across the back and the four rings */
  const Q=grp(o,16.7,5.4,10.4);Q.rotation.y=.12;const c=grp(Q,1.75,-.05,.75),BK='#15171b',SV='#d5dade',GS='#5d7484';c.rotation.y=-Math.PI/2;
  B(c,0,.62,0,1.8,.5,4.2,BK);B(c,0,.9,-.1,1.74,.2,3.9,'#1d2026');B(c,0,1.18,-.25,1.5,.42,2.2,GS);B(c,0,1.43,-.3,1.46,.12,1.7,BK);for(const s of[-1,1]){B(c,s*.77,1.18,-.25,.06,.42,.1,BK);B(c,s*.77,1.18,-1.2,.06,.42,.2,BK);B(c,s*.88,.98,-.25,.05,.05,2.5,SV);B(c,s*.92,.5,0,.05,.06,2.4,SV);B(c,s*.62,.78,2.1,.5,.13,.08,'#fffdf0');for(const z of[-1.3,1.3]){B(c,s*.86,.4,z,.16,.8,.8,'#0c0d10');B(c,s*.95,.4,z,.05,.46,.46,SV);B(c,s*.98,.4,z,.05,.16,.16,BK)}}
  B(c,0,.62,2.12,.9,.42,.06,'#2b2f36');B(c,0,.8,-2.12,1.6,.12,.06,'#ff2f2f');B(c,0,.5,-2.12,.5,.18,.05,'#f4f4f0');fuse(c);
  {const tg=new T.TorusGeometry(.1,.022,6,16),im=new T.InstancedMesh(tg,M(SV),8),m4=new T.Matrix4();for(let i=0;i<8;i++)im.setMatrixAt(i,m4.makeTranslation((i%4-1.5)*.15,i<4?.68:.68,i<4?2.17:-2.17));c.add(im)}
  /* the dog: tan, corgi legs, shepherd ears, a darker back and a white chest */
  const d=grp(Q,-3,0,1.75),b=grp(d),TN='#d19a5b',DT='#a8703a',CR='#fbf1df';B(b,0,.56,0,.44,.42,1.05,TN);B(b,0,.74,-.1,.4,.12,.75,DT);B(b,0,.5,.5,.38,.36,.12,CR);B(b,0,.86,.62,.42,.4,.4,TN);B(b,0,.78,.9,.22,.2,.24,CR);B(b,0,.84,1.03,.1,.09,.06,'#17171b');for(const s of[-1,1]){B(b,s*.13,1.16,.56,.13,.28,.09,DT);B(b,s*.13,.92,.83,.07,.08,.03,'#17171b')}B(b,0,.68,.42,.47,.1,.14,'#d8352a');fuse(b);
  const tl=grp(d,0,.7,-.5);B(tl,0,.14,-.16,.15,.17,.42,TN);B(tl,0,.24,-.36,.13,.15,.14,CR);fuse(tl);const lg=[[-.14,.36],[.14,.36],[-.14,-.36],[.14,-.36]].map(([x,z])=>{const g=grp(d,x,.4,z);B(g,0,-.14,0,.13,.28,.15,TN);B(g,0,-.33,.02,.14,.12,.18,CR);return fuse(g)});
  /* up the ramp to the car, a moment's wait, and back down */
  const run=t=>{const u=t%6.4,e=k=>k*k*(3-2*k);return u<2.4?[e(u/2.4),1]:u<3.2?[1,0]:u<5.6?[1-e((u-3.2)/2.4),-1]:[0,0]};let fc=1;tick(t=>{const[k,v]=run(t),x=-3.95+k*3.6,y=Math.min(-.03,-1.47+(x+4.2)*.4286);if(v)fc=v;else if(t%6.4>2.9&&t%6.4<3.2)fc=-1;else if(t%6.4>6.1)fc=1;
   d.position.set(x,y+(v?Math.abs(Math.sin(t*13))*.12:0),1.75);d.rotation.y=turn(d.rotation.y,fc*Math.PI/2,.2);b.rotation.x=v&&x<-.7?-fc*.3:0;lg.forEach((g,i)=>g.rotation.x=v?Math.sin(t*13+(i>1?2.2:0)+(i&1)*.5)*.85:0);tl.rotation.y=Math.sin(t*(v?9:15))*.5})}
 /* parasols, boards in a rack, tiki torches */
 for(const[x,z,c]of[[-11.5,6.4,'#ff5a4e'],[-7,8.3,'#ffc928'],[-3.6,7.4,'#ffffff']]){B(D,x,2,z,.13,2.2,.13,'#b98d56');B(D,x,3,z,2.2,.25,2.2,c);B(D,x,3.2,z,1.2,.2,1.2,'#ffffff')}for(let i=0;i<4;i++)B(D,-.8+i*.55,2.1,7.6,.42,2.4,.14,['#ffc928','#ff5a8a','#19b38a','#ffffff'][i]);for(const x of[-9.4,-5]){B(D,x,2,9.2,.16,2.2,.16,'#6d4527');const f=B(g,x,3.4,9.2,.34,.6,.34,'#ffb02e',1);tick(t=>{f.scale.y=.6+Math.sin(t*11+x)*.16})}fuse(D);
 idle(g,-8.4,1,9,{top:'#ff5a8a',skin:SK[2],hair:HR[1],long:1,leg:'#4fae4c',wave:1},.2);idle(g,-6.4,1,9.3,{top:'#ffc928',skin:SK[2],hair:HR[1],leg:SK[2],wave:1},.2);
 /* pineapples in rows, and a fruit stand shaped like one */
 {const P=grp(o),pine=(x,z,q,y=1)=>{const b=(a,c,d,w,h,l,k)=>B(P,x+a*q,y+c*q,z+d*q,w*q,h*q,l*q,k);b(0,.75,0,.8,1.3,.8,'#f2a51f');b(0,.75,0,.92,.9,.92,'#ffbe2e');for(const e of[.45,1.05])b(0,e,0,.96,.1,.96,'#c97a16');b(0,1.55,0,.5,.4,.5,'#3f9f4a');b(0,1.95,0,.3,.6,.3,'#57b85a');for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])b(i*.35,1.7,j*.35,.24,.55,.24,'#2f8a3f')};
 for(const z of[-1.2,1,3.2])for(let x=-7.6;x<-1.6;x+=1.55){pine(x,z,.85,1.1);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])B(P,x+i*.5,1.3,z+j*.5,i?.7:.2,.35,j?.7:.2,'#4aa552')}
 pine(-8.2,6.6,2.5);B(P,-8.2,1.9,7.95,1.6,1.3,.3,'#6d4527');B(P,-8.2,2.7,8.2,2.2,.18,.9,'#ffffff');for(const x of[-8.8,-8.2,-7.6])B(P,x,2.95,8.2,.34,.34,.34,'#ffc928');fuse(P);idle(o,-6.6,1,9.6,{top:'#ff5a8a',skin:SK[2],hair:HR[1],hat:'#e3c07a',wave:1},.3)}
 /* honu: two asleep on the south shore and one up at Laniakea, three swimming off the beach */
 {const honu=()=>{const h=grp(sc),b=(...a)=>B(h,...a);b(0,.42,0,1.7,.4,2.1,'#6b7a3a');b(0,.68,0,1.35,.3,1.7,'#55662d');b(0,.86,0,.8,.18,1.1,'#7d8f45');for(const x of[-.45,.45])for(const z of[-.5,.1,.65])b(x,.8,z,.32,.12,.34,'#8fa352');b(0,.22,0,1.5,.16,1.9,'#e6d9a0');b(0,.5,1.35,.55,.45,.7,'#8a9a5a');for(const s of[-1,1])b(s*.29,.58,1.5,.05,.14,.14,'#14141a');b(0,.3,-1.2,.25,.15,.4,'#8a9a5a');fuse(h);h.fl=[[-1,.75],[1,.75],[-1,-.8],[1,-.8]].map(([s,z])=>{const f=grp(h,s*.8,.3,z);B(f,s*(z>0?.65:.35),0,-.1,z>0?1.3:.7,.14,.55,'#7d8d50');return fuse(f)});h.scale.setScalar(1.15);return h};
 [[-9.4,14.6,.4],[-6.2,13.9,-.4],[-8.4,-10.6,2.8]].forEach(([x,z,a],i)=>{const h=honu();h.position.set(OX+x,top(Math.floor(OX+x),Math.floor(OZ+z))+1,OZ+z);h.rotation.y=a;tick(t=>{h.fl[0].rotation.y=Math.max(0,Math.sin(t*.7+i*2))*.35;h.fl[1].rotation.y=-Math.max(0,Math.sin(t*.7+i*2+1))*.35})});
 [[0,17,24,.1],[2.1,20,25,-.2],[4,14,23.5,0]].forEach(([o,rx,rz,y],i)=>{const h=honu();tick((t,dt)=>{const a=1.35+Math.sin(t*.06+o)*.75,d=Math.cos(t*.06+o)>0?1:-1;h.position.set(OX+Math.cos(a)*(rx+6),-.55+y+Math.sin(t*.9+i)*.18,OZ+Math.sin(a)*(rz-1.5));const an=Math.atan2(-Math.sin(a)*(rx+6)*d,Math.cos(a)*rz*d);h.rotation.y=dt?turn(h.rotation.y,an,.04):an;h.fl.forEach((f,j)=>f.rotation.z=Math.sin(t*2.2+i+(j>1?1.5:0))*.45*(j%2?1:-1))})})}
 /* outrigger canoe */
 const cn=grp(sc);B(cn,0,.3,0,1,.8,8,'#c0392f');B(cn,0,.6,4.3,.8,.7,1.2,'#ffc928');B(cn,0,.6,-4.3,.8,.7,1.2,'#ffc928');B(cn,2.4,0,0,.4,.4,5.6,'#ffc928');for(const z of[-1.6,1.6])B(cn,1.2,.6,z,2.6,.16,.2,'#6d4527');fuse(cn);const pd=[-2.2,0,2.2].map((z,i)=>{const p=person({skin:SK[2+i%2],hair:HR[1],top:TP[i]});p.position.set(0,.1,z);p.scale.setScalar(.9);const o=B(p.A[1],0,-1,.1,.14,1.7,.3,'#b98d56');o.castShadow=false;cn.add(p);return p});tick(t=>{const a=1.62+Math.sin(t*.07)*.4,hd=Math.cos(t*.07)>0?0:Math.PI;cn.position.set(OX+Math.cos(a)*31,.1+Math.sin(t*1.4)*.12,OZ+Math.sin(a)*28);cn.rotation.y=turn(cn.rotation.y,-a+hd,.05);pd.forEach(p=>{p.A[0].rotation.x=p.A[1].rotation.x=-1+Math.sin(t*3.2)*.55})});
 /* rainbow */
 ['#ff5a4e','#ff9f3d','#ffe25a','#58d68a','#4aa8ff','#9a7bff'].forEach((c,k)=>{const m=new T.Mesh(new T.TorusGeometry(15.5-k*.62,.31,4,40,Math.PI),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthWrite:false}));m.position.set(5,1,-9);m.rotation.y=.32;o.add(m)});
 surf(OX+5,OZ+29,.1,-1,10,.35,{top:'#e2392f',skin:SK[2],hair:HR[1],board:'#ffffff'});surf(OX-11,OZ-24,.45,1,9,.85,{top:'#19b38a',skin:SK[3],hair:HR[1],board:'#ffc928'})}

/* the dive boat, divers and the animals around them, over a bright reef */
{const K=1.3,ONE=1/K/* undoes the group's scale, so people here are the size of everyone else */,S=grp(sc,DVX,0,DVZ),bt=grp(S,10,0,2);S.scale.setScalar(K);bt.rotation.order='YXZ';bt.scale.setScalar(.95);const W1='#ffffff',N1='#1f4e9e';
 B(bt,0,.1,0,11,1.5,4.2,W1);B(bt,0,-.5,0,10.6,.7,4,'#ff5a4e');B(bt,6,.35,0,1.6,1.2,3,W1);B(bt,7.1,.6,0,1,.8,1.6,W1);B(bt,-.6,.95,0,10,.2,3.7,'#d9a566');for(const z of[-2.05,2.05])B(bt,.4,1.3,z,10,.6,.2,N1);B(bt,-6.3,-.1,0,1.8,.3,3.6,'#d9a566');
 B(bt,2.6,2,0,3,2,2.8,W1);B(bt,2.6,2.3,0,3.06,.8,2.86,'#7fd3f7');B(bt,4.02,2.3,0,.3,.9,2.4,'#7fd3f7');for(const x of[-3.4,.4])for(const z of[-1.7,1.7])B(bt,x,2.6,z,.18,3.4,.18,'#c9d2e2');B(bt,.6,4.35,0,8.6,.25,4,N1);B(bt,.6,4.5,0,8,.12,3.4,W1);
 for(let i=0;i<5;i++){B(bt,-2.9+i*.75,1.7,-1.45,.45,1.4,.45,i&1?'#ffc928':'#19b38a');B(bt,-2.9+i*.75,2.5,-1.45,.2,.25,.2,'#4b515c')}
 B(bt,3.6,6.4,0,.16,4,.16,'#c9d2e2');B(bt,2.2,7.4,0,2.7,1.8,.1,'#e8322b');for(let i=0;i<7;i++)B(bt,1.05+i*.38,8.05-i*.21,0,.42,.42,.16,W1);fuse(bt);
 const cap=person({top:W1,hat:N1,skin:SK[1]});cap.position.set(-.6,1,.9);cap.rotation.y=.4;cap.scale.setScalar(ONE/.95);bt.add(cap);tick(t=>{bt.position.y=.25+Math.sin(t*1.1)*.16;bt.rotation.set(Math.sin(t*.9)*.03,-.28,Math.sin(t*.7)*.025);cap.A[1].rotation.x=-2.4+Math.sin(t*4)*.4});
 const suit=(c,i)=>{const g=person({top:c,leg:'#1d2438',skin:SK[i%5],hair:HR[i%5],hat:c});B(g,0,1.15,-.45,.5,1,.45,'#ffe14a');B(g,0,1.95,.44,.7,.36,.14,'#7fe3ff');B(g,0,1.65,.46,.26,.18,.16,'#14141a');fuse(g);for(const q of g.L){B(q,0,-.78,.28,.42,.14,1,c);fuse(q)}g.rotation.order='YXZ';S.add(g);return g};
 const bub=(g,t,dt,e)=>{if(dt&&smoke&&Math.sin(t*1.6+e)>.2&&Math.random()<dt*9)smoke(DVX+g.position.x*K+R0(.3),g.position.y*K+1,DVZ+g.position.z*K+R0(.3),R0(.25),1.9,R0(.25),.3+Math.random()*.25,'#ffffff',Math.max(.3,-g.position.y/1.9))};
 [['#ff8a2b',4.6,2.9,-1.7,.24,0],['#ff3d7f',4.6,2.9,-1.9,.24,2.1],['#ffe14a',4.6,2.9,-1.5,.24,4.2]].forEach(([c,a,b,y,w,e],i)=>{const g=suit(c,i),q=u=>[Math.cos(u)*a,7+Math.sin(u)*b];g.scale.setScalar(ONE);tick((t,dt)=>{const u=t*w+e,[x,z]=q(u),[x2,z2]=q(u+.05*Math.sign(w));g.position.set(x,y+Math.sin(t*.8+e)*.5,z);g.rotation.set(1.12,Math.atan2(x2-x,z2-z),0);pose(g,t*5+e,.45);g.A[0].rotation.x=g.A[1].rotation.x=-.35;bub(g,t,dt,e)})});
 {const g=suit('#ff8a3d',4);g.scale.setScalar(ONE);tick((t,dt)=>{const u=t%11,f=-Math.cos(.28);let x=4.1,y=.15,z=.3,rx=0;if(u<4){g.A[1].rotation.x=-Math.max(0,Math.sin(t*5))*2.6}else if(u<5.1){const k=u-4;x-=k*2.6;y+=Math.sin(k*2.6)*1.7-k*k*1.6;z+=k*.6;rx=k*.5;g.L[0].rotation.x=-.8}else{const k=Math.min(1,(u-5.1)/1.4),m=u-5.1;x=1.3+m*1.1;y=-1.5-k*1.3;z=.9+m*1.25;rx=1.2*k;pose(g,t*6,.5)}g.position.set(x,y,z);g.rotation.set(rx,u<5.1?-1.9:.75,0);g.scale.setScalar(ONE*(u>10?11-u:Math.min(1,u/.6)));if(u>5.1&&u<10)bub(g,t,dt,1);if(dt&&smoke&&u>5&&u<5.35&&Math.random()<dt*70)smoke(DVX+x*K+R0(1),.2,DVZ+z*K+R0(1),R0(2.4),3.4,R0(2.4),.5,'#ffffff',.7)})}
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
{const b=grp(sc);B(b,0,0,0,4,4,11,'#4f78c4');B(b,0,-1.7,1,3.6,.9,9,'#dfeaff');B(b,0,.4,-7,1.8,1.8,4,'#4f78c4');for(const s of[-2.02,2.02])B(b,s,-.2,4.2,.06,.5,.4,'#14141a');for(const s of[-2.6,2.6])B(b,s,-1.6,.5,2,.4,2,'#3f64a8');fuse(b);const tl=B(b,0,.8,-9.4,5,.6,1.4,'#4f78c4');b.rotation.order='YXZ';tick(t=>{const w=t*.045+1,a=4.8+Math.sin(w)*1,hd=Math.PI*(1-Math.min(1,Math.max(0,Math.cos(w)*4+.5)));b.position.set(Math.cos(a)*134,-3.4+Math.sin(t*.5)*2.6,Math.sin(a)*134);b.rotation.set(-Math.cos(t*.5)*.14,-a+hd,0);tl.rotation.x=Math.sin(t*2)*.4})}
for(let i=0;i<4;i++){const v=grp(sc);B(v,0,-.2,0,2,1,5,'#c0392f');B(v,0,3.6,0,.2,7,.2,'#6d4527');B(v,0,3.6,-1.1,.15,4.6,1.9,'#fff');B(v,0,2.8,.9,.15,3,1.4,CC[i+1]);fuse(v);tick(t=>{const w=t*.05+i*1.7,k=Math.sin(w),hd=Math.PI*(1-Math.min(1,Math.max(0,Math.cos(w)*4+.5))),a=[1.05,4.2,5.5][i]+k*.36,R=i?119+i*4:134;/* the first keeps outside the submarine's lap */if(i===3)v.position.set(-95,Math.sin(t)*.15,-26+k*34);else v.position.set(Math.cos(a)*R,Math.sin(t+i)*.15,Math.sin(a)*R);v.rotation.set(0,(i===3?0:-a)+hd,Math.sin(t*.9+i)*.06)})}
for(let i=0;i<8;i++){const g=grp(sc);B(g,0,0,0,.4,.3,1,'#fff');const w=[-1,1].map(s=>{const p=grp(g,s*.2,0,0);B(p,s*.6,0,0,1.2,.1,.5,'#e8eef5');return p});tick(t=>{const a=t*.13+i*.8,R=30+i*5;g.position.set(Math.cos(a)*R,27+Math.sin(t*.5+i)*3,20+Math.sin(a)*R);g.rotation.y=-a;w[0].rotation.z=Math.sin(t*7+i)*.6;w[1].rotation.z=-Math.sin(t*7+i)*.6})}
/* water, seabed, clouds */
const sg=new T.PlaneGeometry(1000,1000,170,170);sg.rotateX(-Math.PI/2);const sea=new T.Mesh(sg,new T.MeshLambertMaterial({color:'#38bdf0',transparent:true,opacity:1,vertexColors:true,flatShading:true,side:T.DoubleSide,depthWrite:false}));sea.position.y=-.1;sc.add(sea);const s0=sg.attributes.position.array.slice();{const a=[];for(let i=0;i<s0.length;i+=3){const k=Math.max(0,Math.min(1,(Math.hypot(s0[i]-DVX-1,s0[i+2]-DVZ-5)-13)/12));a.push(1,1,1,.46+.24*k*k*(3-2*k))}sg.setAttribute('color',new T.Float32BufferAttribute(a,4))}
const bed=new T.Mesh(new T.PlaneGeometry(1000,1000),M('#ecd498'));bed.rotation.x=-Math.PI/2;bed.position.y=-12.03;sc.add(bed);
/* the reef carries on past the block grid, out to the horizon */
{const q=[],cs=['#ff6f61','#ff9fb2','#7ee0a1','#b18cff'],E=440;for(let x=-E;x<E;x++)for(let z=-E;z<E;z++){if((x>=-O&&x<O&&z>=-O&&z<O)||x*x+z*z>E*E||H(x,z,5)<=.955)continue;const h=1+Math.floor(H(z,x)*4),c=pick(cs,x,z);q.push([x+.5,z+.5,Math.min(h,3),0,c]);if(h>3)q.push([x+1.5,z+.5,1,3,c])}
 const im=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),q.length),o=new T.Object3D(),c=new T.Color();q.forEach(([x,z,h,y,k],i)=>{o.position.set(x,-12+y+h/2,z);o.scale.set(1,h,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(k))});im.frustumCulled=false;sc.add(im)}
const clm=new T.MeshBasicMaterial({color:'#fff',fog:false});for(let i=0;i<22;i++){const g=grp(sc),y=10+H(i,2)*14,a=i*.9,R=165+H(i,3)*80;for(let k=0;k<4;k++){const m=B(g,k*5-7,H(i,k)*2,H(k,i)*4,6+H(k,i)*5,2.6+H(i,k+3)*2.6,7,'#fff',1);m.material=clm}tick(t=>{g.position.set(Math.cos(a+t*.004)*R,y,Math.sin(a+t*.004)*R);g.visible=!narrow||g.position.x*cam.position.x+g.position.z*cam.position.z<0})}
/* ---- submarine ---- */
const sub=grp(sc),SB='#34425f',S2='#26324b';sub.rotation.order='YXZ';B(sub,0,1.75,0,13,.6,3.4,SB);B(sub,0,-1.75,0,13,.6,3.4,'#c0392f');B(sub,-5.7,0,0,1.6,3.4,3.2,SB);B(sub,5.7,0,0,1.6,3.4,3.2,SB);B(sub,7,0,0,1.2,2.6,2.6,SB);B(sub,7.9,0,0,.8,1.6,1.6,SB);B(sub,-7,.1,0,1.4,2.4,2.4,SB);B(sub,-8.2,.1,0,1.4,1.4,1.4,S2);B(sub,-8.2,.1,0,1.1,5.2,.35,SB);B(sub,-8.2,.1,0,1.1,.35,5.2,SB);B(sub,1.4,3,0,3.4,2.2,1.6,SB);B(sub,1.4,3.2,0,.9,.35,4.4,S2);B(sub,2.4,4.6,0,.2,1.2,.2,S2);B(sub,-1.8,0,0,.2,2.9,2.8,'#8b97b0');B(sub,1.9,0,0,.2,2.9,2.8,'#8b97b0');B(sub,-3.4,-1.2,0,1.8,.5,1.4,'#8b97b0');B(sub,3.9,-.9,0,1.2,1,1,'#3f4d6e');fuse(sub);const core=B(sub,-3.4,-.2,0,1.3,1.8,1,'#7dffcb',1);B(sub,3.9,-.2,0,.9,.4,.8,'#38f2a0',1);B(sub,0,1.42,0,9.6,.06,2.8,'#ffe9b8',1);
{const gl=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#dff6ff',transparent:true,opacity:.16,depthWrite:false}));gl.scale.set(9.8,2.9,3.3);sub.add(gl)}
const crew=[[-2.35,{top:'#22304c',hat:'#fff',skin:SK[2]}],[2.7,{top:'#22304c',hat:'#fff',skin:SK[0],hair:HR[2]}]].map(([x,o])=>{const p=person(o);p.position.set(x,-1.45,0);p.scale.setScalar(.95);sub.add(p);return p}),prop=grp(sub,-9.1,.1,0);B(prop,0,0,0,.2,3,.5,'#ffc928');B(prop,0,0,0,.2,.5,3,'#ffc928');fuse(prop);
/* the periscope: one tube from the cabin floor up through the sail, turned by the sailor at its eyepiece */
const scope=grp(sub,.35,0,0);{const ST='#c3ccd6',YE='#ffc928';B(scope,0,2.4,0,.34,7.6,.34,ST);B(scope,0,5.2,0,.46,.22,.46,YE);B(scope,.12,6.4,0,.8,.62,.56,S2);B(scope,.54,6.4,0,.06,.36,.36,'#7fd3f7');B(scope,0,.28,0,.6,.62,.6,S2);B(scope,-.38,.36,0,.2,.24,.44,'#14141a');B(scope,0,.02,0,.16,.16,1.5,YE);B(scope,0,-.55,0,.44,.16,.44,YE);fuse(scope);
 const p=person({top:'#22304c',hat:'#fff',skin:SK[1],hair:HR[0]});p.position.set(-.92,-1.45,0);p.scale.setScalar(.95);p.rotation.y=Math.PI/2;p.A[0].rotation.x=p.A[1].rotation.x=-1.35;scope.add(p);
 tick(t=>{scope.rotation.y=Math.sin(t*.4)*.75+Math.sin(t*.17)*.25;pose(p,t*4,Math.abs(Math.cos(t*.4))*.25);p.A[0].rotation.x=p.A[1].rotation.x=-1.35})}

/* one lap: along the coast on the surface, dive, a deep run round to seaward, up to periscope depth to fire, then surface. Gives position, heading and the lap fraction u. */
const patrol=t=>{const{L,r,c,n,T:P}=SUB,C=Math.PI*r,u=((t/P)%1+1)%1,at=(a,b,h)=>({x:SUB.x+c*a-n*b,z:SUB.z+n*a+c*b,h:h-Math.atan2(n,c),u});let s=u*2*(L+C);if(s<L)return at(s,-r,0);s-=L;if(s<C)return at(L+Math.sin(s/r)*r,-Math.cos(s/r)*r,-s/r);s-=C;if(s<L)return at(L-s,r,-Math.PI);s-=L;return at(-Math.sin(s/r)*r,Math.cos(s/r)*r,-Math.PI-s/r)};
const UP=.5,SCOPE=-5.1,DEEP_Y=-7,depth=u=>{u=((u%1)+1)%1;const K=[[0,UP],[.25,UP],[.36,DEEP_Y],[.52,DEEP_Y],[.6,SCOPE],[.84,SCOPE],[.95,UP],[1,UP]];let i=1;while(K[i][0]<u)i++;const[p,q]=[K[i-1],K[i]],k=(u-p[0])/(q[0]-p[0]||1);return p[1]+(q[1]-p[1])*k*k*(3-2*k)};
/* from periscope depth it runs a torpedo at a small warship, once a lap; she goes down by the stern, and later the next one steams in */
{const CY=SUB.T,FIRE=.655*CY,TX=-17,TZ=82.5,HIT=4.8,at0=t=>{const q=patrol(t);return[q.x+Math.cos(q.h)*9,q.z-Math.sin(q.h)*9,Math.cos(q.h),-Math.sin(q.h)]};
 const war=grp(sc),W1='#8f9bab',W2='#a9b4c2',W3='#6c7889',DK='#3b4454';war.rotation.order='YXZ';
 B(war,-.6,.35,0,12,1.5,3,W1);B(war,5.9,.5,0,1.4,1.3,2,W1);B(war,6.9,.65,0,.9,1,1,W1);B(war,-.6,-.5,0,11.8,.5,2.8,'#a8322b');B(war,-.4,1.15,0,12.4,.14,2.7,DK);
 B(war,1.2,2,0,3,1.6,2.1,W2);B(war,1.5,3.2,0,1.9,.9,1.7,W2);B(war,2.48,3.25,0,.08,.4,1.4,'#1d2736');B(war,.9,4.8,0,.22,2.6,.22,DK);B(war,.9,5.1,0,.18,.18,1.7,DK);
 B(war,-1.6,2.1,0,1.4,1.9,1.2,W3);B(war,-1.6,3.15,0,1.45,.3,1.25,DK);B(war,-3.6,1.75,0,1.9,1.1,1.8,W2);
 for(const[x,s]of[[4.1,1],[-5.3,-1]]){B(war,x,1.6,0,1.4,.9,1.3,W3);for(const z of[-.28,.28])B(war,x+s*1.25,1.75,z,1.5,.2,.2,DK)}
 B(war,-6.4,2,0,.12,1.8,.12,DK);B(war,-6.95,2.55,0,1,.65,.08,'#e2492f');fuse(war);const rad=grp(war,.9,6.2,0);B(rad,0,0,0,.2,.7,1.7,W3);
 /* in from the open sea, between Oahu and the container ship, to her station */
 const IN=[[-112,106],[-68,80],[-50,77.4],[-28,78.4],[TX,TZ]],leg=IN.slice(1).map((q,i)=>Math.hypot(q[0]-IN[i][0],q[1]-IN[i][1])),all=leg.reduce((a,b)=>a+b),course=d=>{d=Math.max(0,Math.min(all-.01,d));let i=0;while(d>leg[i])d-=leg[i++];const k=d/leg[i];return[IN[i][0]+(IN[i+1][0]-IN[i][0])*k,IN[i][1]+(IN[i+1][1]-IN[i][1])*k]};
 const tp=grp(sc);B(tp,0,0,0,.95,.95,5,'#2f8a57');B(tp,0,0,2.8,.8,.8,.8,'#ffc928');B(tp,0,0,-2.4,1.9,.18,.8,'#1d2230');B(tp,0,0,-2.4,.18,1.9,.8,'#1d2230');fuse(tp);
 const bits=[];for(let i=0;i<14;i++){const m=B(sc,0,-50,0,.7+H(i,91)*1.2,.4,.7+H(i,92)*1.4,['#8f9bab','#a9b4c2','#6c7889','#ff8a3d'][i%4]);bits.push(m)}
 const col=[];for(let i=0;i<9;i++){const m=B(sc,0,-50,0,1,1,1,i%3?'#ffffff':'#dff4ff',1);col.push(m)}
 tick((t,dt)=>{const u=((t-FIRE)%CY+CY)%CY,t0=t-u,go=dt&&smoke;
  tp.visible=u<HIT;if(tp.visible){const[x0,z0,dx,dz]=at0(t0),P=k=>{const a=(1-k)*(1-k),b=2*k*(1-k),c=k*k;return[a*x0+b*(x0+dx*13)+c*TX,a*z0+b*(z0+dz*13)+c*TZ]},k=Math.pow(u/HIT,1.35),[x,z]=P(k),[x2,z2]=P(Math.min(1.02,k+.02));tp.position.set(x,SCOPE+(-.3-SCOPE)*Math.min(1,k*2.2),z);tp.rotation.y=Math.atan2(x2-x,z2-z);if(go&&k>.18)for(let i=0;i<2;i++)if(Math.random()<dt*42)smoke(x+R0(.7),.25,z+R0(.7),R0(.7),.25,R0(.7),.55+Math.random()*.4,'#ffffff',1.7)}
  const v=u-HIT,GO=8,ARR=30,sail=v>GO,k=Math.min(1,(v-GO)/(ARR-GO)),d=sail?all*(1-Math.pow(1-k,1.6)):all,[wx,wz]=course(d),[bx,bz]=course(Math.min(all-.5,d-3)),[fx,fz]=course(d+3),sink=v>0&&!sail?v:0;
  war.visible=v<6||sail;rad.rotation.y=t*2;war.scale.setScalar(sail?Math.max(.01,Math.min(1,(v-GO)/1.5)):1);
  war.position.set(wx,.45+Math.sin(t*1.2)*.12-Math.pow(Math.max(0,sink-.6),1.7)*.62,wz);war.rotation.set(Math.sin(t*.9)*.03+sink*.06,Math.atan2(-(fz-bz),fx-bx),Math.min(.95,Math.max(0,sink-.3)*.24));
  if(go&&sail&&k<.96&&Math.random()<dt*16){const l=Math.hypot(fx-bx,fz-bz)||1;smoke(wx-(fx-bx)/l*7+R0(1),.3,wz-(fz-bz)/l*7+R0(1),R0(.7),.25,R0(.7),.45+Math.random()*.45,'#ffffff',2.4)}
  if(go&&sink>.2&&sink<5&&Math.random()<dt*14)smoke(TX+R0(3),1.5,TZ+R0(1.5),R0(.6)+.4,2.4,R0(.6),.7+Math.random()*.7,pick(['#4b515c','#6f7784'],pn),2.2);
  bits.forEach((m,i)=>{const a=i*2.4,s=4+H(i,93)*8,y=(13+H(i,94)*11)*v-14*v*v;m.visible=v>0&&y>-1.5;m.position.set(TX+Math.cos(a)*s*v,y,TZ+Math.sin(a)*s*v);m.rotation.set(v*5+i,v*4,i)});
  col.forEach((m,i)=>{const w=v-(i?.05:0),a=i*.785,q=i?2.2:0,h=w>0&&w<1.7?Math.sin(Math.min(1,w/1.7)*Math.PI)*(i?7+H(i,95)*6:17):0;m.visible=h>.05;m.scale.set(i?2:3,Math.max(.1,h),i?2:3);m.position.set(TX+Math.cos(a)*q*(1+w*.8),h/2-.2,TZ+Math.sin(a)*q*(1+w*.8))});
  if(go&&v>0&&v<.5)for(let i=0;i<3;i++)smoke(TX+R0(3),1,TZ+R0(3),R0(9),5+Math.random()*8,R0(9),.7+Math.random()*.7,pick(['#ffffff','#dff4ff','#ffb02e'],pn),1.2);})}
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
walk(bld,[[-8,5],[5.6,5],[5.6,-5],[5.6,5]],{hat:'#ffffff',top:'#ffc928'});walk(bld,[[-7.4,5],[-7.4,-1],[-7.4,5],[4,5.4]],{hat:'#ffffff',top:'#ffc928'},1.4,9);idle(bld,7.5,1,1.5,{hat:'#ffffff',top:'#ffc928',wave:1},-.9);
/* ---- the rest of the campus: two matching wings, a garage and an office, and the square between them and the water ----
   Everything here is white, navy, yellow and light blue, like the courthouse and its crane. */
{const g=grp(sc,14.5,1,49.5),D=grp(g),Y1='#ffc928',NV='#22304c',WH='#f7f4ec',BL='#4cc3ff',SL='#cfd6de',WX=5.9,WZ=-4;
 /* one wing: floor, three walls, white columns, yellow lintel, stepped navy roof */
 const wing=x=>{B(D,x,.06,WZ,7.4,.12,6.4,'#dcd6c8');B(D,x,2.4,WZ-3,7.4,4.8,.4,WH);for(const s of[-1,1]){B(D,x+s*3.5,2.4,WZ,.4,4.8,6,WH);B(D,x+s*3.4,2.2,WZ+3.1,.7,4.4,.7,'#ffffff');B(D,x+s*3.4,.25,WZ+3.1,1,.5,1,SL)}B(D,x,4.7,WZ+3.1,7.6,.6,.8,Y1);B(D,x,5.25,WZ,8.2,.5,7.4,NV);B(D,x,5.75,WZ,6.6,.5,5.8,'#33415f')};wing(-WX);wing(WX);
 /* left, the garage it started in: laptops, and a wall of ideas */
 for(const x of[-1.6,1.6]){B(D,x-WX,1.15,WZ,2.3,.16,1.2,'#ffffff');for(const q of[-1,1])B(D,x-WX+q,.55,WZ,.14,1.1,1,NV);const m=B(D,x-WX,1.6,WZ+.3,.8,.6,.07,NV);m.rotation.x=.25;B(D,x-WX,1.27,WZ,.8,.08,.55,SL);B(D,x-WX+.8,1.38,WZ+.1,.24,.32,.24,Y1)}
 B(D,-WX,3,WZ-2.76,5.6,2.2,.08,'#ffffff');[[Y1,-2.1,3.6],[BL,-1.5,3.5],[NV,-2,2.9],[Y1,-1.4,2.8],[BL,1.5,3.6],[Y1,2.1,3.5],[BL,1.8,2.8]].forEach(([c,x,y])=>B(D,x-WX,y,WZ-2.7,.48,.48,.06,c));B(D,-WX,3.3,WZ-2.7,1.4,.1,.06,NV);B(D,-WX,2.9,WZ-2.7,1.8,.1,.06,NV);
 /* right, the office it grew into: a glass front with a door, and the flag */
 for(const x of[-2.2,2.2]){B(D,x+WX,2.3,WZ+2.9,1.9,4.2,.12,'#bfe6ff');B(D,x+WX,2.3,WZ+2.98,.14,4.2,.12,'#ffffff');B(D,x+WX,2.6,WZ+2.98,1.9,.14,.12,'#ffffff')}B(D,WX,3.9,WZ+2.9,2.4,1.1,.12,'#bfe6ff');for(const s of[-1,1])B(D,WX+s*1.18,2.3,WZ+2.95,.16,4.2,.2,NV);for(const z of[-1.6,.6])B(D,WX+3.74,2.8,WZ+z,.08,1.9,1.5,'#bfe6ff');B(D,WX,1.1,WZ-.6,3.4,.16,1.6,'#ffffff');B(D,WX,.55,WZ-.6,.4,1.1,.4,NV);
 B(D,WX,8,WZ,.18,4,.18,'#ffffff');const fl=grp(g,WX,9.3,WZ);B(fl,1.1,0,0,2.2,1.3,.08,Y1);tick(t=>fl.rotation.y=Math.sin(t*2.4)*.35);
 /* the idea, on the garage roof: a big light bulb */
 const bx=-WX,bz=WZ;for(const[y,w,c]of[[6.2,1.9,NV],[6.55,1.5,'#8f95a1'],[6.9,1.7,'#c3ccd6'],[7.25,1.5,'#8f95a1'],[7.6,1.7,'#c3ccd6']])B(D,bx,y,bz,w,.36,w,c);const bulb=grp(g,bx,-.6,bz);live.push({id:'bld',o:bulb,at:[[0,10.8,0]],r:3.2});for(const[y,h,w,q]of[[8.8,.9,1.7,1.3],[9.6,.8,2.5,1.8],[10.9,1.9,3.5,2.5],[12.1,.6,2.6,1.9]])for(const[a,b]of[[w,q],[q,w]])B(bulb,0,y,0,a,h,b,y>9.2?'#fff0a0':'#ffe15a',1);for(const s of[-.45,.45])B(bulb,s,10.5,1.77,.16,1.5,.05,'#ff9f1c',1);B(bulb,0,11.2,1.77,.95,.16,.05,'#ff9f1c',1);const glow=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#fff3a8',transparent:true,opacity:.3,depthWrite:false}));glow.position.y=10.8;bulb.add(glow);tick(t=>glow.scale.setScalar(4.3+Math.sin(t*2.2)*.4));
 word(D,'LEGALTECH',WX,5.52,WZ+3.3,.215,Y1,.3);
 /* banners along the path */
 for(const z of[.6,4.4])for(const s of[-1,1]){B(D,s*1.7,1.9,z,.14,3.8,.14,NV);B(D,s*2.2,2.95,z,.9,1.5,.08,s>0?BL:Y1);B(D,s*1.7,.12,z,.5,.24,.5,NV)}
 /* the pitch: a board with the chart that only goes up */
 const Pq=grp(g,6,0,1.5);Pq.scale.setScalar(.82);Pq.rotation.y=.2;for(const s of[-2.4,2.4])B(Pq,s,1.6,0,.25,3.2,.25,NV);B(Pq,0,4,0,6.4,4.4,.25,NV);B(Pq,0,4,.1,6,4,.12,'#ffffff');B(Pq,-2.5,4,.2,.12,3.2,.06,NV);B(Pq,0,2.45,.2,5,.12,.06,NV);const bars=[.4,.55,.8,1.2,1.8,2.7].map((h,i)=>{const m=B(Pq,-1.95+i*.72,2.5+h/2,.2,.46,h,.06,i===5?Y1:BL);m.keep=1;m.h=h;return m});[[-1.6,3.1,.12],[-.7,3.35,.3],[.2,3.8,.62],[1,4.5,.85]].forEach(([x,y,a])=>B(Pq,x,y+.25,.26,1.06,.15,.06,NV).rotation.z=a);const hd=B(Pq,1.62,5.25,.26,.62,.62,.06,NV);hd.rotation.z=Math.PI/4;fuse(Pq);tick(t=>{const u=(t*.16)%1;bars.forEach((m,i)=>{const k=Math.min(1,Math.max(.04,u*9-i));m.scale.y=m.h*k;m.position.y=2.5+m.h*k/2})});
 /* the square: ping-pong, a coffee cart, beanbags, pizza */
 B(D,-5.6,1.05,2,4,.16,2.2,NV);B(D,-5.6,1.15,2,4,.04,.1,'#ffffff');B(D,-5.6,1.35,2,.06,.45,2.3,'#ffffff');for(const a of[-1.7,1.7])for(const b of[-.8,.8])B(D,-5.6+a,.5,2+b,.14,1,.14,SL);
 B(D,-7,1,5.3,2.2,1.7,1.4,NV);B(D,-7,1.95,5.3,2.5,.2,1.7,WH);B(D,-7.5,2.4,5.3,.7,.8,.7,SL);for(const s of[-1,1])B(D,-7+s,2.9,5.3,.12,2,.12,NV);for(let k=0;k<4;k++)B(D,-8.05+k*.7,3.95,5.3,.7,.24,2,k%2?'#ffffff':Y1);
 for(const[x,z,c]of[[-3.6,4.7,Y1],[-2.4,5.6,BL]]){B(D,x,.35,z,1.3,.7,1.3,c);B(D,x,.8,z-.4,1.1,.5,.5,c)}
 for(let i=0;i<4;i++){const m=B(D,-9,.16+i*.2,.6,1.05,.18,1.05,i%2?'#ffffff':WH);m.rotation.y=H(i,6)*.4-.2}fuse(D);
 const pg=B(g,0,0,0,.26,.26,.26,'#ffffff',1),pp=[-1,1].map((s,i)=>{const p=person({skin:SK[i+1],hair:HR[i+1],top:i?Y1:BL,long:i});p.position.set(-5.6+s*2.8,0,2);p.rotation.y=-s*Math.PI/2;B(p.A[1],0,-.85,.1,.1,.5,.4,Y1);g.add(p);return p});tick(t=>{const n=Math.floor(t/.7),u=t/.7-n,d=n%2?-1:1;pg.position.set(-5.6-d*2.1+d*4.2*u,1.45+Math.abs(Math.sin(u*Math.PI*1.35))*.75,2+Math.sin(n*2.3)*.5);pp.forEach((p,i)=>p.A[1].rotation.x=-1.1-(((n%2===1)===(i===1))?Math.max(0,1-u*3):0)*.9)});
 /* the team: heads down at laptops, one pitching, two investors, one on a beanbag */
 [[-1.6,0],[1.6,1]].forEach(([x,i])=>{const p=person({skin:SK[i+1],hair:HR[i],top:[BL,Y1][i],leg:NV,long:i===1});p.position.set(x-WX,0,WZ+1.45);p.rotation.y=Math.PI;g.add(p);tick(t=>{p.A[0].rotation.x=-1.15+Math.sin(t*13+i)*.1;p.A[1].rotation.x=-1.15+Math.cos(t*14+i)*.1})});
 idle(g,3.2,0,3,{top:'#ffffff',leg:NV,hair:HR[0],wave:1},.5);idle(g,5.4,0,5.2,{top:NV,leg:NV,bag:1},Math.PI+.1);idle(g,7.4,0,4.9,{top:SL,leg:NV,long:1,hair:HR[2],skin:SK[2]},Math.PI-.1);idle(g,-5.1,0,5.4,{top:'#ffffff',leg:NV,long:1,skin:SK[3]},-1.5);
 {const p=person({skin:SK[4],hair:HR[2],top:Y1,leg:NV});p.position.set(-2.4,.05,6);p.L.forEach(l=>l.rotation.x=-1.4);p.A.forEach(a=>a.rotation.x=-1.1);B(p,0,1.05,.75,.7,.06,.5,SL);B(p,0,1.35,1,.7,.55,.06,NV);g.add(p)}}
/* drifting leaves and the wake */
const PN=480,pool=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),PN),ps=[],po=new T.Object3D(),pc=new T.Color();pool.frustumCulled=false;sc.add(pool);for(let i=0;i<PN;i++){ps.push({l:0});pool.setColorAt(i,pc.set('#fff'))}let pn=0;
const puff=(x,y,z,vx,vy,vz,s,c,l)=>{Object.assign(ps[pn],{x,y,z,vx,vy,vz,s,l});pool.setColorAt(pn,pc.set(c));pool.instanceColor.needsUpdate=true;pn=(pn+1)%PN},R=(a=1)=>(Math.random()-.5)*2*a;
smoke=puff;
live.push({id:'stan',o:grp(sc,DISH[0],11.5,DISH[1]),at:[0,0,0],r:4.6},{id:'diver',o:grp(sc,DVX+13,1,DVZ+2.6),at:[-6,0,6],r:5},{id:'oahu',o:grp(sc,-29,6,111),at:[-4,1,6],r:5},{id:'newport',o:grp(sc,NX,1,NZ),at:[-9,-3,2,8,14,20,26,32,38].map(x=>[x,1,2]),r:4.5});
/* and the parts of an area you can see through or that aren't blocks */
live.push({id:'gate',o:grp(sc,-70,0,-18.5),at:[-2,-9,-16,-23,-30,-37,-44,-50].map(x=>[x,x<-46||x>-6?9:14,0]),r:8},{id:'hou',o:grp(sc,-28,0,32),at:[4,8].map(y=>[0,y,0]),r:4});
live.push({id:'submarine',o:sub,at:[-7,-3,1,5],r:2.6});
/* signs: only places Frank has lived in or been at */
const tags=[['bld',()=>[14.5,16,31]],['hou',()=>[-17,24,30]],['nav',()=>[49,19,11]],['yale',()=>[33.5,29,-39]],['stan',()=>[-45,15,4]]].map(([q,f])=>({q,e:labels[q],f,v:new T.Vector3()}));
/* things that can be hovered: each one's whole area, grounds included, as boxes of blocks [id, x0, y0, z0, x1, y1, z1] looked up in order, and where its label stands */
const spots=[['ibiza',-104,-2,25,-57,30,76],['korea',-58,0,23,-33,30,38],['hou',-52,0,38,-4,14,49],['hou',-34,0,49,-4,14,60],['hou',-34,0,22,-5,24,38],['bld',4,0,24,26,34,60],['court',4,0,-23,16,34,-11,[10.5,32,-16.5]],['empire',-18,0,-34,-6,60,-23],['wtc',3,0,-23,26,60,-3,[20.5,43,-17.5]],['wtc',3,0,3,26,30,24,[15,17,13]],['court',-18,0,-62,18,30,-24],['yale',17,0,-48,50,30,-18],['nav',41,0,6,58,28,22],['stan',-71,0,-13,-31,58,24],['stan',-25,0,-23,-5,18,-5,[-14.5,19,-13.5]],['base',26,-16,20,52,22,55],['gate',-126,-1,-27,-68,34,-11],['newport',82,0,-7,140,20,21],['diver',46,-10,20,90,0,62],['oahu',-64,-1,78,-6,26,132]],
 stand={ibiza:[-79,15,42],korea:[-41,19,31],hou:[-13,9,47],empire:[-11.5,53,-28.5],wtc:[20.5,43,-17.5],court:[0,24,-46],nav:[49,21,11],yale:[33.5,27,-37],stan:[-45,9,4],base:[38,13,30],gate:[-97,30,-19],newport:[97,10,4],diver:[68,8,38],oahu:[-36,14,102]},_v=new T.Vector3(),ray=new T.Raycaster(),ndc=new T.Vector2();
/* follow the line of sight through the blocks to the first one it meets; animals and boats on the way count too */
const look=(px,py)=>{ray.setFromCamera(ndc.set(px/W*2-1,1-py/Hh*2),cam);const{origin:o,direction:d}=ray.ray;let far=700,hit=null;for(let t=Math.max(0,(o.y-(Y-OY))/-d.y);t<700;t+=.4){const x=Math.floor(o.x+d.x*t),y=Math.floor(o.y+d.y*t),z=Math.floor(o.z+d.z*t);if(y<-OY)break;if(get(x,y,z)){far=t;hit=[x,y,z];break}}
 let best=null,bt=far+3;for(const m of live)for(const s of m.at){_v.set(s[0]??s,s[1]??1,s[2]??0).applyMatrix4(m.o.matrixWorld);const t=_v.sub(o).dot(d);if(t>0&&t<bt&&_v.addScaledVector(d,-t).length()<m.r){bt=t;best=m}}if(best)return best;
 if(!hit)return null;const[x,y,z]=hit,s=spots.find(b=>x>=b[1]&&x<b[4]&&y>=b[2]&&y<b[5]&&z>=b[3]&&z<b[6]);return s?{id:s[0],at:s[7]}:null};
/* a slow, wandering camera. Drag turns the island; the page still scrolls. */
let W=1,Hh=1,narrow=false,turnBy=0,turnV=0,drag=null,time=0,T0=0,mx=0,my=0,sx=0,sy=0,seen=true,raf=0;
const size=()=>{W=host.clientWidth||1;Hh=host.clientHeight||1;narrow=W/Hh<1;re.setPixelRatio(Math.min(devicePixelRatio||1,narrow?1.75:2));re.setSize(W,Hh,false);cam.aspect=W/Hh;if(still)draw(0)};
/* where the camera is, and where it's going: p position, l the point it looks at, f field of view, x and y picture offsets */
let wet=false,held=0,now=null,from=null,fly=1,flyFor=1;const mix=(a,b,k)=>({p:a.p.map((v,i)=>v+(b.p[i]-v)*k),l:a.l.map((v,i)=>v+(b.l[i]-v)*k),f:a.f+(b.f-a.f)*k,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,n:a.n+(b.n-a.n)*k}),gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
/* the aerial tour: about two and a half minutes a lap around the island, swooping lower and closer on the way. On wide screens the island sits right of centre, clear of the words. */
const tour=t=>{const a=.95+t*.042,r=122+Math.sin(a*2+.6)*20,k=W/Hh<1?1.22:1;return{p:[-6+Math.sin(a)*r*k,(54+Math.sin(a*3)*13)*k,8+Math.cos(a)*r*k],l:[-6+Math.sin(a+2.2)*14,9,10+Math.cos(a+2.2)*14],f:48,x:-Math.max(0,W-Hh)*.18,y:-Hh*.045,n:230}};
/* a fixed spot, with a slow sway so it feels alive. On screens narrower than 16:10 it slides sideways to keep the subject in view, and on phones it also takes a wider lens. */
const spot=(s,t)=>{if(s.tour)return tour(t);const fc=Math.cos(sub.rotation.y),fs=Math.sin(sub.rotation.y),at=s.follow?([a,y,b])=>[sub.position.x+fc*a+fs*b,y,sub.position.z-fs*a+fc*b]:v=>v,w=[Math.sin(t*.21)*.7,Math.sin(t*.27+1)*.3,Math.cos(t*.17)*.7],f0=Math.tan((s.f||48)*Math.PI/360),k=W/Hh<1?.6:1,F=Math.atan(f0/k);return{p:at(s.p).map((v,i)=>v+w[i]),l:at(s.l),f:F/Math.PI*360,x:((s.keep??.5)-.5)*Math.max(0,1.6*Hh*k-W),y:-Hh*(k<1?.13:.045),n:230}};
/* a place's label shows only while the cursor is on the place itself. On touch, a tap shows it. */
let hx=-1,hy=-1,open=null,hot=null,wasOpen=null,focus=null,over=false,mouse=true,pressed=null,beat=0;for(const k of['pointermove','pointerdown'])on(window,k,e=>{hx=e.clientX;hy=e.clientY;over=e.target===cv;mouse=e.pointerType==='mouse';beat=0;if(still)draw(0)});
/* a click follows the link of what's under the cursor; a tap shows it first, and a second tap follows it */
on(cv,'pointerdown',e=>{pressed=[e.clientX,e.clientY];wasOpen=open});on(cv,'click',e=>{if(shot||!pressed||Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])>6)return;drag=null;over=true;beat=3;hot=look(e.clientX,e.clientY);/* a finger is blunt: try close by too */if(!mouse&&!hot)for(const q of[9,18])for(let i=0;i<8&&!hot;i++)hot=look(e.clientX+Math.cos(i*Math.PI/4)*q,e.clientY+Math.sin(i*Math.PI/4)*q);draw(0);const id=open?tags.find(g=>g===open).q:hot?.id;if(id&&links[id]?.href&&(mouse||open&&open===wasOpen))links[id].click()});
for(const[id,a]of Object.entries(links)){on(a,'focus',()=>{if(!a.matches(':focus-visible'))return;focus={id};if(still)draw(0)});on(a,'blur',()=>{focus=null;if(still)draw(0)})}let lit=null;
const light=()=>{const h=focus??(open?null:hot),a=h&&links[h.id]?.href&&!(tags.some(g=>g.q===h.id)&&!focus)?links[h.id]:null;if(a!==lit){lit?.classList.remove('on');a?.classList.add('on');lit=a}cv.style.cursor=drag===null&&(a||open&&links[open.q])?'pointer':'';if(!a)return;const at=h.at??stand[h.id],m=at?null:h.o??live.find(l=>l.id===h.id)?.o;if(m)_v.setFromMatrixPosition(m.matrixWorld).setY(_v.y+4);else _v.set(...at);_v.project(cam);const w=a.offsetWidth,q=a.offsetHeight,x=(_v.x+1)/2*W,l=Math.max(8,Math.min(W-w-8,x-w/2)),y=Math.max(8,Math.min(Hh-q-20,(1-_v.y)/2*Hh-q-14));a.style.setProperty('--x',Math.max(6,Math.min(w-6,x-l))+'px');a.style.transform=`translate(${l.toFixed(1)}px,${y.toFixed(1)}px)`};on(document.documentElement,'pointerleave',e=>{if(e.pointerType==='mouse'){hx=hy=-1;if(still)draw(0)}});
/* zooming into the home view, like a map. s is how close (1 is the whole island, 1/9 the closest) and x, z how far the middle has moved: capitals are where it's heading, small letters where it is now */
const Z={S:1,X:0,Z:0,s:1,x:0,z:0,cx:0,cz:0,tilt:0,lift:0},NEAR=1/9,root=document.documentElement;let sway=0,dragY=0,spin=false,wheeled=0;const fingers=new Map();
/* data-zoomed: it's zoomed in now. data-wheel: scrolling belongs to the map and doesn't turn pages (see ScrollPages), from the first zoom until a scroll that starts after it's back out. */
const flag=()=>{if(Z.S<1)root.dataset.zoomed=root.dataset.wheel='';else delete root.dataset.zoomed},unflag=()=>{delete root.dataset.zoomed;delete root.dataset.wheel};ac.signal.addEventListener('abort',unflag);
/* the point on the ground under a point on the screen */
const ground=(px,py)=>{ray.setFromCamera(ndc.set(px/W*2-1,1-py/Hh*2),cam);const{origin:o,direction:d}=ray.ray,t=(4+Z.lift-o.y)/Math.min(-.08,d.y);return[o.x+d.x*t,o.z+d.z*t]};
const hold=()=>{if(Z.S>.995){Z.S=1;Z.X=Z.Z=Z.tilt=0}else{const b=Math.min(1,(1-Z.S)*1.7);Z.X=Math.max(-105*b,Math.min(125*b,Z.X));Z.Z=Math.max(-65*b,Math.min(125*b,Z.Z))}flag();if(still)draw(0)};
const zoomAt=(k,px=W/2,py=Hh/2)=>{const n=Math.max(NEAR,Math.min(1,Z.S/k)),g=ground(px,py);for(const[q,a,i]of[['X','x',0],['Z','z',1]]){const c=i?Z.cz:Z.cx,to=Z[q]+c*Z.S,G=to+(g[i]-Z[a]-c*Z.s)*Z.S/Z.s;Z[q]=G+(to-G)*n/Z.S-c*n}Z.S=n;hold()};
const pan=(x0,y0,x1,y1)=>{const a=ground(x0,y0),b=ground(x1,y1);for(const[q,w,i]of[['X','x',0],['Z','z',1]]){const v=a[i]-b[i];Z[q]+=v;Z[w]+=v}hold()};
const spread=()=>{const[a,b]=[...fingers.values()];return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
/* one finger or the mouse: turns the whole island, or moves around once zoomed in (with Shift or the right button it still turns, and tilts). Two fingers pinch, move and twist. */
on(cv,'pointerdown',e=>{drag=e.clientX;dragY=e.clientY;spin=e.button===2||e.shiftKey;cv.setPointerCapture(e.pointerId);if(e.pointerType==='touch'){if(e.isPrimary)fingers.clear();fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size>1)pressed=null}});
on(cv,'pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/Hh-.5}if(drag===null||shot)return;
 if(fingers.size>1){if(!fingers.has(e.pointerId))return;const a=spread();fingers.set(e.pointerId,[e.clientX,e.clientY]);const b=spread();if(fingers.size>2)return;turnV=0;turnBy+=Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a));if(Z.S<1)pan(a.x,a.y,b.x,b.y);zoomAt(b.d/a.d,b.x,b.y);return}
 if(Z.S<1&&!spin)pan(drag,dragY,e.clientX,e.clientY);else{turnV=(drag-e.clientX)*.004;turnBy+=turnV;if(Z.S<1)Z.tilt=Math.max(-.3,Math.min(.8,Z.tilt+(e.clientY-dragY)*.004))}drag=e.clientX;dragY=e.clientY;if(fingers.size)fingers.set(e.pointerId,[drag,dragY]);if(still)draw(0)});
for(const k of['pointerup','pointercancel'])on(cv,k,e=>{fingers.delete(e.pointerId);const[f]=fingers.values();if(f)[drag,dragY]=f;else drag=null});
on(cv,'contextmenu',e=>{if(!shot)e.preventDefault()});
/* a trackpad pinch arrives as a wheel with Ctrl held, and in Safari as a gesture. A plain wheel zooms only once zoomed in. */
window.addEventListener('wheel',e=>{if(shot)return;if(e.ctrlKey)e.preventDefault();const rested=e.timeStamp-wheeled>400;wheeled=e.timeStamp;if(!e.ctrlKey&&Z.S===1){if(rested)delete root.dataset.wheel;return}const y=e.deltaMode?e.deltaY*20:e.deltaY;zoomAt(Math.exp(-Math.max(-60,Math.min(60,y))*(e.ctrlKey?.012:.005)),e.clientX,e.clientY)},{passive:false,capture:true,signal:ac.signal});
let was=1;for(const k of['gesturestart','gesturechange'])window.addEventListener(k,e=>{if(shot||fingers.size)return;e.preventDefault();if(k==='gesturechange')zoomAt(e.scale/was,e.clientX,e.clientY);was=e.scale||1},{passive:false,signal:ac.signal});
on(window,'keydown',e=>{if(shot||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select'))return;const m={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(e.key==='+'||e.key==='=')zoomAt(1.6);else if(e.key==='-')zoomAt(1/1.6);else if(e.key==='Escape')zoomAt(0.01);else if(m&&Z.S<1){e.preventDefault();const a=ground(W/2,Hh/2),b=ground(W/2+m[0]*W*.12,Hh/2+m[1]*Hh*.12);Z.X+=a[0]-b[0];Z.Z+=a[1]-b[1];hold()}});
/* is there something solid at, or right next to, a point? The condo towers, the house and the Dish aren't made of blocks, so they're listed */
const solid=(x,y,z)=>{for(const[a,b,c,d,e]of[[-35.5,109,-22,119,32],[-23,108,-14,120,17],[-20,-19,-9,-8,18]])if(x>a&&x<c&&z>b&&z<d&&y<e)return true;for(let i=-3;i<4;i+=1.5)for(let j=-3;j<3;j+=1.5)for(let k=-3;k<4;k+=1.5)if(get(Math.floor(x+i),Math.floor(y+j),Math.floor(z+k)))return true;return false};
const lerp=(a,b,k)=>a+(b-a)*k;
/* everyone on the island is the same size, whatever the scale of the boat, chair or horse they're on */
sc.updateMatrixWorld(true);{const q=new T.Vector3();sc.traverse(g=>{if(g.L&&g.A)g.scale.divideScalar(g.getWorldScale(q).x)})}
function draw(dt){time+=dt;const t=still?14:time;
 const at=patrol(t),{x,z}=at,want=shot?.follow?1:0;held+=(want-held)*(dt?Math.min(1,dt*1.5):1);const y0=depth(at.u),climb=(depth(at.u+.006)-depth(at.u-.006))/(.012*2*(SUB.L+Math.PI*SUB.r)),afloat=Math.max(0,1-(UP-y0)/2)*(1-held),y1=y0+(-1.8-y0)*held;
 sub.position.set(x,y1+Math.sin(t*1.1)*(.05+.15*afloat),z);sub.rotation.y=at.h;sub.rotation.z=Math.atan(climb)*.6*(1-held)+Math.sin(t*.8)*.015*afloat;sub.rotation.x=(at.u>.275&&at.u<.5||at.u>.775?.07:0);prop.rotation.x+=dt*9;core.scale.y=1.8+Math.sin(t*5)*.12;crew.forEach((c,i)=>{c.rotation.y=(i?1.2:-.8)+Math.sin(t+i)*.3;c.A[0].rotation.x=c.A[1].rotation.x=-1.1+Math.sin(t*3+i)*.25});
 for(const f of ticks)f(t,dt);
 if(dt){const c=Math.cos(at.h),n=-Math.sin(at.h),spray=(a,b,y,vy,sz,l)=>puff(x+c*a-n*b,y,z+n*a+c*b,R(.8)-n*Math.sign(b)*.9,vy,R(.8)+c*Math.sign(b)*.9,sz,'#f2fbff',l),often=q=>Math.random()<dt*q;
  /* on the surface: a wake and a bow wave; going down: air from the vents; coming up: water pouring off the bow; at periscope depth: just a feather */
  if(afloat>.5){if(often(14))spray(-9.5,R(1.4),.3,.3,.4+Math.random()*.5,3.2);for(const b of[-1,1])if(often(9))spray(7.6,b*1.2,.4,.7,.4+Math.random()*.35,1.5)}
  if(climb<-.04&&y0>-3.4)for(const b of[-1,1])if(often(16))spray(R(6),b*1.2,.6,3.4,.45+Math.random()*.4,.9);
  if(climb>.04&&y0>-2.6)for(let i=0;i<2;i++)if(often(26))spray(7+R(1.5),R(1.8),.5,3+Math.random()*2,.6+Math.random()*.5,1.2);
  if(!held||held<.1)if(Math.abs(y0-SCOPE)<.5&&often(12))spray(.35,R(.2),.25,.3,.28+Math.random()*.2,1.3);
  if(y0<-6&&often(2.5))spray(-9,R(.5),y0+1,2.4,.3,2);
  if(Math.random()<dt*5)puff(33+R(16),10+Math.random()*4,-25+R(8),R(.8)-.6,-2,R(.8),.42,pick(AU,pn),4.8)}
 for(let i=0;i<PN;i++){const p=ps[i];if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;po.position.set(p.x,p.y,p.z);po.rotation.set(p.l*3,p.l*2,0);po.scale.setScalar(p.s*Math.min(1,Math.max(0,p.l*2)))}else po.scale.setScalar(0);po.updateMatrix();pool.setMatrixAt(i,po.matrix)}pool.instanceMatrix.needsUpdate=true;
 {const b=sg.attributes.position;for(let i=0;i<b.count;i++)b.array[i*3+1]=Math.sin(s0[i*3]*.35+t*1.3)*.2+Math.cos(s0[i*3+2]*.4+t)*.18;b.needsUpdate=true}
 if(drag===null){turnV*=.94;turnBy+=turnV}{const k=Z.s>.99?.04:0;sx+=(mx-sx)*k;sy+=(my-sy)*k}
 if(!still){const k=1-Math.exp(-dt*11);Z.s+=(Z.S-Z.s)*k;Z.x+=(Z.X-Z.x)*k;Z.z+=(Z.Z-Z.z)*k}else{Z.s=Z.S;Z.x=Z.X;Z.z=Z.Z}
 /* the slow sway stops while it's zoomed in, and carries on from there */
 const far=Math.max(0,Math.min(1,(Z.s-.6)/.4));sway=still?14:sway+dt*far;const w=sway,yaw=.43+Math.sin(w*.045)*(narrow?.12:.19)+turnBy-sx*.12,pit=.56+Math.sin(w*.033+1)*.05+sy*.06,d=(narrow?Math.max(230,132/(Math.tan(23*Math.PI/180)*cam.aspect)):Math.max(300,143/(Math.tan(18*Math.PI/180)*cam.aspect)))+Math.sin(w*.05)*6;
 /* aimed so that everything from Oahu's canoe to the end of the pier stays on screen all the way through the sway: a little left of the middle, and nearer the front */
 const ax=narrow?0:-4,az=narrow?0:14,rx=Math.cos(yaw)*ax+Math.sin(yaw)*az,rz=-Math.sin(yaw)*ax+Math.cos(yaw)*az,cx=rx,cz=(narrow?9:6)+rz,X=Z.x+cx*Z.s,Zz=Z.z+cz*Z.s,at_=(q,e)=>[X+Math.sin(yaw)*Math.cos(q)*d*Z.s,4+e+(Math.sin(q)*d-4)*Z.s,Zz+Math.cos(yaw)*Math.cos(q)*d*Z.s];Z.cx=cx;Z.cz=cz;
 const q=Math.min(1.5,pit+Z.tilt*(1-far));/* up close, rise until nothing is in the camera's way */if(!shot){let up=0;if(Z.s<.6)for(;up<60;up+=1.5){const[a,b,c]=at_(q,up);if(!solid(a,b,c)&&!solid(a+(X-a)*.22,b+(4+up-b)*.22,c+(Zz-c)*.22))break}Z.lift+=(up-Z.lift)*(dt?1-Math.exp(-dt*(up>Z.lift?9:3)):1)}
 const hp=at_(q,Z.lift),to=shot?spot(shot,t):{p:hp,l:[X,4+Z.lift,Zz],f:narrow?46:36,x:0,y:Hh*(narrow?-.1:.01),n:narrow?Math.max(230,Math.hypot(...hp)+60):250};
 if(fly<1&&from){fly=Math.min(1,fly+dt/flyFor);const e=fly*fly*fly*(fly*(fly*6-15)+10);now=mix(from,to,e);now.p[1]+=Math.sin(e*Math.PI)*Math.max(gap(from.p,to.p)*.14,42-Math.max(from.p[1],to.p[1]))}else now=to;
 cam.fov=now.f;cam.setViewOffset(W,Hh,now.x,now.y,W,Hh);cam.position.set(...now.p);cam.lookAt(...now.l);cam.updateMatrixWorld();{const w=now.p[1]<-.4;if(w!==wet){wet=w;sky.copy(w?DEEP:AIR);sea.material.emissive.set(w?'#3aa5d4':'#000000')}sc.fog.near=w?14:now.n;sc.fog.far=w?120:now.n+330}if(shot){re.render(sc,cam);return}
 const st=narrow?14:22;
 {if(mouse&&beat--<=0){beat=3;hot=hx>=0&&over&&drag===null?look(hx,hy):null}const n=focus?null:tags.find(g=>g.q===hot?.id)??null;
  if(n!==open){for(const g of[open,n])if(g)g.until=performance.now()+400;open?.e.classList.remove('big');n?.e.classList.add('big');open=n}}
 for(const g of tags){if(!g.w||g.W!==W||g.until>performance.now()){g.w=g.e.offsetWidth;g.h=g.e.offsetHeight;g.W=W}g.v.set(...g.f()).project(cam);const px=(g.v.x+1)/2*W;const y=Math.max(g.h+8,(1-g.v.y)/2*Hh-st),x=Math.max(g.w/2+8,Math.min(W-g.w/2-8,px));g.e.style.setProperty('--s',st+'px');g.e.style.setProperty('--x',Math.max(6,Math.min(g.w-6,px-x+g.w/2))+'px');g.e.style.transform=`translate(${(x-g.w/2).toFixed(1)}px,${(y-g.h).toFixed(1)}px)`}
 light();
 re.render(sc,cam)}
sky.set('#a9e4fb');sc.fog.color.copy(sky);sc.fog.near=230;sc.fog.far=560;sun.position.set(-51,87,53);sun.target.position.set(0,0,8);
const loop=ms=>{const dt=Math.max(0,Math.min(.05,(ms-T0)/1e3));T0=ms;draw(dt);raf=requestAnimationFrame(loop)};
on(window,'resize',size);size();draw(0);host.prepend(cv);
if(!still)raf=requestAnimationFrame(ms=>{T0=ms;loop(ms)});
const show=s=>{if(s===shot)return;shot=s;drag=null;fingers.clear();Z.S=Z.s=1;Z.X=Z.Z=Z.x=Z.z=Z.tilt=Z.lift=0;unflag();hot=focus=null;lit?.classList.remove('on');lit=null;open?.e.classList.remove('big');open=null;from=now;fly=still?1:0;if(from){const q=s?spot(s,time).p:[100,150,210];flyFor=Math.max(1.1,Math.min(2.4,.9+gap(from.p,q)/150))}if(still)draw(0)};
return{show,zoom:zoomAt,unmount(){lit?.classList.remove('on');cancelAnimationFrame(raf);ac.abort();re.dispose();re.forceContextLoss();cv.remove()}};
}
