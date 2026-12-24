/* ===== SIMULATION: conditions, fish, bite, fight ===== */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, bell=(d,w)=>Math.exp(-(d/w)*(d/w));
let R=Math.random;
const gauss=()=>Math.sqrt(-2*Math.log(R()||1e-9))*Math.cos(6.2832*R());
const pick=o=>{let t=0;for(const k in o)t+=o[k];let r=R()*t;for(const k in o)if((r-=o[k])<=0)return k;return Object.keys(o)[0]};
const rand=(a,b)=>a+(b-a)*R();

function newSave(){return{v:1,xp:0,lvl:1,cash:20,sp:0,sk:{cast:0,touch:0,hook:0,fight:0,sense:0},
 rods:['ul'],lines:['m4'],lures:['dough','crawler','spoon'],gear:[],rod:'ul',line:'m4',lure:'dough',color:0,rig:'bottom',leader:18,bob:6,speed:1,
 trips:0,month:new Date().getMonth(),tod:1,spot:'dock2',best:{},count:{},spots:{},log:[],q:{},done:[],legends:{},hits:{},mute:false,seen:{},savedAt:0}}
/* Rebuild a pasted save from known keys and plain numbers only, so nothing else in a shared code can get in. */
function cleanSave(o){if(!o||typeof o!=='object'||o.v!==1)return null;const n=newSave(),
 num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,a,b,d)=>Math.round(num(v,a,b,d)),
 own=(T,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(T,k),one=(T,k,d)=>own(T,k)?k:d,obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},arr=x=>Array.isArray(x)?x:[],
 list=(T,x,base)=>[...new Set([...base,...arr(x).filter(k=>own(T,k))])],each=(x,T,f)=>{const r={};for(const k in obj(x))if(own(T,k)){const v=f(x[k],k);if(v!==null)r[k]=v}return r};
 n.xp=num(o.xp,0,1e6,0);n.lvl=int(o.lvl,1,99,1);n.cash=int(o.cash,0,1e6,20);n.sp=int(o.sp,0,99,0);for(const k in n.sk)n.sk[k]=int(obj(o.sk)[k],0,5,0);
 n.rods=list(RODS,o.rods,n.rods);n.lines=list(LINES,o.lines,n.lines);n.lures=list(LURES,o.lures,n.lures);n.gear=list(GEAR,o.gear,[]);
 if(n.rods.includes(o.rod))n.rod=o.rod;if(n.lines.includes(o.line))n.line=o.line;if(n.lures.includes(o.lure))n.lure=o.lure;
 n.color=int(o.color,0,LURES[n.lure].colors.length-1,0);n.rig=LURES[n.lure].rigs.includes(o.rig)?o.rig:LURES[n.lure].rigs[0];n.leader=num(o.leader,2,72,18);n.bob=num(o.bob,1,40,6);n.speed=int(o.speed,0,2,1);
 n.trips=int(o.trips,0,1e6,0);n.month=int(o.month,0,11,n.month);n.tod=int(o.tod,0,4,1);n.spot=one(SPOTS,o.spot,'dock2');
 n.best=each(o.best,SP,b=>obj(b)===b?{w:num(b.w,0,100,0),len:num(b.len,0,80,0),lure:one(LURES,b.lure,'dough'),spot:one(SPOTS,b.spot,'dock2'),month:int(b.month,0,11,0)}:null);
 n.count=each(o.count,SP,v=>int(v,0,1e6,0));for(const k in n.count)if(!n.count[k]||!n.best[k])delete n.count[k];n.spots=each(o.spots,SPOTS,v=>int(v,0,1e6,0));
 n.legends=each(o.legends,LEGENDS,l=>obj(l)===l?{w:num(l.w,0,100,0),month:int(l.month,0,11,0)}:null);
 for(const k in SP)for(let m=0;m<12;m++){const v=int(obj(o.hits)[k+'|'+m],0,1e6,0);if(v)n.hits[k+'|'+m]=v}
 for(const q of QUESTS){if(arr(o.done).includes(q.id))n.done.push(q.id);const v=int(obj(o.q)[q.id],0,q.n,0);if(v)n.q[q.id]=v}
 for(const k in obj(o.seen))if(/^\w{1,24}$/.test(k)&&o.seen[k])n.seen[k]=1;n.mute=o.mute===true;
 n.log=arr(o.log).slice(0,80).filter(c=>c&&own(SP,c.sp)).map(c=>({sp:c.sp,w:num(c.w,0,100,0),len:num(c.len,0,80,0),lure:one(LURES,c.lure,'dough'),color:int(c.color,0,9,0),spot:one(SPOTS,c.spot,'dock2'),month:int(c.month,0,11,0),t:num(c.t,0,30,7),depth:num(c.depth,0,90,0),temp:num(c.temp,30,100,60),wx:one(WX,c.wx,'clear'),rel:!!c.rel,leg:one(LEGENDS,c.leg,undefined)}));
 return n}
const need=l=>80+60*l;

/* --- conditions --- */
function startHour(m,tod){return Math.max(OPEN[m]+.02,[SUNRISE[m]-.35,SUNRISE[m]+1.8,12.3,m>9||m<2?14:15.2,SUNSET[m]-1.7][tod])}
function mkEnv(month,tod){
 const wx=pick(WXP[month]),E={month,tod,t:startHour(month,tod),wx};
 E.press=wx==='post'?'high':wx==='rain'?'falling':wx==='cloud'?pick({falling:45,steady:55}):wx==='wind'?pick({falling:35,steady:65}):pick({steady:85,falling:15});
 E.wind=wx==='wind'?rand(9,17):wx==='fog'?rand(0,2):wx==='post'?rand(5,12):rand(1,7);
 E.surf=SURF[month]+gauss()*1.4;E.deep=DEEP[month];E.tc=THERMO[month];
 E.clear=CLEAR[month]*(wx==='rain'?.6:wx==='wind'?.85:1)*rand(.85,1.15);
 E.plant=null;E.days=0;E.lbs=0;
 const cold=month>=10||month<=3;
 if(cold||(month===9&&R()<.6)){E.plant='trout';E.days=Math.floor(Math.pow(R(),1.15)*9);E.lbs=[750,800,1000,1000][Math.floor(R()*4)]}
 else if(month>=5&&month<=8){E.plant='cat';E.days=Math.floor(R()*13);E.lbs=500}
 E.gold=(month===10||month===11)&&E.plant==='trout'&&E.days<=6&&R()<.4;
 E.hot=Math.floor(R()*4);E.rare=R();
 return E}
