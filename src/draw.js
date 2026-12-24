/* ===== DRAWING ===== */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(lerp(v,y[i],clamp(t,0,1))).toString(16).padStart(2,'0')).join('')};
const rgba=(h,a)=>{const c=hex(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
const seeded=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};

/* --- fish. Nose at the right, length L --- */
const FISH={
 trout:{top:[[0,.004],[.05,-.045],[.18,-.09],[.4,-.115],[.62,-.09],[.8,-.05],[.88,-.043]],bot:[[0,.012],[.06,.05],[.22,.1],[.44,.115],[.64,.082],[.8,.046],[.88,.043]],
  back:'#4d6b57',side:'#b9c7c0',belly:'#f2f2ea',tail:['sq',.16],dors:[.42,.56,.085],adip:1,anal:[.68,.78,.07],pelv:.52,stripe:'#e0708c',spots:'#24312a',eye:'#1c1a12'},
 lightning:{top:0,back:'#e79a1e',side:'#ffd252',belly:'#fff1c4',tail:['sq',.16],dors:[.42,.56,.085],adip:1,anal:[.68,.78,.07],pelv:.52,stripe:'#ee6a5e',spots:null,eye:'#5a1a10'},
 lmb:{top:[[0,.0],[.05,-.055],[.16,-.105],[.36,-.15],[.56,-.13],[.78,-.062],[.87,-.052]],bot:[[0,.03],[.07,.075],[.2,.125],[.42,.15],[.62,.115],[.78,.06],[.87,.052]],
  back:'#3f5426',side:'#8fa04a',belly:'#f0eed2',tail:['sq',.15],dors:[.33,.52,.07],dors2:[.54,.7,.1],anal:[.66,.76,.08],pelv:.38,band:'#26331a',jaw:.15,eye:'#3a1a08'},
 smb:{top:0,ref:'lmb',back:'#5a4220',side:'#a9833f',belly:'#efe4c2',tail:['sq',.15],dors:[.33,.52,.06],dors2:[.54,.7,.09],anal:[.66,.76,.08],pelv:.38,bars:'#4a3416',jaw:.1,eye:'#a02810'},
 cat:{top:[[0,.0],[.04,-.05],[.14,-.085],[.32,-.12],[.55,-.1],[.78,-.055],[.87,-.045]],bot:[[0,.03],[.06,.07],[.2,.11],[.42,.13],[.62,.1],[.78,.05],[.87,.045]],
  back:'#3f4a4c',side:'#7f8d88',belly:'#e8e6d6',tail:['fork',.18],dors:[.32,.4,.12],adip:1,anal:[.58,.78,.075],pelv:.5,few:'#2a3234',whisk:1,eye:'#111'},
 gill:{top:[[0,.02],[.05,-.07],[.16,-.19],[.36,-.27],[.56,-.23],[.74,-.1],[.83,-.06]],bot:[[0,.04],[.07,.1],[.2,.2],[.42,.26],[.6,.2],[.74,.09],[.83,.06]],
  back:'#3c5a48',side:'#7f9a5e',belly:'#e58b34',tail:['sq',.17],dors:[.3,.68,.1],anal:[.52,.7,.1],pelv:.36,bars:'#2f4a3e',ear:'#14202a',cheek:'#3f86b8',eye:'#111'},
 crappie:{top:[[0,.03],[.06,-.05],[.2,-.14],[.4,-.23],[.58,-.2],[.74,-.09],[.82,-.055]],bot:[[0,.05],[.08,.1],[.24,.19],[.44,.23],[.6,.18],[.74,.08],[.82,.055]],
  back:'#4c5c58',side:'#c6d0c6',belly:'#f5f5ec',tail:['sq',.18],dors:[.42,.7,.14],anal:[.46,.72,.14],pelv:.36,specks:'#1e2624',eye:'#111'},
 carp:{top:[[0,.03],[.05,-.05],[.16,-.12],[.34,-.175],[.56,-.14],[.76,-.065],[.85,-.05]],bot:[[0,.05],[.06,.08],[.2,.13],[.44,.155],[.64,.11],[.78,.058],[.85,.05]],
  back:'#6a5024',side:'#c39a48',belly:'#f0dca4',tail:['fork',.17],dors:[.32,.66,.09],anal:[.66,.75,.07],pelv:.46,scales:'#7a5a26',barb:1,eye:'#2a1a08'}};
FISH.lightning.top=FISH.trout.top;FISH.lightning.bot=FISH.trout.bot;FISH.smb.top=FISH.lmb.top;FISH.smb.bot=FISH.lmb.bot;
function drawFish(g,k,L,o={}){const F=FISH[k],ph=o.ph||0,A=o.amp===undefined?.035:o.amp,sil=o.sil;
 const bend=t=>Math.sin(ph-t*3.4)*A*t*t*2.2;const P=(t,y)=>[(.5-t)*L,(y+bend(t))*L];
 g.save();if(o.dir<0)g.scale(-1,1);if(o.alpha!==undefined)g.globalAlpha=o.alpha;
 const poly=pts=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
 const smooth=pts=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}const e=pts[pts.length-1];g.lineTo(e[0],e[1])};
 const at=(arr,t)=>{for(let i=1;i<arr.length;i++)if(t<=arr[i][0]){const a=arr[i-1],b=arr[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]))}return arr[arr.length-1][1]};
 const fin=sil||mix(F.back,F.side,.35),end=F.top[F.top.length-1][0];
 // tail
 const tb=end-.02,ty=F.tail[1],fk=F.tail[0]==='fork';g.fillStyle=fin;g.beginPath();let a=P(tb,-.04);g.moveTo(a[0],a[1]);
 a=P(1.0,-ty*.95);let b=P(.95,-ty*.5);g.quadraticCurveTo(b[0],b[1],a[0],a[1]);a=P(1.0,ty*.95);b=P(fk?.86:.955,0);g.quadraticCurveTo(b[0],b[1],a[0],a[1]);b=P(.95,ty*.5);a=P(tb,.04);g.quadraticCurveTo(b[0],b[1],a[0],a[1]);g.fill();
 // fins behind the body
 const dfin=(q,arr,s,lean)=>{const[x0,x1,h]=q;poly([P(x0,at(arr,x0)*.9),P(x0+(x1-x0)*.25+lean,at(arr,x0)+h*s),P(x1+lean*.8,at(arr,x1)+h*.55*s),P(x1,at(arr,x1)*.9)]);g.fill()};
 dfin(F.dors,F.top,-1,.03);if(F.dors2)dfin(F.dors2,F.top,-1,.04);dfin(F.anal,F.bot,1,.05);if(F.adip)dfin([.76,.8,.04],F.top,-1,.03);
 // body
 const body=()=>{g.beginPath();const T=F.top.map(p=>P(p[0],p[1])),B=F.bot.map(p=>P(p[0],p[1])).reverse();g.moveTo(T[0][0],T[0][1]);smooth(T);smooth([B[0],...B.slice(1)]);g.closePath()};
 let hi=0,lo=0;for(const p of F.top)hi=Math.min(hi,p[1]);for(const p of F.bot)lo=Math.max(lo,p[1]);
 body();if(sil){g.fillStyle=sil;g.fill();g.restore();return}
 const gr=g.createLinearGradient(0,hi*L,0,lo*L);gr.addColorStop(0,F.back);gr.addColorStop(.36,mix(F.back,F.side,.6));gr.addColorStop(.58,F.side);gr.addColorStop(.86,F.belly);gr.addColorStop(1,F.belly);g.fillStyle=gr;g.fill();
 g.save();g.clip();const rr=seeded(77),big=L>90;
 if(F.stripe){g.strokeStyle=F.stripe;g.globalAlpha*=.62;g.lineWidth=L*.045;g.beginPath();for(let t=.14;t<=.9;t+=.08){const p=P(t,-.004);t===.14?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1])}g.stroke();g.globalAlpha/=.62}
 const dots=(n,c,y0,y1,r0,r1,x0=.12,x1=.96)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n;i++){const t=x0+(x1-x0)*rr(),y=lerp(hi*y0,lo*y1,rr()),r=(r0+(r1-r0)*rr())*L,p=P(t,y);g.moveTo(p[0]+r,p[1]);g.arc(p[0],p[1],r,0,7)}g.fill()};
 if(F.spots)dots(big?110:34,F.spots,1,.18,.0032,.0062);
 if(F.specks)dots(big?170:44,F.specks,1,.7,.004,.01);
 if(F.few)dots(big?26:10,F.few,.7,.35,.004,.008);
 if(F.band){g.fillStyle=F.band;g.globalAlpha*=.75;g.beginPath();for(let i=0;i<15;i++){const t=.2+i*.05,p=P(t,-.012+.01*Math.sin(i*2.3)),r=(.02+.012*rr())*L;g.moveTo(p[0]+r*1.5,p[1]);g.ellipse(p[0],p[1],r*1.5,r,0,0,7)}g.fill();g.globalAlpha/=.75}
 if(F.bars){g.strokeStyle=F.bars;g.globalAlpha*=.38;g.lineWidth=L*.026;for(let i=0;i<8;i++){const t=.24+i*.075,p=P(t,at(F.top,t)*.95),q=P(t+.012,at(F.bot,t)*.5);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}g.globalAlpha/=.38}
 if(F.scales&&L>40){g.strokeStyle=F.scales;g.globalAlpha*=.4;g.lineWidth=Math.max(.5,L*.004);const st=big?.034:.06;g.beginPath();for(let y=-.17;y<.13;y+=st)for(let t=.24;t<.88;t+=st){const p=P(t+((Math.round(y/st)&1)?st/2:0),y);g.moveTo(p[0]-st*.1*L,p[1]-st*.5*L);g.arc(p[0],p[1],st*.55*L,-1.6,1.6,true)}g.stroke();g.globalAlpha/=.4}
 if(F.cheek){g.fillStyle=F.cheek;g.globalAlpha*=.5;const p=P(.13,.07);g.beginPath();g.ellipse(p[0],p[1],L*.09,L*.05,.3,0,7);g.fill();g.globalAlpha/=.5}
 g.fillStyle='rgba(255,255,255,.24)';g.beginPath();{const p=P(.38,hi*.62);g.ellipse(p[0],p[1],L*.26,L*.012,-.03,0,7);g.fill()}
 g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=Math.max(.7,L*.007);g.beginPath();{const p=P(.225,hi*.55),q=P(.225,lo*.7),m=P(.262,.01);g.moveTo(p[0],p[1]);g.quadraticCurveTo(m[0],m[1],q[0],q[1])}g.stroke();
 g.restore();
 if(F.ear){g.fillStyle=F.ear;const p=P(.245,-.015);g.beginPath();g.ellipse(p[0],p[1],L*.026,L*.034,0,0,7);g.fill()}
 // jaw, eye, paired fins, whiskers
 g.strokeStyle='rgba(20,20,10,.55)';g.lineWidth=Math.max(.7,L*.008);const jw=F.jaw||.07;{const p=P(.003,.012),q=P(jw,F.jaw?.05:.034),m=P(jw*.5,.022);g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(m[0],m[1],q[0],q[1]);g.stroke()}
 {const e=P(k==='cat'?.075:.095,hi*(k==='gill'||k==='crappie'?.28:.3)),r=L*(k==='cat'?.011:k==='gill'||k==='crappie'?.027:.019);g.fillStyle=k==='cat'?'#c9c39a':'#f0d98a';g.beginPath();g.arc(e[0],e[1],r,0,7);g.fill();g.fillStyle=F.eye;g.beginPath();g.arc(e[0],e[1],r*.66,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e[0]+r*.25,e[1]-r*.3,r*.22,0,7);g.fill()}
 g.fillStyle=rgba(mix(F.back,F.side,.45),.92);poly([P(.25,lo*.28),P(.36,lo*.95),P(.385,lo*.62)]);g.fill();poly([P(F.pelv,lo*.82),P(F.pelv+.09,lo*1.32),P(F.pelv+.1,lo*.86)]);g.fill();
 if(F.whisk||F.barb){g.strokeStyle=F.back;g.lineWidth=Math.max(.7,L*.008);const w=F.whisk?.15:.05;g.beginPath();for(const[y,dy]of F.whisk?[[.01,.1],[.03,.16],[-.01,-.03]]:[[.045,.06]]){const p=P(.03,y),q=P(.02+w*.5,y+dy*.8),z=P(.03+w,y+dy);g.moveTo(p[0],p[1]);g.quadraticCurveTo(q[0],q[1],z[0],z[1])}g.stroke()}
 g.restore()}