function light(E){const sr=SUNRISE[E.month],ss=SUNSET[E.month],u=(E.t-sr)/(ss-sr);
 const alt=[.62,.72,.84,.94,1,1,1,.96,.88,.76,.64,.58][E.month];
 let L=u<0?.12+u*1.2:u>1?.12-(u-1)*1.2:.12+alt*Math.sin(Math.PI*u)*.95;
 return clamp(L*({cloud:.55,fog:.42,rain:.42}[E.wx]||1),.02,1)}
function windNow(E){const u=clamp((E.t-8)/8,0,1);return E.wind*(.35+.65*Math.sin(u*1.57))}
function surfNow(E,s){return E.surf+(light(E)-.45)*(E.month>3&&E.month<9?4:2)+(s&&s.arroyo?2:0)}
function tempAt(E,d,s){const a=surfNow(E,s);if(E.tc>=90||s&&s.arroyo)return a-Math.min(3,d*.05);return E.deep+(a-E.deep)/(1+Math.exp((d-E.tc)/2.4))}
function clarity(E,s){return Math.max(1.5,E.clear*(s.arroyo?.48:1))}
function depthAt(s,x){const p=s.prof;if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i],t=(x-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],t*t*(3-2*t))}return p[p.length-1][1]}
function coverAt(s,x){for(const c of s.cover)if(x>=c[1]&&x<=c[2])return c[0];return null}
const weedH=E=>[.8,.8,1,1.3,1.8,2.2,2.5,2.6,2.3,1.9,1.3,1][E.month];
const isBig=(k,w)=>w>=SP[k].big[0];
const inches=(k,w)=>Math.cbrt(w*SP[k].K);

/* --- fish --- */
function place(G,k,f){const s=G.s,E=G.E,sp=SP[k],L=light(E),K=clarity(E,s)*1.25+1;let tot=0,c=[];
 for(let i=0;i<46;i++){const x=rand(3,150),fl=depthAt(s,x);if(fl<1.2)continue;
  let d=k==='cat'||k==='carp'?fl-rand(.2,.8):k==='trout'||k==='lightning'?(R()<.62?fl-rand(.6,4.5):rand(1.5,fl)):k==='lmb'||k==='smb'?(R()<.75?fl-rand(.5,3.5):rand(1,fl)):rand(1,Math.min(fl-.3,20));
  d=clamp(d,.8,fl-.2);
  const T=tempAt(E,d,s),at=L*Math.exp(-d/K),cv=coverAt(s,x);
  let w=.02+bell(T-sp.t,sp.tw);if(T>sp.hot)w*=.02;
  w*=at>sp.light?.12+bell(at-sp.light,.24):.55+.45*bell(at-sp.light,.3);
  if(E.tc<90&&!s.arroyo&&d>E.tc+9&&E.month>5&&E.month<10)w*=.12; // stale water under the thermocline
  if((k==='lmb'||k==='gill')&&s.grove)w*=.7+1.9*bell(x-8,9)*(L<.6?1:.6)+(s.limbs.some(l=>!l[3]&&l[1]<90&&Math.abs(x-l[0]-6)<8)?1.1:0);
  if(k==='lmb'||k==='smb'){if(cv)w*=k==='smb'?(cv==='rock'?3:1):2.4;
   const spawn=E.surf>57&&E.surf<69&&E.month<5;if(spawn)w*=bell(d-5,5)+.12;
   if(E.surf<56)w*=bell(d-18,11)+.12}
  if(k==='gill')w*=(bell(d-6,6)+.03)*(cv==='weeds'||x<24?2:1);
  if(k==='crappie')w*=(bell(d-11,6)+.05)*(cv==='brush'||x<16?2.6:1);
  if(k==='carp')w*=bell(d-6,6)+.05;
  if(k==='cat')w*=1+(1-L)*bell(d-9,8)*2;
  if((k==='trout'||k==='lightning')&&E.plant==='trout'&&E.days<4)w*=1+bell(d-6,7)*(4-E.days)*.5*(s.fresh>1?1:.3);
  if((k==='trout'||k==='lightning')&&!(E.days<4&&s.fresh>1.4))w*=.35+.65*clamp(d/12,0,1);
  w*=.35+bell(x-72,55);
  c.push([x,d,w]);tot+=w}
 let r=R()*tot;for(const q of c)if((r-=q[2])<=0){f.hx=q[0];f.hd=q[1];return}
 f.hx=70;f.hd=depthAt(s,70)-2}
function mkFish(G,k,leg){const sp=SP[k],lv=G.S.lvl;let w;
 if(leg)w=LEGENDS[leg].w*rand(.97,1.03);
 else if(R()<(.018+lv*.003)*(k==='lmb'&&G.s.trophy||1))w=rand(sp.big[0],sp.big[1])*rand(.85,1.05);
 else w=sp.med*Math.exp(gauss()*sp.sd);
 w=leg?w:clamp(w,sp.med*.3,sp.max);
 const f={k,w,L:inches(k,w),leg,int:0,noise:rand(.78,1.18),ph:R()*9,dir:R()<.5?-1:1,re:rand(20,60),wt:0,cool:0,seen:0};
 place(G,k,f);f.x=f.hx+rand(-6,6);f.x=clamp(f.x,2,152);f.d=clamp(f.hd,.7,depthAt(G.s,f.x)-.2);f.tx=f.hx;f.td=f.hd;return f}
function popTable(G){const E=G.E,o={};for(const k in G.s.pop){let m=(SEASON[k]||SEASON.trout)[E.month];
  if(k==='trout'&&E.plant==='trout')m*=1+(G.s.fresh-.5)*Math.exp(-E.days/2.2);
  if(k==='cat'&&E.plant==='cat')m*=1+1.1*Math.exp(-E.days/4);
  o[k]=G.s.pop[k]*m}
 if(o.trout)o.lightning=o.trout*(E.gold?.14:E.month>9||E.month<4?.025:.004);return o}
function mkTrip(S,E,sid){const s=SPOTS[sid],G={S,E,sid,s,fish:[],mode:'idle',ev:[],t:0,lure:null,ema:{sp:0,rf:0,tw:0},soak:0,casts:0,told:0,kept:{},landed:0,xp:0,cash:0,bx:0};
 const o=popTable(G);let tot=0;for(const k in o)tot+=o[k];const n=Math.round(clamp(7+tot*2.6,8,15));
 for(let i=0;i<n;i++)G.fish.push(mkFish(G,pick(o)));
 for(const id in LEGENDS){const l=LEGENDS[id];if(!S.legends[id]&&S.lvl>=3&&l.ok(E,sid))G.fish.push(mkFish(G,l.sp,id))}
 G.pop=o;return G}

/* --- tackle --- */
function rigOf(S){const l=LURES[S.lure];return l.rigs.includes(S.rig)?S.rig:l.rigs[0]}
function castInfo(S,s){const l=LURES[S.lure],r=RODS[S.rod],ln=LINES[S.line],w=l.wt+(rigOf(S)==='bobber'?.1:0);
 let f=clamp(.62+.16*Math.log2(w/.06),.34,1.14),why='';
 if(w<r.wt[0]){f*=Math.pow(w/r.wt[0],.55);why='Too light for this rod. It won’t load.'}
 if(w>r.wt[1]){f*=.55;why='Too heavy for this rod. Lob it.'}
 if(ln.lb>r.line[1]){f*=.8;why=why||'Line is heavy for this rod.'}
 return{max:clamp(97*r.len*ln.cast*f*(1+.06*S.sk.cast)*(s&&s.castCap||1),14,150),why}}

/* --- would this fish eat this, fished this way? --- */
function judge(G,f){const S=G.S,E=G.E,s=G.s,l=LURES[S.lure],c=l.colors[S.color]||l.colors[0],sp=SP[f.k],u=G.lure,L=light(E),cl=clarity(E,s),q={};
 q.taste=l.aff[f.k]||.02;
 let col=1;
 if(c.k==='hot')col=(LURES.dough.colors.length&&S.color%4)===(l===LURES.dough?E.hot:E.hot%2)?1.18:.86;
 else if(c.k==='gold')col=(L>.5&&(E.wx==='clear'||E.wx==='wind'||E.wx==='post'))||cl<5?1.14:.86;
 else if(c.k==='silver')col=L<.5||(cl>9&&L<.8)?1.14:.88;
 else if(c.k==='bright')col=cl<5.5?1.16:cl>9?.8:.96;
 else if(c.k==='dark')col=L<.35||cl<4?1.16:.86;
 else if(c.k==='trout')col=E.plant==='trout'&&E.days<6?1.2:.98;
 else col=l.bait?1:cl>5?1.08:.92;
 q.color=col;
 const ratio=l.size/f.L;q.size=ratio>.62?.04:ratio>.46?.42:ratio<.05&&isBig(f.k,f.w)?.78:1;
 if(l.big&&isBig(f.k,f.w))q.size*=1.18;
 q.line=1-LINES[S.line].vis*sp.shy*clamp((cl-1.5)/8,.12,1)*(.45+.55*L)*(E.wx==='wind'?.7:1);
 const T=tempAt(E,f.d,s),cold=(f.k==='lmb'||f.k==='smb')&&T<56;
 const slop=1+.13*S.sk.touch*RODS[S.rod].feel;
 let act=1;const m=G.ema;
 if(l.bait||rigOf(S)==='bobber'){act=l.bait?1-.75*clamp(m.rf*1.6,0,1):.72+.3*bell(m.tw-.45,.5)-.4*clamp(m.rf*1.4,0,1)}
 else{const i=l.do,sp0=i.sp[0]*(cold?.68:1);
  act=bell(m.sp-sp0,i.sp[1]*1.25*slop)*bell(m.rf-i.rf[0],i.rf[1]*1.3*slop)*bell(m.tw-i.tw[0],i.tw[1]*1.35*slop);
  if(m.rf<.12&&i.rf[0]<.35)act=Math.max(act,bell(m.rf-i.rf[0],i.rf[1]*1.3*slop)*bell(m.tw-i.tw[0],i.tw[1]*1.35*slop)); // speed doesn’t matter while it sits
  if(i.zone==='bottom'||l.zone==='bottom'){if(u.d<depthAt(s,u.x)-3.5)act*=.45}}
 if(!u.wk&&!l.bait&&rigOf(S)==='cast')act=u.onb||l.top?Math.max(act,.4):l.fall||.42; // still on the first drop
 q.action=clamp(act,.04,1);
 q.weeds=u.foul?.08:1;
 let mood=.55+.45*bell(T-sp.t,sp.tw*1.15);
 mood*={falling:1.12,steady:1,high:.8}[E.press];
 if(f.k==='cat')mood*=.64+.62*(1-L);else if(f.k==='gill'||f.k==='carp')mood*=.95+.1*L;
 else if(cold)mood*=.86+.28*L;else mood*=.88+.24*(1-L);
 if(l.windy)mood*=.88+clamp(windNow(E)/14,0,.3);
 if(l.low)mood*=L<.42?1.1:.55;if(l.top&&windNow(E)>11)mood*=.7;
 if(l.temps)mood*=T<l.temps[0]-3||T>l.temps[1]+3?.62:1;
 if(l.big&&S.lure==='swimb')mood*=E.plant==='trout'&&E.days<=3?1.2:.72;
 if(E.plant==='trout'&&E.days<=2&&(f.k==='trout'||f.k==='lightning')&&!l.bait)mood*=1.1;
 q.mood=mood;
 q.wary=1-clamp(.09*Math.log(Math.max(1,f.w/sp.med)),0,.3)*(1-.12*S.sk.touch)-(s.wary||0)*.5;
 if(f.leg)q.taste=LEGENDS[f.leg].lures.includes(S.lure)?1.18:.04;
 let M=f.noise;for(const k in q)M*=q[k];
 return{M,q}}