/* --- tackle. s = width in px, nose to the left --- */
function drawLure(g,art,a,b,s){g.save();const E=(x,y,rx,ry,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*s,y*s,rx*s,ry*s,r,0,7);g.fill()};
 const H=(x,y,z=.16)=>{g.strokeStyle='#d8dcd8';g.lineWidth=Math.max(1,s*.03);g.beginPath();g.moveTo(x*s,(y-z*.5)*s);g.lineTo(x*s,(y+z*.6)*s);g.arc((x-z*.42)*s,(y+z*.6)*s,z*.42*s,0,2.9);g.stroke()};
 const W=(pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w*s;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(pts[0]*s,pts[1]*s);for(let i=2;i<pts.length;i+=4)g.quadraticCurveTo(pts[i]*s,pts[i+1]*s,pts[i+2]*s,pts[i+3]*s);g.stroke()};
 const M=(c1,c2)=>{const q=g.createLinearGradient(0,-s*.2,0,s*.2);q.addColorStop(0,c1);q.addColorStop(1,c2);return q};
 switch(art){
 case'dough':E(0,0,.32,.28,M(a,b));E(-.12,-.08,.05,.04,'rgba(255,255,255,.6)');E(.1,.06,.035,.03,mix(a,'#ffffff',.5));E(.12,-.1,.03,.025,b);H(.3,.1,.2);break;
 case'tail':W([.05,0,.25,-.2,.48,.05],b,.09);E(-.16,0,.18,.17,a);E(-.22,-.05,.04,.03,'rgba(255,255,255,.7)');H(-.02,.12,.18);break;
 case'egg':E(.12,-.02,.22,.2,b);E(-.2,.05,.16,.16,a);E(-.25,0,.04,.04,'rgba(255,255,255,.7)');H(0,.2,.16);break;
 case'worm':W([-.42,.08,-.22,-.26,0,.02,.2,.28,.42,-.1],a,.13);W([-.12,-.05,-.08,-.02,-.03,.02],b,.14);break;
 case'liver':E(-.06,0,.36,.24,a,.2);E(.16,.08,.2,.17,b,.4);E(-.18,-.08,.08,.04,'rgba(255,255,255,.35)');H(.3,.12,.2);break;
 case'mack':g.fillStyle=M(b,'#e8eef0');g.beginPath();g.moveTo(-.42*s,-.18*s);g.lineTo(.36*s,-.22*s);g.lineTo(.42*s,.18*s);g.lineTo(-.36*s,.2*s);g.fill();for(let i=0;i<5;i++)W([-.32+i*.15,-.17,-.26+i*.15,-.08,-.3+i*.15,0],mix(b,'#0b1a24',.5),.045);H(.3,.12,.18);break;
 case'spoon':g.save();g.rotate(-.12);E(0,0,.42,.15,M(mix(a,'#ffffff',.45),b));E(-.06,-.05,.24,.035,'rgba(255,255,255,.65)');g.restore();H(.44,.02,.2);break;
 case'spinner':W([-.44,0,0,0,.36,0],'#c8cec8',.025);E(-.12,-.12,.2,.1,M(mix(a,'#ffffff',.5),a),-.35);E(.14,.02,.17,.08,b);for(let i=0;i<3;i++)E(.06+i*.08,.02,.02,.02,'#f5e34a');H(.36,.06,.2);break;
 case'jig':for(let i=0;i<7;i++)W([-.1,0,.12,-.1+i*.035,.42,-.18+i*.06],i&1?b:a,.045);E(-.22,0,.13,.13,a);E(-.25,-.03,.04,.04,'#111');H(.12,.12,.18);break;
 case'minnow':case'swimb':{const f=art==='swimb';E(0,0,.44,f?.13:.085,M(a,'#eef0e6'));W([-.32,.0,0,0,.34,0],b,.035);g.fillStyle=a;g.beginPath();g.moveTo(.4*s,0);g.lineTo(.56*s,-.13*s);g.lineTo(.56*s,.13*s);g.fill();E(-.32,-.03,.032,.032,'#111');if(f){W([.06,-.11,.08,0,.06,.11],'rgba(0,0,0,.35)',.02);W([.24,-.09,.26,0,.24,.09],'rgba(0,0,0,.35)',.02);for(let i=0;i<9;i++)E(-.2+i*.06,-.06-(i%2)*.02,.009,.009,'#1f2a22')}H(-.1,.14,.16);H(.2,.13,.16);break}
 case'stick':W([-.44,.12,-.1,-.24,.44,.14],a,.13);for(let i=0;i<6;i++)E(-.3+i*.12,.02-Math.sin((i+.6)/6*3.1)*.08,.014,.014,b);W([-.02,-.13,.02,-.05,-.02,.02],'#111',.03);H(.02,.1,.2);break;
 case'drop':W([-.3,-.44,-.3,0,-.3,.4],'rgba(230,235,230,.7)',.015);W([-.3,-.08,0,-.24,.42,-.04],a,.09);W([.1,-.15,.28,-.14,.42,-.04],b,.07);E(-.3,.42,.06,.08,'#8b949a');break;
 case'hog':W([-.4,0,0,-.05,.22,0],a,.16);W([.2,0,.36,-.2,.48,-.14],a,.07);W([.2,.02,.36,.2,.48,.16],a,.07);W([-.1,.06,-.02,.2,-.12,.24],a,.045);W([0,-.05,.06,-.2,-.04,-.24],a,.045);E(-.42,0,.08,.09,'#5a6468');for(let i=0;i<5;i++)E(-.28+i*.1,-.02,.013,.013,b);break;
 case'jigc':for(let i=0;i<9;i++)W([-.12,-.02,.06,-.24+i*.05,.2,-.2+i*.055],i&1?a:b,.03);W([.14,-.02,.34,-.22,.46,-.12],b,.08);W([.14,.04,.34,.24,.46,.14],b,.08);E(-.22,0,.14,.13,a);H(-.02,-.12,.2);break;
 case'lip':g.fillStyle=M(b,a);g.beginPath();g.moveTo(-.42*s,-.02*s);g.quadraticCurveTo(-.1*s,-.3*s,.4*s,-.04*s);g.quadraticCurveTo(-.05*s,.26*s,-.42*s,-.02*s);g.fill();E(-.26,-.05,.035,.035,'#111');H(-.08,.18,.16);H(.36,.06,.16);break;
 case'crank':E(.02,0,.32,.2,M(a,'#f0ecd8'));W([-.2,.0,.04,.02,.26,.02],b,.05);g.fillStyle='rgba(225,238,238,.75)';g.beginPath();g.moveTo(-.24*s,.06*s);g.lineTo(-.52*s,.3*s);g.lineTo(-.4*s,.36*s);g.lineTo(-.16*s,.14*s);g.fill();E(-.18,-.07,.04,.04,'#111');H(0,.24,.16);H(.33,.08,.16);break;
 case'sbait':W([-.44,.12,-.3,-.3,0,-.2],'#c8cec8',.025);E(.08,-.2,.17,.085,M('#ffffff',b),-.2);for(let i=0;i<8;i++)W([-.18,.14,.1,.08+i*.02,.42,.02+i*.04],i&1?a:mix(a,'#c0c8c0',.4),.035);E(-.28,.14,.11,.09,a);break;
 case'pop':E(.06,0,.32,.13,M(a,b));g.fillStyle=mix(a,'#c03a2a',.7);g.beginPath();g.ellipse(-.27*s,.0,.06*s,.14*s,.25,0,7);g.fill();E(-.12,-.05,.04,.04,'#111');W([.38,0,.46,-.08,.5,-.02],'#ffffff',.04);H(.02,.2,.15);H(.34,.1,.15);break;
 case'frog':W([.2,.02,.36,-.16,.5,-.04],a,.06);W([.2,.06,.36,.24,.5,.14],a,.06);E(0,0,.3,.18,M(a,'#e9e2ae'));E(-.16,-.12,.055,.055,'#f0d98a');E(-.17,-.12,.028,.035,'#111');for(const p of[[.02,-.08],[.12,-.03],[-.04,-.02]])E(p[0],p[1],.04,.028,b);break}
 g.restore()}

/* --- light, hills, water --- */
const SKY=[[-.06,'#33456f','#d79a80'],[.0,'#4a6a9c','#f5b984'],[.08,'#5c93c2','#f8d8a4'],[.25,'#4d9ad2','#cfe6ea'],[.55,'#4596d4','#c4e2ec'],[.8,'#4f8fc4','#ecd9ac'],[.93,'#4f6ea8','#f6ae6c'],[1.0,'#3c4f86','#ef8a5c'],[1.06,'#263358','#a9626a']];
function skyAt(E){const u=(E.t-SUNRISE[E.month])/(SUNSET[E.month]-SUNRISE[E.month]);let i=1;while(i<SKY.length-1&&u>SKY[i][0])i++;const a=SKY[i-1],b=SKY[i],t=clamp((u-a[0])/(b[0]-a[0]),0,1);
 let top=mix(a[1],b[1],t),bot=mix(a[2],b[2],t);const g={cloud:.72,fog:.8,rain:.82}[E.wx]||0,L=light(E);if(g){top=mix(top,mix('#39424c','#a9b6bd',L*1.9),g);bot=mix(bot,mix('#565c66','#d8dedd',L*1.9),g)}return{top,bot,u}}
const HILL=['#6f9a4c','#73a64b','#76ab4a','#8aac52','#b3a95c','#cfae62','#d4ad60','#d1a85c','#cba158','#c09a58','#a59658','#7f9853'];
const TREE=['#7a705c','#7d7560','#8ba35a','#5f8f45','#4f8440','#4a7c3d','#4a773c','#4f763a','#67803c','#a99a3e','#c79a34','#8d7a4e'];
function ridge(g,W,y,h,seed,col,W0=0){const r=seeded(seed);g.fillStyle=col;g.beginPath();g.moveTo(-5,y+2);const n=9;let px=-5,py=y-h*(.4+.4*r());g.lineTo(px,py);for(let i=1;i<=n;i++){const x=W*i/n+5,yy=y-h*(.35+.65*r());g.quadraticCurveTo(px+(x-px)*.5,py+(r()-.5)*h*.2,(px+x)/2+(x-px)*.25,(py+yy)/2);px=x;py=yy}g.lineTo(W+5,py);g.lineTo(W+5,y+2);g.fill()}
function drawBack(g,W,hz,E,s){const sk=skyAt(E),L=light(E),fogc=mix(sk.bot,'#ffffff',.1),wash=(c,d)=>mix(mix(c,'#20283a',clamp(.48-L*1.5,0,.48)),sk.bot,d);
 const q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,sk.top);q.addColorStop(1,sk.bot);g.fillStyle=q;g.fillRect(0,0,W,hz+2);
 const m=E.month,north=s.view==='north',west=s.view==='west',south=s.view==='south',pond=s.view==='pond';
 // sun
 if(!['cloud','rain'].includes(E.wx)&&sk.u>-.05&&sk.u<1.05){const sx=W*(west||south?.12+.72*sk.u:.88-.72*sk.u)*1,sy=hz-6-Math.sin(clamp(sk.u,0,1)*3.14)*hz*.86,lo=1-Math.sin(clamp(sk.u,0,1)*3.14),r=17+lo*9;
  const gl=g.createRadialGradient(sx,sy,2,sx,sy,r*5.5);gl.addColorStop(0,rgba(mix('#fffbe6','#ffd08a',lo),.85));gl.addColorStop(.25,rgba(mix('#fff3c8','#ffb066',lo),.32));gl.addColorStop(1,rgba('#ffcf90',0));g.fillStyle=gl;g.fillRect(0,0,W,hz);g.fillStyle=mix('#fffdf0','#ffe2a6',lo);g.globalAlpha=E.wx==='fog'?.45:1;g.beginPath();g.arc(sx,sy,r,0,7);g.fill();g.globalAlpha=1}
 // clouds
 const r=seeded(m*31+E.wind*97|0||5),nc={clear:2,wind:4,post:4,cloud:9,rain:10,fog:0}[E.wx];for(let i=0;i<nc;i++){const cx=W*r()*1.1,cy=hz*(.1+.45*r()),w=60+r()*110;g.fillStyle=rgba(mix(sk.bot,'#ffffff',E.wx==='rain'?.02:.55),E.wx==='cloud'||E.wx==='rain'?.5:.7);g.beginPath();for(let j=0;j<5;j++){const x=cx+(j-2)*w*.2,rr=w*(.19-.04*Math.abs(j-2)-(j+i&1?.018:0));g.moveTo(x+rr*1.5,cy);g.ellipse(x,cy,rr*1.5,rr*.6,0,0,7)}g.fill()}
 // ridges: Pleasanton Ridge to the west and south, Mt. Diablo to the north
 if(north){g.fillStyle=wash(mix(HILL[m],'#5f7fa0',.55),.5);g.beginPath();g.moveTo(-5,hz);g.quadraticCurveTo(W*.22,hz-24,W*.4,hz-52);g.quadraticCurveTo(W*.5,hz-88,W*.56,hz-86);g.quadraticCurveTo(W*.6,hz-78,W*.64,hz-74);g.quadraticCurveTo(W*.8,hz-34,W+5,hz-22);g.lineTo(W+5,hz);g.fill()}
 else ridge(g,W,hz,pond?46:74,west?41:south?67:93,wash(mix(HILL[m],'#5f7fa0',.42),.4));
 ridge(g,W,hz,34,north?12:29,wash(mix(HILL[m],'#7a8a70',.2),.24));
 const tr=wash(TREE[m],.1),bare=m===0||m===1||m===11;
 if(north){ // the Stanley side: gravel bank, road rail, freight
  g.fillStyle=wash('#b09a74',.12);g.beginPath();g.moveTo(0,hz+2);g.lineTo(0,hz-15);for(let x=0;x<=W;x+=30)g.lineTo(x,hz-15-3*Math.sin(x*.05));g.lineTo(W,hz+2);g.fill();
  g.fillStyle=wash('#8b7a5c',.1);g.fillRect(0,hz-4,W,6);g.strokeStyle=wash('#d8d6cc',.2);g.lineWidth=1.5;g.beginPath();g.moveTo(0,hz-20);g.lineTo(W,hz-20);g.stroke();g.lineWidth=1;g.beginPath();for(let x=4;x<W;x+=16){g.moveTo(x,hz-20);g.lineTo(x,hz-15)}g.stroke()}
 const r2=seeded(s.x*7+13);for(let i=0;i<(pond?26:north?9:17);i++){const x=W*r2(),h=(pond?26:15)+r2()*(pond?34:20),y=hz-(north?16:1);
  if(bare&&r2()<.7){g.strokeStyle=wash('#6d6350',.12);g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);for(let j=1;j<5;j++){g.moveTo(x,y-h*(.3+j*.13));g.lineTo(x+(j&1?1:-1)*h*.26,y-h*(.5+j*.12))}g.stroke()}
  else{g.fillStyle=r2()<.4?mix(tr,'#1f3018',.22):tr;g.beginPath();g.ellipse(x,y-h*.55,h*.36,h*.5,0,0,7);g.ellipse(x+h*.24,y-h*.4,h*.28,h*.36,0,0,7);g.ellipse(x-h*.24,y-h*.38,h*.26,h*.34,0,0,7);g.fill()}}
 if(!north){g.fillStyle=wash(mix('#9c8a62',HILL[m],.4),.08);g.beginPath();g.moveTo(0,hz+2);for(let x=0;x<=W+20;x+=22)g.lineTo(x,hz-5-3*Math.sin(x*.043+s.x));g.lineTo(W,hz+2);g.fill();
  if(south){g.fillStyle=wash('#6a5136',.05);g.fillRect(W*.62,hz-8,46,3);for(let i=0;i<4;i++)g.fillRect(W*.62+2+i*14,hz-6,2,9)}}
 // reeds
 g.strokeStyle=wash(m>8||m<2?'#b79a5a':'#6f9240',.05);g.lineWidth=1.6;g.beginPath();for(let i=0;i<(pond?70:26);i++){const c=(i%(pond?5:2))/(pond?5:2)*W+W*.08,x=c+(r2()-.5)*64;g.moveTo(x,hz+3);g.lineTo(x+(r2()-.5)*5,hz-7-r2()*11)}g.stroke();
 if(E.wx==='fog'){const f=g.createLinearGradient(0,hz-110,0,hz+4);f.addColorStop(0,rgba(fogc,.12));f.addColorStop(1,rgba(fogc,.88));g.fillStyle=f;g.fillRect(0,hz-110,W,114)}}