const WHY={taste:['Not what it wants','Wrong food for it'],color:['Turned off by the color','Wrong color for this light'],size:['Too big a bite for that fish','Too much lure'],
 line:['Saw the line','Line-shy in this clear water'],action:['Followed, then lost interest','Didn’t like how it moved'],weeds:['Bait is buried in the weeds','Can’t find it in the salad'],
 mood:['Lethargic. Not feeding right now','No appetite in these conditions'],wary:['A big one. It looked it over and left','Too smart for that']};

/* --- trees. Heights and sizes are for a phone screen; 5.2 units = 1 foot sideways --- */
const leafy=E=>E.month>2&&E.month<11;
function arcPt(T,u){return[10+(T-10)*u,128*(1-u)+Math.sin(Math.PI*u)*(34+.42*T)]}
function limbHit(G,T){const L=G.s.limbs;if(!L)return null;for(let u=.05;u<=1;u+=.015){const p=arcPt(T,u);for(let i=0;i<L.length;i++){const l=L[i],k=l[2]*(leafy(G.E)||l[3]?1:.72),a=(p[0]-l[0])*5.2/k,b=(p[1]-l[1])/k;if(a*a+b*b<1)return{u,i}}}return null}
/* --- cast and retrieve --- */
function doCast(G,power){const S=G.S,ci=castInfo(S,G.s),sd=.06/(1+.5*S.sk.cast);
 const x=clamp(ci.max*clamp(power+gauss()*sd*.5,.12,1.02),8,150);
 G.mode='fly';G.dropped=false;G.fly={t:0,T:.55+x/170,x,hit:limbHit(G,x)};G.casts++;G.told=0;for(const f of G.fish){f.int=0;f.noise=rand(.78,1.18);f.cool=0}}
function splash(G){const S=G.S,l=LURES[S.lure],x=G.fly.x;
 G.lure={x,d:0,foul:false,onb:false};G.soak=0;G.ema={sp:.0,rf:0,tw:0};G.mode='work';G.fly=null;G.setT=0;
 G.ev.push({k:'splash',x,wt:l.wt});
 if(!S.log.length&&(l.aff.trout||0)>.5&&!G.s.arroyo){let f=G.fish.find(f=>f.k==='trout');if(!f){f=mkFish(G,'trout');G.fish.push(f)}f.w=rand(1.7,2.6);f.L=inches('trout',f.w);f.x=clamp(x+rand(7,12),4,150);f.d=clamp(depthAt(G.s,x)-2.5,1,60);f.hx=x+4;f.hd=f.d;f.noise=1.5;f.cool=-1;f.re=60;f.tx=x+2;f.td=f.d;f.wt=8}
 if(l.wt>.4)for(const f of G.fish)if(Math.abs(f.x-x)<7&&f.d<6&&SP[f.k].shy>.3){f.cool=4;f.tx=clamp(f.x+(f.x>x?22:-22),3,150)}}
function lureStep(G,dt,inp){const S=G.S,s=G.s,l=LURES[S.lure],u=G.lure,rig=rigOf(S),fl=depthAt(s,u.x),v=inp.reel?[1.7,3.3,5.6][S.speed]*1.7:0,m=G.ema;
 if(inp.reel||inp.twitch)u.wk=(u.wk||0)+dt;else if(u.wk)u.wk+=dt;
 const k=1-Math.exp(-dt/clamp((u.wk||0)+.25,.25,1.5));
 if(u.wk)m.rf+=((inp.reel?1:0)-m.rf)*k;if(inp.reel)m.sp+=([.2,.52,.88][S.speed]-m.sp)*(1-Math.exp(-dt/.5));
 m.tw*=Math.exp(-dt/1.9);if(inp.twitch)m.tw+=.52;
 u.x-=v*dt;if(inp.twitch&&!l.bait)u.x-=.7;
 if(inp.twitch&&l.bait&&!G.bare){if(G.soak>4&&G.t-(G.nt||-9)>5){G.nt=G.t;u.x-=1.1;for(const f of G.fish)if(Math.abs(f.x-u.x)<32&&(l.aff[f.k]||0)>.3&&f.cool<0){f.tx=clamp(u.x+rand(-3,3),3,151);f.td=lerp(f.hd,u.d,.7);f.wt=5;if(Math.abs(f.x-u.x)<9)f.int+=.16}G.ev.push({k:'nudge',ok:1})}else{G.soak*=.5;for(const f of G.fish)f.int=Math.max(0,f.int-.35);G.ev.push({k:'nudge',ok:0})}}
 if(rig==='bobber'){u.d+=(Math.min(S.bob,fl-.2)-u.d)*Math.min(1,dt*2.2)}
 else if(rig==='bottom'){const lift=l.float?S.leader/12:.05;u.onb=u.sd===undefined?false:u.sd>=fl-.15;u.sd=Math.min(fl,(u.sd||0)+dt*8);if(inp.reel)u.sd=Math.min(u.sd,fl);u.d=Math.max(.2,u.sd-(u.sd>=fl-.15?Math.min(lift,fl-.3):0))}
 else if(l.top)u.d=.05;
 else{const far=clamp(u.x/40,.35,1);
  if(l.sink<0){const aim=Math.min(l.dive,fl-.4);if(inp.reel)u.d+=(aim*far-u.d)*Math.min(1,dt*.75);else u.d+=l.sink*dt*.8}
  else{u.d+=l.sink*1.7*dt*(inp.reel?1-[.5,.85,1.12][S.speed]*(l.lift||.8):1);if(inp.twitch)u.d-=l.zone==='bottom'?.9:.5}
  if(u.x<14&&inp.reel)u.d*=1-dt*1.1}
 u.d=clamp(u.d,l.top?.05:.15,Math.max(.3,fl-.12));u.onb=rig!=='bobber'&&(rig==='bottom'?u.onb:u.d>=fl-.35);
 // weeds and snags
 const cv=coverAt(s,u.x),wh=weedH(G.E);
 if(cv==='weeds'&&rig!=='bobber'){const lo=u.d>fl-wh;
  if(rig==='bottom')u.foul=!!(u.onb&&lo);else if(lo&&!l.weedless&&!u.foul&&(inp.reel||inp.twitch)&&R()<dt*l.snag*.55){u.foul=true;G.ev.push({k:'weeds'})}}
 else if(rig==='bottom')u.foul=false;
 if(u.foul&&rig==='cast'&&inp.twitch){u.shake=(u.shake||0)+1;if(u.shake>=3){u.foul=false;u.shake=0;G.ev.push({k:'clean'})}}
 if((cv==='brush'||cv==='junk'||cv==='rock')&&rig!=='bobber'&&u.d>fl-(cv==='brush'?3.2:1)&&inp.reel){const h=l.snag*(cv==='rock'?.3:.55);if(R()<dt*h*.55){G.mode='snag';G.sn={n:4+Math.floor(R()*4),t:0};G.ev.push({k:'snag'});return}}
 if(!inp.reel&&!inp.twitch)G.soak+=dt;else if(inp.reel)G.soak=Math.max(0,G.soak-dt*4);
 if(u.x<=4){G.mode='idle';G.lure=null;G.ev.push({k:'in'})}}