const V={W:390,H:780,pad:180,surf:300,cam:-14,sx:5.2,sy:6,bub:[],rip:[],rain:[],t:0,back:null,bk:'',shake:0};
const X=x=>(x-V.cam)*V.sx, Y=d=>V.surf+d*V.sy;
function layout(W,H,pad,G,share){V.W=W;V.H=H;V.pad=pad;V.surf=Math.round(H*share);V.sx=W/clamp(W/5.2,72,150);let m=0;for(const p of G.s.prof)m=Math.max(m,p[1]);V.maxD=Math.max(11,m*1.05);V.sy=(H-pad-V.surf-14)/V.maxD;V.bk=''}

function weed(g,x,y,h,t,c,i){g.strokeStyle=c;g.beginPath();g.moveTo(x,y+4);const sw=Math.sin(t*.9+x*.05+i)*h*.2;g.quadraticCurveTo(x+sw*.3,y-h*.5,x+sw,y-h);g.stroke()}
function drawWater(g,G,t){const E=G.E,s=G.s,L=light(E),cl=clarity(E,s),{W,H,surf}=V,k=clamp((cl-3)/9,0,1),dim=clamp(.52+L*.8,.52,1);
 const c0=mix('#0a1614',mix('#7d8b48','#4fb3a6',k),dim),c1=mix('#070f0f',mix('#4b5a2c','#17706f',k),dim),c2=mix('#050a0b',mix('#222c16','#0a3a42',k),dim);
 const q=g.createLinearGradient(0,surf,0,H-V.pad+20);q.addColorStop(0,c0);q.addColorStop(.38,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,surf,W,H-surf);
 // shafts
 if(L>.3&&!['cloud','rain','fog'].includes(E.wx)){g.save();for(let i=0;i<5;i++){const x=((i*97+30-V.cam*V.sx*.4)%(W+120)+W+120)%(W+120)-60,ln=Math.min(cl*V.sy*2.4,H-V.pad-surf),a=.05*L*(1+.5*Math.sin(t*.4+i*2));const f=g.createLinearGradient(0,surf,0,surf+ln);f.addColorStop(0,`rgba(235,255,220,${a*2.2})`);f.addColorStop(1,'rgba(235,255,220,0)');g.fillStyle=f;g.beginPath();g.moveTo(x,surf);g.lineTo(x+26,surf);g.lineTo(x+4,surf+ln);g.lineTo(x-46,surf+ln);g.fill()}g.restore()}
 // thermocline
 const son=G.S.gear.includes('sonar');if(E.tc<50&&!s.arroyo&&E.tc<V.maxD){const y=Y(E.tc);g.save();g.strokeStyle=`rgba(255,255,255,${son?.4:.1})`;g.setLineDash([2,7]);g.lineWidth=1.4;g.beginPath();for(let x=0;x<=W;x+=12)g.lineTo(x,y+Math.sin(x*.03+t*.7)*2);g.stroke();g.restore()}
 // bottom
 const bank=s.plat==='bank',fl=x=>{if(!bank||x>5)return Y(depthAt(s,Math.max(0,x)));const u=clamp((x-.5)/4.5,0,1);return lerp(surf-15,Y(depthAt(s,5)),u*u*(3-2*u))};const x0=V.cam,x1=V.cam+W/V.sx,bc=mix('#0c1210',mix('#7a6c48','#a8946a',k),dim*.92),bc2=mix('#0a100e','#4a3d29',dim*.85);
 const wh=weedH(E);
 g.lineWidth=2.2;g.lineCap='round';
 for(const c of s.cover){if(c[2]<x0-6||c[1]>x1+6)continue;
  if(c[0]==='weeds'){for(let x=c[1],i=0;x<c[2];x+=1.15,i++){const px=X(x);if(px<-10||px>W+10)continue;const h=Math.max(9,wh*V.sy*(.75+.5*Math.abs(Math.sin(i*2.7))));weed(g,px,fl(x),h,t,i%3?mix('#0d1a10','#5f8f3e',dim*.85):mix('#0d1a10','#86a848',dim*.85),i)}}}
 g.fillStyle=bc;g.beginPath();g.moveTo(0,H);for(let px=0;px<=W+8;px+=8)g.lineTo(px,fl(V.cam+px/V.sx)+Math.sin((V.cam+px/V.sx)*1.7)*1.2);g.lineTo(W+8,H);g.fill();
 const bg=g.createLinearGradient(0,surf+30,0,H);bg.addColorStop(0,rgba(bc2,0));bg.addColorStop(.8,rgba(bc2,.92));bg.addColorStop(1,bc2);g.fillStyle=bg;g.beginPath();g.moveTo(0,H);for(let px=0;px<=W+8;px+=8)g.lineTo(px,fl(V.cam+px/V.sx)+6);g.lineTo(W+8,H);g.fill();
 // gravel layers, the pit in cross-section
 for(let k2=0;k2<5;k2++){const o=16+k2*(20+k2*5);g.strokeStyle=rgba(k2%2?'#1a140c':mix(bc,'#f0dcae',.35),k2%2?.2:.16);g.lineWidth=k2%2?7:4;g.beginPath();for(let px=-8;px<=W+8;px+=10){const wx=V.cam+px/V.sx;g.lineTo(px,fl(wx)+o+Math.sin(wx*.21+k2*2)*4)}g.stroke()}
 for(let i=Math.floor(x0/3.1)-1;i<x1/3.1+1;i++)for(let j=0;j<5;j++){const n=Math.abs(Math.sin(i*41.3+j*17.7)*24634.6)%1,n2=Math.abs(Math.sin(i*9.7+j*71.1)*8123.4)%1,x=i*3.1+n*3;const px=X(x);g.fillStyle=rgba(n2>.5?'#e6d3a4':'#1b150d',.1+.14*n);g.beginPath();g.ellipse(px,fl(x)+26+j*34+n2*26,2.5+n*5,1.8+n*3.2,n2*2,0,7);g.fill()}
 // cobble
 for(let i=Math.floor(x0/2.3)-1;i<x1/2.3+1;i++){const n=Math.abs(Math.sin(i*12.9898)*43758.5)%1,n2=Math.abs(Math.sin(i*78.233)*9631.3)%1,x=i*2.3+n*2;if(x<(bank?2:-99))continue;const px=X(x),r=2+n*5;g.fillStyle=rgba(mix(bc,n2>.5?'#d8cba8':'#1e1c16',.3),.9);g.beginPath();g.ellipse(px,fl(x)+2+n2*16,r*1.3,r*.8,0,0,7);g.fill()}
 for(const c of s.cover){if(c[2]<x0-10||c[1]>x1+10)continue;const mid=(c[1]+c[2])/2;
  if(c[0]==='rock'){for(let x=c[1],i=0;x<c[2];x+=4,i++){const px=X(x),y=fl(x),r=7+5*Math.abs(Math.sin(i*3.1+c[1]));g.fillStyle=mix(bc,'#0a0f0e',.25);g.beginPath();g.ellipse(px,y,r*1.4,r,.1,0,7);g.fill();g.fillStyle=mix(bc,'#e6d9b6',.2);g.beginPath();g.ellipse(px-2,y-r*.35,r*.9,r*.45,.1,0,7);g.fill()}}
  if(c[0]==='brush'){const px=X(mid),y=fl(mid),w=(c[2]-c[1])*V.sx,h=Math.max(26,3.4*V.sy);g.strokeStyle=mix('#0c0d0a','#5d4a30',dim*.85);for(let i=0;i<9;i++){const a=(i-4)*.27;g.lineWidth=3.6-Math.abs(i-4)*.4;g.beginPath();g.moveTo(px+(i-4)*2,y+3);const ex=px+Math.sin(a)*w*.72,ey=y-h*(.65+.35*Math.abs(Math.cos(i*2.1)));g.quadraticCurveTo(px+Math.sin(a)*w*.3,y-h*.5,ex,ey);g.moveTo((px+ex)/2,(y+ey)/2);g.lineTo((px+ex)/2+(i&1?11:-11),(y+ey)/2-12);g.stroke()}}
  if(c[0]==='junk'){for(let x=c[1]+2,i=0;x<c[2];x+=5,i++){const px=X(x),y=fl(x);g.strokeStyle=mix('#0c0d0a','#6e5c40',dim*.8);g.lineWidth=i%2?5:3;g.beginPath();g.moveTo(px-13,y+2);g.lineTo(px+11,y-6-8*Math.abs(Math.sin(i*2)));g.stroke();g.strokeStyle='rgba(230,235,225,.28)';g.lineWidth=.8;g.beginPath();g.moveTo(px+9,y-9);g.quadraticCurveTo(px+16,y-2,px+22,y+2);g.stroke()}}}
}
function drawSurface(g,G,t){const E=G.E,{W,surf}=V,hz=V.hz,sk=skyAt(E),L=light(E),wn=windNow(E);
 const q=g.createLinearGradient(0,hz,0,surf);q.addColorStop(0,mix(sk.bot,'#6b8f94',.25));q.addColorStop(1,mix(mix(sk.top,'#2a6f74',.5),'#0b1a1c',clamp(.5-L,0,.5)));g.fillStyle=q;g.fillRect(0,hz,W,surf-hz);
 g.strokeStyle=rgba(mix(sk.bot,'#ffffff',.5),.5);const n=10+wn*1.6|0;for(let i=0;i<n;i++){const u=(i+.5)/n,y=hz+3+u*u*(surf-hz-4),x=((i*151+t*(6+wn*2.2)*(1+u)-V.cam*V.sx*u*.6)%(W+80)+W+80)%(W+80)-40,w=10+u*34+wn;g.lineWidth=.8+u*1.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.5,y-1-wn*.14*u,x+w,y);g.stroke()}
 // the cut edge
 const amp=.6+wn*.17;g.strokeStyle=rgba(mix(sk.bot,'#ffffff',.55),.9);g.lineWidth=2;g.beginPath();for(let x=0;x<=W;x+=6)g.lineTo(x,surf+Math.sin(x*.045+t*1.6)*amp+Math.sin(x*.11-t*2.3)*amp*.4);g.stroke()}