function fishStep(G,dt){const S=G.S,E=G.E,s=G.s,u=G.mode==='work'?G.lure:null,l=LURES[S.lure],L=light(E),cl=clarity(E,s);
 for(const f of G.fish){if(f.on)continue;f.ph+=dt*(2+f.v*1.2||2);f.cool-=dt;f.re-=dt;f.wt-=dt;
  if(f.re<0){f.re=rand(35,70);place(G,f.k,f)}
  let tx=f.tx,td=f.td,sp=2,fx=0;
  if(f.wt<0){f.wt=rand(3,8);f.tx=clamp(f.hx+rand(-24,24),3,151);f.td=f.hd+rand(-1.5,1.5);
   if(u&&R()<.5&&f.cool<0){f.tx=clamp(u.x+rand(-8,8),3,151);if(R()<.5)f.td=lerp(f.hd,u.d,.5)}}
  if(u&&f.cool<0){const dx=u.x-f.x,dd=(u.d-f.d),r=Math.hypot(dx,dd*1.12),moving=G.ema.rf>.1||G.ema.tw>.2;
   let rg=clamp(cl*1.1,5.5,12.5)*(.62+.38*Math.min(1,L*2))*(SP[f.k].light<.1?.5:1);
   if(!l.bait)rg+=(l.vib||0)*(moving?7:1);
   const sr=(l.scent||0)*13*(1-Math.exp(-G.soak/11))*(f.k==='cat'?1.7:1);rg=Math.max(rg,sr+2);
   if(dd>2.5&&(f.k==='trout'||f.k==='lightning'||f.k==='lmb'))rg*=.72; // they look up, not down
   if(r<rg){const j=judge(G,f);f.M=j.M;
    if(j.M>.34){tx=u.x+(f.x>u.x?1.1:-1.1);td=u.d;sp=2.2+j.M*3.6+(moving?2:0);fx=1;
     if(r<(l.bait?5.5:7)){const long=l.bait&&f.k==='cat'?1/(1+f.w*.03):1;f.int+=dt*(j.M-.27)*(l.bait||rigOf(S)==='bobber'?.5*long:1.45)*(f.leg&&G.soak<14&&l.bait?.12:1);
      if(f.int>=1){bite(G,f);return}}}
    else if(r<6&&(l.bait||rigOf(S)==='bobber'||(u.wk||0)>2.4)){f.int+=dt*.6;if(f.int>.9){f.int=0;f.cool=rand(9,16);f.tx=clamp(f.x+(dx>0?-26:26),3,151);f.wt=4;
      let lo='',v=9;for(const k in j.q)if(j.q[k]<v&&k!=='wary'){v=j.q[k];lo=k}if(j.q.weeds<.5)lo='weeds';if(isBig(f.k,f.w)&&v>.72)lo='wary';
      if(G.told<2&&(l.aff[f.k]||0)>(R()<.12?0:.45)){G.told++;G.ev.push({k:'refuse',f,why:lo,q:j.q})}}}
    else f.int=Math.max(0,f.int-dt*.3)}
   else f.int=Math.max(0,f.int-dt*.25)}
  f.chase=fx;
  const fl=depthAt(s,f.x),ax=tx-f.x,ad=td-f.d,m=Math.hypot(ax,ad)||1,v=Math.min(sp,m*1.6);f.v=v;
  f.x+=ax/m*v*dt*(Math.abs(ax)<.3?0:1);f.d=clamp(f.d+ad/m*v*dt,.5,Math.max(.6,fl-.2));if(Math.abs(ax)>.5)f.dir=ax>0?1:-1}}
function bite(G,f){const S=G.S,l=LURES[S.lure],h=S.sk.hook,nib=l.bait||rigOf(S)==='bobber';f.on=true;f.x=G.lure.x;f.d=G.lure.d;
 const nt=!nib?(l.top?.42:0):f.k==='cat'?rand(1.4,3):f.k==='gill'?rand(.3,1):rand(.6,1.9);
 G.bite={f,t:0,nib:nt,win:(nib?1.55:l.top?1.15:.95)+(nib?.2:.13)*h,soft:!nib,n:0};G.mode='bite';G.ev.push({k:nib?'nibble':'hit',f,top:l.top})}
function missed(G,txt,gone){const f=G.bite.f;f.on=false;f.int=0;f.cool=rand(10,18);f.tx=clamp(f.x+24,3,151);f.wt=5;G.bite=null;G.mode='work';G.ev.push({k:'miss',txt});if(gone){G.bare=true}}
function setHook(G){const b=G.bite,S=G.S,l=LURES[S.lure];if(!b)return;
 if(b.t<b.nib){if(b.soft)return missed(G,'Swung before it had the frog. Wait until you feel it.'.replace('frog',l.top&&S.lure==='frog'?'frog':'lure'));
  if(R()<.3+.05*S.sk.hook)return hooked(G,.45);return missed(G,'Too soon. It only had the edge of the bait.',R()<.6)}
 hooked(G,b.soft?1-.45*(b.t-b.nib)/b.win:.95-.35*Math.abs((b.t-b.nib)/b.win-.35))}
function hooked(G,q){const f=G.bite.f,S=G.S,sp=SP[f.k],T=tempAt(G.E,f.d,G.s),vig=.75+.35*bell(T-sp.t,sp.tw*1.2);
 G.bite=null;G.mode='fight';G.ev.push({k:'hook',f,q});
 G.f={f,q,st:1,x:f.x,d:f.d,T:.4,pow:.95*Math.pow(f.w,.62)*sp.pull*vig,sf:.42*Math.pow(f.w,.56)+.4,ph:'run',pt:rand(1,1.8),dir:R()<.5?-1:1,slack:0,over:0,wrap:0,last:false,t:0,out:f.x}}

const FIGHT={trout:{run:[.7,1.6],rest:[.8,1.7],turn:.85},lightning:{run:[.7,1.7],rest:[.8,1.6],turn:.85},lmb:{run:[.9,1.9],rest:[1.1,2.1],turn:.7,cover:.6},smb:{run:[1,2.1],rest:[.7,1.4],turn:.8},cat:{run:[1.5,2.7],rest:[.9,1.8],turn:.4,cover:.3,sulk:.22},carp:{run:[1.7,3.1],rest:[1,2],turn:.35,sulk:.18},gill:{run:[.5,1.1],rest:[.6,1.2],turn:.95},crappie:{run:[.6,1.1],rest:[1.1,2],turn:.7}};
function mkBoard(E){const m=E.month,o={trout:SEASON.trout[m]*1.2,cat:SEASON.cat[m]*.9,lmb:.55},sp=pick(o),w=SP[sp].med*rand(1.3,2.2);return{p:sp==='cat'?'lupe':sp==='lmb'?'minh':R()<.5?'walt':'dee',sp,w:Math.round(w*16)/16,cash:Math.round(8+rand(0,8)+(sp==='lmb'?4:0))}}