function rodTip(G){return V.tip||[X(0)+50,V.surf-90]}
function drawAngler(g,G,t,ui){const s=G.s,x=X(0)-10,L=light(G.E),d=clamp(.42-L,0,.34),c=h=>mix(h,'#121a22',d);let base=V.surf-10;
 if(s.bushes){const r=seeded(31),bc=TREE[G.E.month];for(let i=0;i<34;i++){const bx=-14+r()*(x+44),bh=r()*46;g.fillStyle=c(mix(bc,i%3?'#24361c':'#8a9a58',.15+r()*.3));g.beginPath();g.ellipse(bx,V.surf-16-bh,13+r()*9,9+r()*7,0,0,7);g.fill()}}
 // the docks are galvanized metal
 if(s.plat==='dock'){g.fillStyle=c('#7b8589');for(const px of[x-52,x+2])g.fillRect(px+1,V.surf-6,5,Math.min(V.sy*depthAt(s,0)+20,150));g.fillStyle=c('#939da1');g.fillRect(-5,V.surf-14,x+22,8);g.fillStyle=c('#cdd5d7');g.fillRect(-5,V.surf-16,x+24,4);g.strokeStyle=c('#7b8589');g.lineWidth=1;g.beginPath();for(let i=x+16;i>-10;i-=11){g.moveTo(i,V.surf-16);g.lineTo(i,V.surf-12)}g.stroke();g.fillStyle=c('#b9c2c5');g.fillRect(-5,V.surf-46,x-16,3);g.fillRect(-5,V.surf-31,x-16,2);for(let i=x-22;i>-10;i-=30)g.fillRect(i,V.surf-46,3,32);base=V.surf-16}
 else if(s.plat==='bank'){g.fillStyle=c(HILL[G.E.month]);g.beginPath();g.moveTo(-5,V.surf-12);for(let q=-4;q<x+4;q+=5){g.lineTo(q,V.surf-19-3*Math.abs(Math.sin(q*1.3)));g.lineTo(q+2.5,V.surf-14)}g.lineTo(x+4,V.surf-12);g.fill();base=V.surf-15}
 else if(s.plat==='kayak'){const b=Math.sin(t*1.5)*1.5;g.fillStyle=c('#d9542b');g.beginPath();g.moveTo(x-62,V.surf-15+b);g.quadraticCurveTo(x-10,V.surf-7+b,x+50,V.surf-17+b);g.quadraticCurveTo(x+22,V.surf+8+b,x-10,V.surf+8+b);g.quadraticCurveTo(x-48,V.surf+8+b,x-62,V.surf-15+b);g.fill();g.fillStyle=c('#a93c1c');g.beginPath();g.moveTo(x-54,V.surf-5+b);g.quadraticCurveTo(x-8,V.surf+2+b,x+38,V.surf-6+b);g.quadraticCurveTo(x+16,V.surf+8+b,x-10,V.surf+8+b);g.quadraticCurveTo(x-42,V.surf+8+b,x-54,V.surf-5+b);g.fill();base=V.surf+14+b}
 else{const b=Math.sin(t*1.5)*1.5;base=V.surf+20+b;V.tube=b}
 const sit=s.plat==='kayak'||s.plat==='tube',a=ui.cast||0,F=G.mode==='fight'?G.f:null,T=F?F.T:G.mode==='bite'&&G.bite.t>G.bite.nib?.5:G.mode==='bite'?.12+.12*Math.max(0,Math.sin(G.bite.t*15)):G.mode==='snag'?.45:ui.reel?.1:.03;
 const lean=F?-.12*T:0;g.save();g.translate(x,base);
 // legs, body, head
 if(!sit){g.fillStyle=c('#46525c');g.beginPath();g.moveTo(-9,0);g.lineTo(-7,-26);g.lineTo(6,-26);g.lineTo(8,0);g.lineTo(2,0);g.lineTo(0,-18);g.lineTo(-3,0);g.fill();g.fillStyle=c('#2b2a26');g.fillRect(-11,-3,9,4);g.fillRect(1,-3,10,4)}
 g.translate(0,-24);g.rotate(lean);g.fillStyle=c('#c8553a');g.beginPath();g.moveTo(-10,3);g.quadraticCurveTo(-12,-18,-7,-25);g.lineTo(6,-25);g.quadraticCurveTo(10,-16,8,3);g.fill();g.fillStyle=c('#9d3e29');g.beginPath();g.moveTo(-10,3);g.quadraticCurveTo(-12,-18,-7,-25);g.lineTo(-3,-25);g.quadraticCurveTo(-7,-14,-4,3);g.fill();
 g.fillStyle=c('#d9a27a');g.beginPath();g.arc(1,-32,7.4,0,7);g.fill();g.fillStyle=c('#e6d6a8');g.beginPath();g.ellipse(1,-35.5,12.5,3,.05,0,7);g.fill();g.beginPath();g.moveTo(-7,-36);g.quadraticCurveTo(-6,-46,1,-46);g.quadraticCurveTo(9,-46,9,-36);g.fill();g.fillStyle=c('#7a6a3c');g.fillRect(-6.5,-39,15,2.6);
 // arms + rod
 const ang=-1.02+a*-1.5+(F?(F.last?-.1:0)-.16*Math.min(1,T):0)+(ui.twk||0)*-.28+(F&&ui.lean?ui.lean*.16:0),hx=15,hy=-13,len=74*(RODS[G.S.rod].len),tx=hx+Math.cos(ang)*len,ty=hy+Math.sin(ang)*len,bd=clamp(T,0,1.15);
 g.strokeStyle=c('#c8553a');g.lineWidth=5.5;g.lineCap='round';g.beginPath();g.moveTo(-2,-20);g.lineTo(6,-10);g.lineTo(hx,hy);g.stroke();g.fillStyle=c('#d9a27a');g.beginPath();g.arc(hx,hy,3.4,0,7);g.fill();
 const ex=tx+bd*20+(G.mode==='bite'?2*Math.sin(t*40):0),ey=ty+bd*46;g.strokeStyle=c('#22282a');g.lineWidth=2.6;g.beginPath();g.moveTo(hx-Math.cos(ang)*12,hy-Math.sin(ang)*12);g.lineTo(hx+Math.cos(ang)*8,hy+Math.sin(ang)*8);g.stroke();g.strokeStyle=c('#3b4744');g.lineWidth=1.9;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(hx+Math.cos(ang)*len*.72,hy+Math.sin(ang)*len*.72-bd*6,ex,ey);g.stroke();
 g.fillStyle=c('#c9d02f');g.beginPath();g.arc(hx+3,hy+5,3.4,0,7);g.fill();g.restore();
 const cs=Math.cos(lean),sn=Math.sin(lean);V.tip=[x+ex*cs-ey*sn,base-24+ex*sn+ey*cs];
 if(s.plat==='tube'){g.fillStyle=c('#3d6b57');g.beginPath();g.ellipse(x+2,V.surf-3+V.tube,34,11,0,0,7);g.fill();g.fillStyle=c('#2b4d3e');g.beginPath();g.ellipse(x+2,V.surf+1+V.tube,34,8,0,0,3.14);g.fill();g.fillStyle=c('#d7e04a');g.fillRect(x-14,V.surf-9+V.tube,30,3)}
 if(s.plat==='kayak'){g.fillStyle=c('#e86a3c');g.beginPath();g.moveTo(x-20,V.surf-10+Math.sin(t*1.5)*1.5);g.lineTo(x+24,V.surf-12+Math.sin(t*1.5)*1.5);g.lineTo(x+18,V.surf-1);g.lineTo(x-16,V.surf);g.fill()}}