/* --- the fight: lean against the run, reel when it rests, let go when it jumps --- */
function fightStep(G,dt,inp){const F=G.f,f=F.f,S=G.S,sp=SP[f.k],ln=LINES[S.line],rod=RODS[S.rod];F.t+=dt;F.pt-=dt;
 const barb=G.s.arroyo,z=FIGHT[f.k];
 if(F.ph==='sulk'){const ln2=inp.lean||0;if(ln2&&ln2!==F.pl){F.pl=ln2;F.pump++;G.ev.push({k:'pump',n:F.pump})}if(F.pump>=4){F.st=Math.max(0,F.st-.13);F.pt=-1;G.ev.push({k:'moved'})}}
 if(F.pt<0){const r=R();
  if(z.sulk&&F.ph!=='sulk'&&(F.sk||0)<(f.leg?4:2)&&f.w>sp.med*1.2&&F.st>.2&&F.x>14&&R()<z.sulk){F.ph='sulk';F.sk=(F.sk||0)+1;F.pump=0;F.pl=0;F.pt=11;G.ev.push({k:'sulk',f})}
  else if(F.ph!=='rest'&&F.ph!=='sulk'&&r<.64){F.ph='rest';F.pt=rand(...z.rest)*(1.3-F.st*.4)}
  else if(sp.jump&&F.d<7&&r>1-sp.jump*.5*(F.st>.15?1:0)){F.ph='jump';F.pt=.85;G.ev.push({k:'jump',f})}
  else{F.ph='run';F.pt=rand(...z.run)*(.55+F.st*.55);const nd=R()<z.turn?-F.dir:F.dir;F.dir=nd||1;F.wrap=0;
   F.toC=!!z.cover&&!!coverNear(G.s,F.x)&&R()<z.cover;G.ev.push({k:F.toC?'cover':'run',f})}}
 const lean=inp.lean||0,run=F.ph==='run',good=run&&lean===-F.dir,bad=run&&lean===F.dir;
 let force=F.pow*(run?1.22:F.ph==='jump'?.9:F.ph==='sulk'?.74:.52)*(.34+.66*F.st)*(good?.74:bad?1.22:1);
 const test=(ln.lb*.62+.55)*(1+.07*S.sk.fight)*Math.min(1,.72+.28*rod.back*4/Math.max(4,ln.lb)+.12*(rod.back-1));
 const load=inp.reel?Math.min(test*.24,.45+F.pow*.3)*[.75,1,1.3][S.speed]:0;
 let aim=(force+load)/test+(lean?.05:0);
 const drag=.8;let slip=0;if(!inp.reel&&aim>drag){slip=(aim-drag);aim=drag}
 F.T+=(aim-F.T)*(1-Math.exp(-dt*4.5));
 if(F.ph==='jump'){if((inp.reel||lean)&&F.pt<.48){F.T=Math.max(F.T,.98);if(R()<dt*(.55*(1.35-F.q))*(barb?1.5:1))return lose(G,'It threw the hook in the air. Let go when it jumps.')}}
 if(F.wrap!==undefined&&F.toC&&run){F.wrap=good?Math.max(0,F.wrap-dt):F.wrap+dt;if(F.wrap>1.7){F.toC=false;if(R()<.5)return lose(G,'Wrapped you in the brush and broke off.',true);F.T=1.05;G.ev.push({k:'wrapfree'})}}
 if(F.T>1){F.over+=dt*(F.T-.86)*3.2;if(F.over>.6)return lose(G,'Snapped. Too much pressure on '+ln.lb+' lb line.',true)}else F.over=Math.max(0,F.over-dt*.8);
 if(!inp.reel&&!lean&&F.ph==='rest'){F.slack+=dt*(barb?1.5:1);if(F.slack>2.6-F.st*.4&&R()<dt*(1.2-F.q)*1.3)return lose(G,barb?'Slack line and a barbless hook. Gone.':'Slack line. It shook loose.')}else F.slack=Math.max(0,F.slack-dt*2);
 F.st=Math.max(0,F.st-dt*(.03+.1*Math.min(1,F.T)*(good?1.6:1))*(1+.08*S.sk.fight)/F.sf);
 const back=run?force/test*3.4*(good?.35:1)+slip*9:F.ph==='rest'?.2:0,inn=inp.reel?(run?1.4:F.ph==='sulk'?0:8.2)*[.75,1,1.25][S.speed]*(1-F.st*.45)*clamp(1.5-F.pow/test*.7,.3,1.1):0;
 F.x=clamp(F.x+(back-inn)*dt,0,220);F.out=Math.max(F.out,F.x);if(F.x>=219)return lose(G,'Spooled. It took every yard you had.',true);
 const fl=depthAt(G.s,Math.min(F.x,155)),want=F.ph==='jump'?-1.6:F.ph==='sulk'?fl-.4:run?clamp(F.d+(f.k==='cat'||f.k==='carp'?3:sp.jump?-1.6:1.2),1,fl-.3):F.d*(1-.12*dt*8);
 F.d+=(want-F.d)*Math.min(1,dt*(F.ph==='jump'?7:.9));if(F.x<16)F.d=Math.min(F.d,Math.max(1,F.x*.32));if(F.ph!=='jump')F.d=clamp(F.d,.3,Math.max(.5,fl-.25));
 f.x=F.x;f.d=F.d;f.ph+=dt*(run?11:5);f.dir=run?1:-1;
 if(F.x<7){if(!F.last&&f.w>SP[f.k].med*1.5&&F.st>.02){F.last=true;F.st=Math.min(1,F.st+.16);F.x=9;F.ph='run';F.pt=1.7;F.dir=-F.dir;G.ev.push({k:'last'})}
  else if(F.st<.3||f.w<1.2||F.ph==='rest'){const slipc=S.gear.includes('net')?.0:.07*(1.2-F.q)*Math.min(2,f.w/3);if(R()<slipc)return lose(G,'Got off at the net. A longer net would help.');land(G)}
  else F.x=7}}
function coverNear(s,x){for(const c of s.cover)if(c[0]!=='weeds'&&x>c[1]-22&&x<c[2]+22)return c[0];return null}
function lose(G,txt,broke){if(!G.S.log.length&&!G.S.trips&&G.f){G.f.T=.45;G.f.over=G.f.slack=G.f.wrap=0;return} // the first fish of a new game always makes it to the net
 const f=G.f.f;f.on=false;f.int=0;f.cool=60;G.lostW=f.w;G.f=null;G.lure=null;G.mode='idle';G.ev.push({k:'lose',txt,f,broke});if(broke)G.S.cash=Math.max(0,G.S.cash-Math.min(4,LURES[G.S.lure].cost*.3|0));G.fish.splice(G.fish.indexOf(f),1);G.fish.push(mkFish(G,pick(G.pop)))}
function land(G){const f=G.f.f,S=G.S,E=G.E;G.mode='land';G.lure=null;
 G.c={sp:f.k,w:Math.round(f.w*100)/100,len:Math.round(f.L*4)/4,leg:f.leg||null,lure:S.lure,color:S.color,bait:!!LURES[S.lure].bait,dropped:!!G.dropped,rig:rigOf(S),leader:S.leader,depth:Math.round(G.biteD),spot:G.sid,month:E.month,t:E.t,wx:E.wx,plant:E.plant,days:E.days,temp:Math.round(G.biteT)};
 G.f=null;G.fish.splice(G.fish.indexOf(f),1);G.landed++;G.ev.push({k:'land',c:G.c})}
function canKeep(G,c){const sp=SP[c.sp];if(G.s.arroyo)return'Posted: catch and release';if(c.leg)return'This one goes back';if(sp.min&&c.len<sp.min)return'Posted: 12 inch minimum';if((G.kept[sp.grp]||0)>=sp.limit)return'Posted limit: '+sp.limit+' a day';return''}