function fishAlpha(G,f){const E=G.E,L=light(E),v=clarity(E,G.s)*(1.35+.35*G.S.sk.sense);let a=Math.exp(-Math.pow(f.d/v,1.6))*(.3+.75*Math.min(1,L*1.7));
 if(f.chase&&G.lure)a=Math.max(a,.55+.4*Math.min(1,f.int));if(f.on)a=1;return clamp(a,0,1)}
function drawScene(g,G,t,ui){const{W,H,surf}=V;V.hz=surf-30;const E=G.E,hz=V.hz;
 const key=[W,H,G.sid,E.month,E.wx,Math.floor(E.t*30),ui.mini?1:0].join();
 if(V.bk!==key){V.bk=key;if(!V.back)V.back=document.createElement('canvas');const r=V.dpr||1;if(V.back.width!==Math.round(W*r)||V.back.height!==Math.round((hz+4)*r)){V.back.width=Math.round(W*r);V.back.height=Math.round((hz+4)*r)}const b=V.back.getContext('2d');b.setTransform(r,0,0,r,0,0);b.clearRect(0,0,W,hz+4);drawBack(b,W,hz,E,G.s)}
 g.drawImage(V.back,0,0,W,hz+4);
 // birds
 if(E.wx!=='rain'&&light(E)>.1){g.strokeStyle='rgba(30,34,38,.6)';g.lineWidth=1.5;for(let i=0;i<3;i++){const x=((t*(11+i*2)+i*70)%(W+160))-60,y=hz*.32+i*13+Math.sin(t*.7+i)*6,f=Math.sin(t*5+i)*3.5;g.beginPath();g.moveTo(x-7,y-f);g.quadraticCurveTo(x-2,y-2,x,y);g.quadraticCurveTo(x+2,y-2,x+7,y-f);g.stroke()}}
 if(G.s.view==='north'){const tt=(t+20)%95;if(tt<34){const x=W+20-tt*34,dk=clamp(.6-light(E)*1.5,0,.6);for(let i=0;i<9;i++){g.fillStyle=mix(i===0?'#d8a828':['#8a4b34','#5f6b70','#7d7462'][i%3],'#161c26',dk);const bx=x+i*46;if(bx>W+4||bx<-50)continue;g.fillRect(bx,hz-31,43,11);g.fillStyle='#22262a';g.fillRect(bx+4,hz-20,7,2.4);g.fillRect(bx+32,hz-20,7,2.4)}}}
 drawSurface(g,G,t);drawWater(g,G,t);
 const son=G.S.gear.includes('sonar');
 for(const f of G.fish){const px=X(f.x),py=Y(f.d);if(px<-80||px>W+80)continue;const a=fishAlpha(G,f),L=18+f.L*1.75;if(f.on&&G.mode==='fight')continue;
  if(a>.07){g.save();g.translate(px,py);if(f.on)g.rotate(-.2);drawFish(g,f.k,L,{ph:f.ph*2.2,dir:f.dir,alpha:a<.3?a+.08:a,sil:a<.42&&!f.chase?mix('#06100f','#1d3a36',light(E)):0});g.restore()}
  else if(son){g.strokeStyle='rgba(214,238,60,.5)';g.lineWidth=2.4;g.beginPath();g.arc(px,py+5,6+f.L*.14,3.6,5.82);g.stroke()}
  if(f.chase&&G.lure&&f.int>.12&&G.S.sk.sense>1){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(px-12,py-L*.3-6,24,3);g.fillStyle='#d6ee3c';g.fillRect(px-12,py-L*.3-6,24*Math.min(1,f.int),3)}}
 drawAngler(g,G,t,ui);drawLimbs2D(g,G);drawHung(g,G,t);drawRig(g,G,t,ui);
 // hooked fish
 if(G.mode==='fight'){const F=G.f,f=F.f,L=22+f.L*1.95,px=X(F.x),py=Y(F.d);g.save();g.translate(px,py);const j=F.ph==='jump';g.rotate(j?-.9+Math.sin(t*16)*.4:(F.ph==='run'?.12*F.dir:-.05)*(f.dir));drawFish(g,f.k,L,{ph:f.ph*2,dir:j?-1:f.dir,amp:.05});g.restore();if(j&&Math.random()<.5)V.rip.push({x:F.x,t:0,s:1})}
 for(const b of V.bub){b.t+=ui.dt;g.fillStyle=`rgba(235,250,240,${.5*(1-b.t/b.l)})`;g.beginPath();g.arc(X(b.x)+Math.sin(b.t*5+b.p)*3,Y(b.d)-b.t*26,b.r,0,7);g.fill()}V.bub=V.bub.filter(b=>b.t<b.l&&Y(b.d)-b.t*26>surf);
 for(const r of V.rip){r.t+=ui.dt;const u=r.t/1.1;g.strokeStyle=`rgba(255,255,255,${.75*(1-u)})`;g.lineWidth=1.6;g.beginPath();g.ellipse(X(r.x),surf-2,6+u*30*r.s,1.5+u*5*r.s,0,0,7);g.stroke();if(r.big&&r.t<.5){g.fillStyle=`rgba(240,250,250,${.8-r.t*1.6})`;for(let i=0;i<7;i++){const a=(i-3)*.32;g.beginPath();g.arc(X(r.x)+Math.sin(a)*r.t*95,surf-Math.cos(a)*r.t*110+r.t*r.t*190,2.4,0,7);g.fill()}}}V.rip=V.rip.filter(r=>r.t<1.1);
 if(E.wx==='rain'){g.strokeStyle='rgba(225,235,240,.38)';g.lineWidth=1;g.beginPath();for(let i=0;i<46;i++){const x=(i*83.7+t*60)%W,y=(i*57.3+t*520)%surf;g.moveTo(x,y);g.lineTo(x-2,y+11)}g.stroke()}
 // depth marks
 if(!ui.mini){g.font='600 13px "National Park",Overpass,sans-serif';g.textAlign='right';const st=V.maxD>40?20:V.maxD>24?10:5;for(let d=st;d<V.maxD-1;d+=st){const y=Y(d);if(y>H-V.pad-8)break;g.fillStyle='rgba(255,255,255,.75)';g.fillText(son?d+' ft  '+Math.round(tempAt(E,d,G.s))+'°':d+' ft',W-10,y+4);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(W-7,y,7,1)}}}