/* --- rewards --- */
var activeQuests=function(S){return QUESTS.filter(q=>!S.done.includes(q.id)).slice(0,3)}
function finish(G,rel){const S=G.S,c=G.c,sp=SP[c.sp],out={xp:0,cash:0,notes:[],lvl:0,jobs:[],first:0};c.rel=rel;
 const first=!S.count[c.sp],rat=c.w/sp.med,pb=!S.best[c.sp]||c.w>S.best[c.sp].w;
 out.xp=Math.round((15+11*Math.pow(rat,.9))*sp.xp*(rel?1.35:1));out.cash=Math.round((1.5+1.7*Math.pow(rat,.8))*sp.xp*(rel?1:1.6));
 if(!rel)G.kept[sp.grp]=(G.kept[sp.grp]||0)+1;
 S.count[c.sp]=(S.count[c.sp]||0)+1;if(first){out.xp+=40;out.first=1;out.notes.push('First '+sp.n.toLowerCase()+': +40 XP')}
 if(pb){S.best[c.sp]={w:c.w,len:c.len,lure:c.lure,spot:c.spot,month:c.month};if(!first){out.xp+=20;out.notes.push('Personal best')}}
 if(!S.spots[c.spot]){S.spots[c.spot]=1}else S.spots[c.spot]++;
 const hk=c.sp+'|'+c.month;S.hits[hk]=(S.hits[hk]||0)+1;
 if(c.leg&&!S.legends[c.leg]){const g=LEGENDS[c.leg];S.legends[c.leg]={w:c.w,month:c.month};out.xp+=g.xp;out.cash+=g.cash;out.notes.push('You caught '+g.n)}
 const bd=G.E.board;if(bd&&!bd.done&&(c.sp===bd.sp||(bd.sp==='trout'&&c.sp==='lightning'))&&c.w>bd.w){bd.done=1;out.cash+=bd.cash;out.xp+=30;out.board=bd}
 for(const q of activeQuests(S)){let v;if(q.cnt)v=q.cnt(S);else{v=(S.q[q.id]||0)+(q.f(c,S)?1:0)}S.q[q.id]=Math.min(v,q.n);if(v>=q.n){S.done.push(q.id);out.xp+=q.xp;out.cash+=q.cash;out.jobs.push(q.id);if(!q.leg)out.notes.push('Job done: '+q.t+', +$'+q.cash)}}
 S.log.unshift({sp:c.sp,w:c.w,len:c.len,lure:c.lure,color:c.color,spot:c.spot,month:c.month,t:Math.round(c.t*10)/10,depth:c.depth,temp:c.temp,wx:c.wx,rel,leg:c.leg});S.log.length=Math.min(S.log.length,80);
 S.xp+=out.xp;S.cash+=out.cash;while(S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;S.sp++;out.lvl++}
 G.xp+=out.xp;G.cash+=out.cash;G.c=null;G.mode='idle';G.fish.push(mkFish(G,pick(G.pop)));return out}

/* --- one step of the world. inp: reel, lean, twitch, tap --- */
function tick(G,dt,inp){G.t+=dt;if(G.mode!=='land')G.E.t+=dt/60*(G.mode==='fight'?.5:1);
 if(G.mode==='fly'){G.fly.t+=dt;const h=G.fly.hit;if(h&&G.fly.t>=G.fly.T*h.u){const l=G.s.limbs[h.i];G.sn={n:3+Math.floor(R()*5),t:0,tree:1,i:h.i,x:clamp(l[0],3,150)};G.fly=null;G.lure=null;G.mode='snag';G.ev.push({k:'tree',stick:l[3]})}else if(G.fly.t>=G.fly.T)splash(G)}
 if(G.s.grove&&!G.dog&&G.t>(G.dogT||(G.dogT=rand(70,420)))){G.dog=1;for(const f of G.fish)if(!f.on&&f.x<55){f.cool=rand(9,14);f.int=0;f.tx=clamp(f.x+rand(30,60),3,151);f.wt=8}G.ev.push({k:'dog'})}
 else if(G.mode==='work'){lureStep(G,dt,inp);if(G.mode==='work'&&G.bare){G.lure.foul=false}if(G.mode==='work'&&!G.bare)fishStep(G,dt);else fishStep({...G,mode:'x'},dt);if(G.mode==='idle')G.bare=false;
  if(G.mode==='bite'){G.biteD=G.lure.d;G.biteT=tempAt(G.E,G.lure.d,G.s)}return}
 else if(G.mode==='bite'){const b=G.bite,o=b.t;b.t+=dt;if(!b.soft&&b.t<b.nib&&Math.floor(o/.42)!==Math.floor(b.t/.42))G.ev.push({k:'tap'});if(o<b.nib&&b.t>=b.nib&&(b.nib>0))G.ev.push({k:'load',f:b.f});
  if(inp.tap)setHook(G);else if(b.t>b.nib+b.win){const tr=['spoon','spinner','crank','lip','minnow'].includes(G.S.lure);if(tr&&R()<.4)hooked(G,.4);else missed(G,b.soft?'Missed it. Hit it as soon as you feel it.':'It felt the hook and dropped it.',!b.soft)}}
 else if(G.mode==='snag'){G.sn.t+=dt;if(inp.twitch||inp.tap){G.sn.n--;if(G.sn.n<=0){if(G.sn.tree){const x=G.sn.x;let got=null;if(G.s.grove&&R()<.24){const c=Object.keys(LURES).filter(k=>!G.S.lures.includes(k)&&!LURES[k].bait&&LURES[k].cost<=11);if(c.length&&R()<.5){got=c[R()*c.length|0];G.S.lures.push(got)}else{got=3+Math.floor(R()*5);G.S.cash+=got}}G.fly={x};splash(G);G.dropped=true;for(const f of G.fish)if(Math.abs(f.x-x)<16&&f.d<14&&f.cool<5){f.cool=-1;f.int=.3;f.tx=x;f.td=2;f.wt=5}G.ev.push({k:'drop',got})}else{G.mode='work';G.ev.push({k:'free'});G.lure.x-=3}}}
  if(inp.reel){G.sn.pull=(G.sn.pull||0)+dt;if(G.sn.pull>1.3){const cst=Math.min(G.S.cash,Math.max(1,Math.round(LURES[G.S.lure].cost*.4)));G.S.cash-=cst;if(G.sn.tree)(G.hang=G.hang||[]).push([G.sn.i,G.S.lure,G.S.color]);G.mode='idle';G.lure=null;G.ev.push({k:'broke',cst,tree:G.sn.tree})}}else G.sn.pull=0}
 else if(G.mode==='fight')fightStep(G,dt,inp);
 fishStep({...G,mode:'x'},dt)}