const LK=()=>Math.min(1.12,V.surf/285),arcXY=(T,u)=>{const p=arcPt(T,u);return[X(p[0]),V.surf-p[1]*LK()]},limbXY=l=>[X(l[0]),V.surf-l[1]*LK()];
/* lures other people left in the trees, and yours */
function drawHung(g,G,t){if(!G.s.limbs)return;const L=G.s.limbs,r=seeded(G.s.x+3),ks=Object.keys(LURES).filter(k=>!LURES[k].bait),it=[];if(G.s.grove)L.forEach((l,i)=>{it.push([i,ks[r()*ks.length|0],0,(r()-.5)*l[2]*1.3,l[2]*(.2+r()*.7)])});(G.hang||[]).forEach((h,i)=>it.push([h[0],h[1],h[2],(i%3-1)*13,12+(i%4)*7]));
 for(const h of it){const p=limbXY(L[h[0]]),l=LURES[h[1]],c=l.colors[h[2]]||l.colors[0],sw=Math.sin(t*1.3+h[3])*.18,x=p[0]+h[3],y=p[1]-6,ln=h[4]+8;g.save();g.translate(x,y);g.rotate(sw);g.strokeStyle='rgba(245,250,235,.6)';g.lineWidth=.9;g.beginPath();g.moveTo(0,0);g.lineTo(0,ln);g.stroke();g.translate(0,ln+4);g.rotate(1.35);drawLure(g,l.art,c.a,c.b,Math.min(20,11+l.size*2.2));g.restore()}}
function drawLimbs2D(g,G){if(!G.s.limbs)return;const k=LK(),c=mix(TREE[G.E.month],'#1c2a14',.25);for(const l of G.s.limbs){const p=limbXY(l),q=l[2]*k;g.strokeStyle='#4d3d28';g.lineWidth=4;g.beginPath();if(l[3]){g.moveTo(p[0]-4,V.surf+20);g.quadraticCurveTo(p[0]-8,p[1]+10,p[0]+6,p[1]-q)}else{g.moveTo(p[0]-60,-10);g.quadraticCurveTo(p[0]-20,p[1]-60,p[0],p[1])}g.stroke();if(!l[3]&&leafy(G.E)){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*.8;g.moveTo(p[0]+Math.cos(a)*q*.5+q*.55,p[1]+Math.sin(a)*q*.5);g.arc(p[0]+Math.cos(a)*q*.5,p[1]+Math.sin(a)*q*.5,q*.55,0,7)}g.fill()}}}
function drawRig(g,G,t,ui){const S=G.S,l=LURES[S.lure],c=l.colors[S.color]||l.colors[0],tip=rodTip(G),rig=rigOf(S);g.lineCap='round';const lc='rgba(245,250,235,.75)';
 const line=(x,y,sag)=>{g.strokeStyle=lc;g.lineWidth=1;g.beginPath();g.moveTo(tip[0],tip[1]);g.quadraticCurveTo((tip[0]+x)/2,(tip[1]+y)/2+sag,x,y);g.stroke()};
 const px=Math.max(16,Math.min(40,14+l.size*4.4));
 if(G.mode==='fly'){const u=Math.min(1,G.fly.t/G.fly.T),p=arcXY(G.fly.x,u),b=Math.min(1,u*6),x=lerp(tip[0],p[0],b),y=lerp(tip[1],p[1],b);line(x,y,10);g.save();g.translate(x,y);g.rotate(3.6+u*2);drawLure(g,l.art,c.a,c.b,px);g.restore();return}
 if(G.mode==='snag'&&G.sn.tree){const p=limbXY(G.s.limbs[G.sn.i]),x=p[0]+4,y=p[1]+10+(ui.twk||0)*5;line(x,y-8,8);g.save();g.translate(x,y);g.rotate(1.2+Math.sin(t*3)*.15+(ui.twk||0)*.8);drawLure(g,l.art,c.a,c.b,px);g.restore();return}
 if(G.mode==='aim'&&ui.aim){const h=limbHit(G,ui.aim),x=X(ui.aim),y=Y(depthAt(G.s,ui.aim)),hot=h?'#ff8a5c':'#d6ee3c';g.lineCap='round';g.setLineDash([3,7]);g.lineWidth=2.4;const N=26,cut=h?h.u:1;for(const[a,b,cl]of[[0,cut,h?'rgba(255,170,130,.95)':'rgba(255,255,255,.75)'],[cut,1,'rgba(255,255,255,.18)']]){if(b-a<.01)continue;g.strokeStyle=cl;g.beginPath();for(let i=0;i<=N;i++){const p=arcXY(ui.aim,lerp(a,b,i/N));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()}g.setLineDash([]);
  if(h){const p=arcXY(ui.aim,h.u);g.strokeStyle=hot;g.lineWidth=3.5;g.beginPath();g.moveTo(p[0]-7,p[1]-7);g.lineTo(p[0]+7,p[1]+7);g.moveTo(p[0]+7,p[1]-7);g.lineTo(p[0]-7,p[1]+7);g.stroke()}else{g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.setLineDash([3,7]);g.beginPath();g.moveTo(x,V.surf);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.fillStyle=hot;g.beginPath();g.ellipse(x,V.surf-1,13,4,0,0,7);g.fill()}
  const tx=h?(G.s.limbs[h.i][3]?'Stick in the way':'Branch in the way'):Math.round(ui.aim)+' ft out, '+Math.round(depthAt(G.s,ui.aim))+' ft deep';g.font='600 15px "National Park",Overpass,sans-serif';const w=g.measureText(tx).width+18,bx=clamp(x-w/2,8,V.W-w-8);g.fillStyle=h?'rgba(110,38,16,.92)':'rgba(8,34,32,.85)';g.beginPath();g.roundRect(bx,V.surf+10,w,27,8);g.fill();g.fillStyle='#fff';g.textAlign='left';g.fillText(tx,bx+9,V.surf+28.5);return}
 if(G.mode==='fight'){const F=G.f;line(X(F.x)-6,Y(F.d),F.T<.2?22:0);return}
 const u=G.lure;if(!u){if(G.mode==='idle'||G.mode==='aim'){const y=tip[1]+26;line(tip[0],y,0);g.save();g.translate(tip[0],y+6);g.rotate(1.3+Math.sin(t*2)*.12);drawLure(g,l.art,c.a,c.b,Math.min(26,px));g.restore()}return}
 const x=X(u.x),y=Y(u.d),wob=G.ema.rf>.1?Math.sin(t*22)*(l.vib||0)*.22:Math.sin(t*3)*.08,dn=G.mode==='bite'&&G.bite.t>=G.bite.nib;
 if(rig==='bobber'){const by=V.surf-3+(dn?26:G.mode==='bite'?3+3*Math.sin(G.bite.t*15):Math.sin(t*2)*1.2);line(x,by-6,14);g.strokeStyle=lc;g.beginPath();g.moveTo(x,by);g.lineTo(x,y);g.stroke();g.fillStyle='#f2f2ea';g.beginPath();g.arc(x,by,6,0,3.15);g.fill();g.fillStyle='#e0402c';g.beginPath();g.arc(x,by,6,3.14,6.3);g.fill();g.fillRect(x-1,by-12,2,8)}
 else if(rig==='bottom'){const sy=Y(Math.min(u.sd||0,depthAt(G.s,u.x)))-3,sxp=x-Math.min(20,8+S.leader*.3);line(sxp,sy,ui.reel?0:16);g.strokeStyle=lc;g.beginPath();g.moveTo(sxp,sy);g.quadraticCurveTo(sxp+8,sy,x,y);g.stroke();g.fillStyle='#8f989c';g.beginPath();g.ellipse(sxp,sy,5,3.6,.2,0,7);g.fill()}
 else line(x-px*.4,y,ui.reel?0:l.top?6:18);
 if(!G.bare){g.save();g.translate(x,y);g.rotate((rig==='cast'&&!ui.reel&&!l.top&&!u.onb&&l.sink>0?-.35:0)+wob+(ui.twk||0)*-.6);drawLure(g,l.art,c.a,c.b,px);if(u.foul){g.strokeStyle='#7fa648';g.lineWidth=3;g.beginPath();for(let i=0;i<4;i++){g.moveTo(-6+i*4,-5);g.quadraticCurveTo(4+i*4,4,14+i*3,8+i)}g.stroke()}g.restore()}}

/* everything drawn flat on top of the 3D lake: line, lure, ripples, labels */
function drawOver(g,G,t,ui){const{W,H,surf}=V,E=G.E,z=ui.zoom||1,fx=ui.fx===undefined?W/2:ui.fx,fy=ui.fy===undefined?surf:ui.fy;g.clearRect(0,0,W,H);g.save();if(z!==1){g.translate(fx,fy);g.scale(z,z);g.translate(-fx,-fy)}
 const son=G.S.gear.includes('sonar'),hz=surf-62*Math.min(1.1,surf/285);
 if(E.wx!=='rain'&&light(E)>.1){g.strokeStyle='rgba(24,28,32,.55)';g.lineWidth=1.3;for(let i=0;i<3;i++){const x=((t*(11+i*2)+i*70)%(W+160))-60,y=hz*.42+i*12+Math.sin(t*.7+i)*6,f=Math.sin(t*5+i)*3;g.beginPath();g.moveTo(x-6,y-f);g.quadraticCurveTo(x-2,y-2,x,y);g.quadraticCurveTo(x+2,y-2,x+6,y-f);g.stroke()}}
 if(E.tc<50&&!G.s.arroyo&&E.tc<V.maxD&&son){const y=Y(E.tc);g.save();g.strokeStyle='rgba(255,255,255,.42)';g.setLineDash([2,7]);g.lineWidth=1.3;g.beginPath();for(let x=0;x<=W;x+=12)if(depthAt(G.s,Math.max(0,V.cam+x/V.sx))>E.tc)g.lineTo(x,y+Math.sin(x*.03+t*.7)*2);else g.moveTo(x+12,y);g.stroke();g.restore()}
 for(const f of G.fish){if(f.on&&G.mode==='fight')continue;const px=X(f.x),py=Y(f.d);if(px<-40||px>W+40)continue;if(son&&fishAlpha(G,f)<.12){g.strokeStyle='rgba(214,238,60,.55)';g.lineWidth=2.2;g.beginPath();g.arc(px,py+5,6+f.L*.14,3.6,5.82);g.stroke()}
  if(f.chase&&G.lure&&f.int>.12&&G.S.sk.sense>1){const L=18+f.L*1.75;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(px-12,py-L*.3-6,24,3);g.fillStyle='#d6ee3c';g.fillRect(px-12,py-L*.3-6,24*Math.min(1,f.int),3)}}
 drawHung(g,G,t);drawRig(g,G,t,ui);if(G.mode==='fight'&&G.f.ph==='jump'&&Math.random()<.4)V.rip.push({x:G.f.x,t:0,s:1});
 for(const b of V.bub){b.t+=ui.dt;const a=.6*(1-b.t/b.l),x=X(b.x)+Math.sin(b.t*5+b.p)*3,y=Y(b.d)-b.t*30;g.strokeStyle=`rgba(230,250,244,${a})`;g.lineWidth=1;g.beginPath();g.arc(x,y,b.r*1.2,0,7);g.stroke();g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(x-b.r*.4,y-b.r*.4,b.r*.35,0,7);g.fill()}V.bub=V.bub.filter(b=>b.t<b.l&&Y(b.d)-b.t*30>surf);
 for(const r of V.rip){r.t+=ui.dt;const u=r.t/1.3;for(const k of[0,.25]){const q=u-k;if(q<0)continue;g.strokeStyle=`rgba(255,255,255,${.6*(1-u)})`;g.lineWidth=1.4;g.beginPath();g.ellipse(X(r.x),surf-3,5+q*38*r.s,1.2+q*5.5*r.s,0,0,7);g.stroke()}if(r.big&&r.t<.75){if(!r.dr)r.dr=Array.from({length:22},()=>[(Math.random()-.5)*130*r.s,60+Math.random()*170*r.s,1+Math.random()*2.2]);g.fillStyle=`rgba(240,250,252,${.95-r.t*1.2})`;for(const q of r.dr){const x=X(r.x)+q[0]*r.t,y=surf-2-q[1]*r.t+r.t*r.t*330;if(y>surf)continue;g.beginPath();g.ellipse(x,y,q[2]*.8,q[2]*1.3,0,0,7);g.fill()}}}V.rip=V.rip.filter(r=>r.t<1.3);
 g.restore();
 if(E.wx==='rain'){g.strokeStyle='rgba(225,235,240,.34)';g.lineWidth=1;g.beginPath();for(let i=0;i<70;i++){const x=(i*83.7+t*70)%W,y=(i*57.3+t*640)%surf;g.moveTo(x,y);g.lineTo(x-2.5,y+14)}g.stroke();g.strokeStyle='rgba(255,255,255,.3)';for(let i=0;i<9;i++){const k=(t*1.7+i*.37)%1;g.beginPath();g.ellipse((i*97+Math.floor(t*1.7+i*.37)*53)%W,hz+18+(i*7)%38,2+k*9,.6+k*2,0,0,7);g.stroke()}}
 if(!ui.mini&&z<1.03){g.font='600 13px "National Park",Overpass,sans-serif';g.textAlign='right';const st=V.maxD>40?20:V.maxD>24?10:5;for(let q=st;q<V.maxD-1;q+=st){const y=Y(q);if(y>H-V.pad-8)break;const tx=son?q+' ft  '+Math.round(tempAt(E,q,G.s))+'°':q+' ft';g.fillStyle='rgba(0,0,0,.5)';g.fillText(tx,W-9,y+5);g.fillStyle='rgba(255,255,255,.88)';g.fillText(tx,W-10,y+4);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(W-7,y,7,1)}}}
