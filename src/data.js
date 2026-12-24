/* ===== LAKE DATA: edit these tables to tune the game ===== */
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Water by month, in °F and feet. Surface temps follow published reports: low 50s in Jan, mid 60s in spring, 70s in Sep, 60 in early Nov.
const SURF=[50,52,58,64,70,75,78,78,74,66,59,54];
const DEEP=[49,49,51,53,54,55,56,57,57,58,57,53];
const THERMO=[99,99,60,28,21,18,18,20,24,32,99,99];
const CLEAR=[8,7,7,9,10,9,8,7,7,9,12,10];
const SUNRISE=[7.3,6.9,7.3,6.6,6.0,5.8,6.0,6.4,6.8,7.2,6.7,7.2];
const SUNSET=[17.2,17.8,19.2,19.7,20.1,20.5,20.4,19.9,19.2,18.4,17.0,16.9];
// Park hours by month from ebparks.org, December 2026: Nov-Feb 7-5, Mar-Apr 6-7, May-Labor Day 6-9, then 6-7 through October
const OPEN=[7,7,6,6,6,6,6,6,6,6,7,7],CLOSE=[17,17,19,19,21,21,21,21,19,19,17,17];
const TOD=['First light','Morning','Midday','Afternoon','Evening'];
const WX={clear:'Clear',cloud:'Overcast',wind:'Windy',rain:'Light rain',fog:'Tule fog',post:'Clear after a front'};
// chance of each kind of day, by month
const WXP=[
 {clear:20,cloud:26,wind:6,rain:20,fog:18,post:10},{clear:26,cloud:24,wind:10,rain:20,fog:8,post:12},
 {clear:32,cloud:22,wind:18,rain:14,post:14},{clear:42,cloud:16,wind:26,rain:7,post:9},
 {clear:56,cloud:10,wind:32,post:2},{clear:64,cloud:4,wind:32},{clear:70,cloud:2,wind:28},{clear:72,cloud:3,wind:25},
 {clear:70,cloud:8,wind:22},{clear:56,cloud:16,wind:14,rain:6,post:8},{clear:34,cloud:26,wind:8,rain:14,fog:8,post:10},
 {clear:22,cloud:26,wind:8,rain:20,fog:16,post:8}];

// Species. t = best water temp and how picky they are. light = how much light they like at their depth.
const SP={
 trout:{n:'Rainbow trout',t:55,tw:8,hot:71,light:.22,shy:1,med:1.6,sd:.45,max:15.5,big:[4.5,10],K:2560,pull:1.15,jump:.5,xp:1,limit:5,grp:'trout'},
 lightning:{n:'Lightning trout',t:55,tw:8,hot:71,light:.22,shy:1,med:2.4,sd:.45,max:9,big:[4.5,8],K:2560,pull:1.2,jump:.5,xp:2.2,limit:5,grp:'trout'},
 lmb:{n:'Largemouth bass',t:73,tw:19,hot:92,light:.3,shy:.55,med:1.5,sd:.6,max:14.5,big:[5,11],K:1600,pull:1.3,jump:.55,xp:1.4,limit:5,min:12,grp:'black bass'},
 smb:{n:'Smallmouth bass',t:67,tw:16,hot:84,light:.3,shy:.6,med:1.4,sd:.4,max:4.8,big:[2.8,4.4],K:1700,pull:1.6,jump:.6,xp:1.8,limit:5,min:12,grp:'black bass'},
 cat:{n:'Channel catfish',t:77,tw:19,hot:95,light:.05,shy:.08,med:3.4,sd:.5,max:32,big:[10,24],K:2450,pull:1.35,jump:0,xp:1.1,limit:5,grp:'catfish'},
 gill:{n:'Bluegill',t:76,tw:15,hot:92,light:.6,shy:.4,med:.33,sd:.35,max:1.6,big:[.8,1.4],K:1280,pull:1.5,jump:0,xp:.9,limit:25,grp:'panfish'},
 crappie:{n:'Black crappie',t:68,tw:15,hot:88,light:.15,shy:.6,med:.65,sd:.35,max:2.3,big:[1.4,2.1],K:1700,pull:.9,jump:0,xp:1.5,limit:25,grp:'panfish'},
 carp:{n:'Common carp',t:74,tw:15,hot:95,light:.4,shy:.5,med:6,sd:.4,max:24,big:[13,21],K:1900,pull:1.5,jump:0,xp:1.1,limit:99,grp:'carp'}
};
// how many of each are around, by month
const SEASON={
 trout:[1,1,1,.95,.7,.45,.32,.26,.26,.55,1,1.05],
 lmb:[.7,.8,1,1,1,1,1,1,1,1,.85,.7],smb:[.7,.8,1,1,1,1,1,1,1,1,.85,.7],
 cat:[.3,.3,.4,.55,.8,1.1,1.3,1.3,1.1,.85,.55,.35],
 gill:[.25,.3,.5,.8,1.1,1.2,1.2,1.2,1.1,.8,.45,.25],crappie:[.5,.7,1.1,1.1,.9,.7,.6,.6,.7,.8,.6,.5],
 carp:[.2,.2,.4,.7,1,1.1,1.1,1.1,1,.7,.3,.2]};

// Spots. prof = [feet from the rod, depth]. cover = [kind, from, to]: weeds, brush, rock, junk.
const SPOTS={
 beach:{n:'Swim beach',s:'Swim beach',lvl:1,x:318,y:262,prof:[[0,2],[30,4],[60,6],[90,9],[120,14],[160,20]],cover:[['weeds',18,46],['junk',52,70],['weeds',78,92]],pop:{trout:1,gill:.7,lmb:.35,carp:.5,cat:.25},fresh:2.4,plat:'bank',view:'north',
  note:'Shallow sand shelf, then snags past the buoy line. The truck’s fish mill here for a day or two, then slide out.'},
 dock1:{n:'First dock',s:'1st dock',lvl:1,x:357,y:180,prof:[[0,5],[30,8],[60,11],[90,16],[120,21],[160,25]],cover:[['brush',9,16,1],['weeds',26,48],['brush',52,60,1],['junk',84,96]],limbs:[[12.5,20,19,1]],pop:{trout:.9,cat:1.1,gill:.8,crappie:.6,lmb:.5,carp:.4},fresh:1.8,plat:'dock',bushes:1,view:'south',rail:1,
  note:'The little metal one on the Stanley side, back to the train. Bushes on both sides and branches in the water. Big catfish have come off this one.'},
 dock2:{n:'Second dock',s:'2nd dock',lvl:1,x:541,y:424,prof:[[0,7],[30,12],[55,18],[80,27],[110,35],[160,41]],cover:[['weeds',20,48],['brush',60,67]],pop:{trout:1.3,cat:.6,crappie:.5,lmb:.4,gill:.4},fresh:1.2,plat:'dock',view:'north',
  note:'The dough-bait dock, looking across at the train and the gravel plant. Cast as far as you can to clear the weeds and reach the deep side.'},
 ramp:{n:'Point by the boat ramp',s:'Boat ramp',lvl:1,x:606,y:480,prof:[[0,3],[22,8],[56,11],[70,20],[100,29],[160,36]],cover:[['weeds',14,40],['rock',56,70]],pop:{trout:1.1,cat:.7,lmb:.45,smb:.35,carp:.3},fresh:1.5,plat:'bank',view:'north',
  note:'A flat bench that breaks into deep water about 60 feet out. Good first stop after a plant. The real one has an accessible pier nearby.'},
 stanley:{n:'Stanley shoreline',s:'Stanley',lvl:2,x:690,y:120,prof:[[0,2],[14,10],[34,18],[60,23],[90,32],[160,40]],cover:[['rock',2,30],['brush',38,46],['rock',62,74]],pop:{trout:1.1,lmb:.8,smb:.5,cat:.5,gill:.3},fresh:.9,plat:'bank',view:'south',rail:1,
  note:'Steep gravel under the road. Trout cruise it, bass sit on the rock, and there’s less of a crowd.'},
 dock3:{n:'Third dock',s:'3rd dock',lvl:3,x:671,y:532,prof:[[0,5],[34,9],[58,10],[74,23],[100,31],[122,17],[160,34]],cover:[['weeds',18,52],['rock',58,72],['brush',118,126]],pop:{trout:1,lmb:.7,smb:.4,crappie:.6,cat:.6,gill:.5},fresh:.7,plat:'dock',view:'north',
  note:'Out on the point past the last parking lot. A shelf, a hole, then a hump. Quiet for hours, then it isn’t.'},
 far:{n:'The far end',s:'Far end',lvl:4,need:'boots',x:1140,y:632,prof:[[0,5],[12,18],[30,34],[60,48],[100,56],[160,60]],cover:[['rock',0,16],['brush',24,32]],pop:{trout:1.3,lmb:.8,cat:.7,smb:.4},fresh:.4,plat:'bank',view:'west',castCap:.62,wary:-.08,
  note:'The back of the east arm, down the fisherman’s trail. Very deep, no flat ground, branches in your backcast.'},
 deep:{n:'Deep hole, from a rental kayak',s:'Deep hole',lvl:5,need:'kayak',x:770,y:330,prof:[[0,52],[40,57],[80,60],[120,50],[160,44]],cover:[['brush',118,128]],pop:{trout:1.6,cat:.6,lmb:.5},fresh:.7,plat:'kayak',view:'west',
  note:'Find the school and drop on it. Best shot at summer trout along the thermocline.'},
 // limbs = [feet out, height over the water, size, 1 if it's a stick in the water]. A cast that crosses one hangs up.
 arroyo:{n:'Lake Boris',s:'Lake Boris',lvl:3,arroyo:1,x:470,y:584,prof:[[0,2],[6,5],[18,8],[40,11],[70,13],[105,10],[130,6],[160,3]],cover:[['brush',6,13,1],['weeds',17,28],['brush',40,48],['weeds',92,108],['brush',122,132]],limbs:[[17,174,29],[31,62,24],[60,128,34],[74,52,24]],pop:{lmb:1.6,gill:1.2,crappie:.6,smb:.15},fresh:0,plat:'bank',grove:1,view:'pond',
  note:'You fish it from gaps between the trees. The bass sit tight to the bank, under the limbs that eat your lures. Lures only, barbless, everything goes back.'},
 bank:{n:'Island Pond, from the bank',s:'Island Pond',lvl:4,arroyo:1,x:846,y:662,prof:[[0,3],[8,9],[24,14],[50,19],[90,20],[120,15],[140,8],[160,4]],cover:[['brush',4,11,1],['brush',30,37],['weeds',100,126]],limbs:[[12,184,28],[24,74,25],[44,122,30],[58,58,24]],pop:{lmb:1.05,gill:1.2,crappie:.8,smb:.1},trophy:3.4,fresh:0,plat:'bank',grove:1,isle:1,castCap:.94,view:'pond',
  note:'Steep bank, a couple of openings, limbs in all of them. Fewer bass than Lake Boris, but now and then a giant. Leave the island to the birds.'},
 island:{n:'Island Pond, from the tube',s:'Tube water',lvl:5,need:'tube',arroyo:1,x:962,y:712,prof:[[0,16],[30,19],[80,21],[120,18],[146,10],[160,6]],cover:[['weeds',116,150]],pop:{lmb:1.05,gill:1.1,crappie:.8},trophy:3.4,fresh:0,plat:'tube',isle:1,view:'pond',
  note:'No trees to fight out here. The middle’s flat and 20 feet deep, so work the weed edge.'}
};

const LINES={
 m2:{n:'2 lb mono',lb:2,vis:.05,cast:1.12,cost:8},m4:{n:'4 lb mono',lb:4,vis:.13,cast:1.06,cost:0},
 f6:{n:'6 lb fluoro',lb:6,vis:.12,cast:1,cost:14},m8:{n:'8 lb mono',lb:8,vis:.34,cast:.95,cost:10},
 f12:{n:'12 lb fluoro',lb:12,vis:.36,cast:.88,cost:20},b30:{n:'30 lb braid',lb:30,vis:.95,cast:1.05,cost:26}};
const RODS={ // wt = lure weights the blank loads with, in ounces. line = rated pounds
 ul:{n:'Ultralight, 6 ft',wt:[.02,.26],len:.94,line:[2,6],feel:1.15,back:.8,cost:0,d:'Made for stockers. Throws a 1/32 oz jig.'},
 med:{n:'Medium spinning, 7 ft',wt:[.1,.8],len:1.05,line:[4,12],feel:1,back:1,cost:55,d:'One rod for most of the lake.'},
 mh:{n:'Medium-heavy casting, 7 ft',wt:[.3,1.3],len:1.05,line:[8,30],feel:.9,back:1.25,cost:85,d:'Jigs, frogs and big worms in cover.'},
 catr:{n:'Catfish rod, 8 ft',wt:[.7,4],len:1.15,line:[8,30],feel:.8,back:1.4,cost:70,d:'Lobs a heavy sinker and a slab of mackerel.'},
 swim:{n:'Swimbait rod, 8 ft',wt:[1.4,6],len:1.12,line:[12,30],feel:.85,back:1.5,cost:140,d:'For throwing a trout at a bass.'}};
const GEAR={
 sonar:{n:'Clip-on sonar',cost:90,d:'Shows deeper fish, the temperature at each depth and the thermocline.'},
 net:{n:'Long-handled rubber net',cost:30,d:'Fewer fish lost at the dock.'},
 boots:{n:'Good boots',cost:45,d:'For the fisherman’s trail to the far end.'},
 tube:{n:'Float tube and fins',cost:95,d:'Gets you out from under the trees at Island Pond.'},
 kayak:{n:'Marina kayak pass',cost:190,d:'Rent from the Marina whenever you like. Opens the deep hole.'}};

// Color families: hot = the dough color of the day, gold/silver swap with the sun, bright/natural/dark follow clarity and light
const C=(n,a,b,k)=>({n,a,b,k});
// do: ideal retrieve {sp:[speed,slop], rf:[share of time reeling,slop], tw:[twitches a second,slop]}, zone
const LURES={
 dough:{n:'Floating dough bait',bait:1,rigs:['bottom'],wt:.25,size:.5,float:1,scent:.5,vib:0,snag:.35,cost:0,art:'dough',
  aff:{trout:1.02,lightning:1.02,cat:.2,carp:.35},colors:[C('Chartreuse garlic','#c9ec2a','#8fb010','hot'),C('Pumpkin','#e8862a','#a85510','hot'),C('Rainbow glitter','#f28db1','#7fc4d8','hot'),C('Corn yellow','#f5d63c','#c79a10','hot')],
  tip:'Sliding sinker on the bottom, bait floating up on the leader. The leader has to be longer than the weeds are tall.'},
 tail:{n:'Mouse tail',bait:1,rigs:['bottom','bobber'],wt:.25,size:1.6,float:1,scent:.42,vib:.05,snag:.35,cost:6,art:'tail',
  aff:{trout:1.08,lightning:1.12,crappie:.3,gill:.3},colors:[C('Pink and white','#f3a4c0','#ffffff','hot'),C('Chartreuse and white','#c9ec2a','#ffffff','hot')],
  tip:'Floats and wiggles. Good a few days after a plant, when they’ve seen a lot of dough.'},
 egg:{n:'Egg and marshmallow',bait:1,rigs:['bottom'],wt:.25,size:.7,float:1,scent:.55,vib:0,snag:.35,cost:5,art:'egg',
  aff:{trout:.98,lightning:.98,carp:.3},colors:[C('Red egg, white mallow','#e2402c','#ffffff','bright')],tip:'The marshmallow lifts it off the bottom. Same leader rules as dough.'},
 crawler:{n:'Nightcrawler',bait:1,rigs:['bottom','bobber'],wt:.25,size:3,float:0,scent:.55,vib:.1,snag:.45,cost:0,art:'worm',
  aff:{trout:.85,lightning:.85,cat:.8,lmb:.62,smb:.75,gill:.8,crappie:.45,carp:.75},colors:[C('Natural','#9a5148','#6e322d','natural')],tip:'Everything eats it. Nothing eats it best.'},
 redworm:{n:'Red worms',bait:1,rigs:['bobber','bottom'],wt:.12,size:1,float:0,scent:.4,vib:.1,snag:.25,cost:3,art:'worm',
  aff:{trout:.65,lightning:.65,cat:.35,gill:1.15,crappie:.6,carp:.6,lmb:.25,smb:.3},colors:[C('Natural','#c2503e','#8e3226','natural')],tip:'Under a bobber for bluegill, a foot or two off the weeds.'},
 liver:{n:'Chicken liver',bait:1,rigs:['bottom'],wt:1,size:2.2,float:0,scent:1.15,vib:0,snag:.45,cost:4,art:'liver',
  aff:{cat:1.15,trout:.08,carp:.15},colors:[C('Fresh','#8e2c2c','#5c1717','natural')],tip:'Soft, so lob it. Leave it and the scent spreads. Let the rod load before you swing.'},
 mack:{n:'Cut mackerel',bait:1,rigs:['bottom'],wt:1.5,size:3.2,float:0,scent:1.05,vib:0,snag:.4,cost:6,art:'mack',
  aff:{cat:1.1,trout:.05},big:1,colors:[C('Fresh cut','#8fb3c4','#2f4d63','natural')],tip:'Tough bait that stays on. Picks out better catfish than liver does.'},
 corndough:{n:'Sweet dough ball',bait:1,rigs:['bottom'],wt:.7,size:.9,float:0,scent:.7,vib:0,snag:.35,cost:4,art:'dough',
  aff:{carp:1.15,cat:.5,trout:.3},colors:[C('Sweet corn','#f2cf5a','#c9973a','natural')],tip:'Carp on the warm flats. Leave it still.'},
 spoon:{n:'Wedge spoon, 1/8 oz',fall:0.62,rigs:['cast'],wt:.125,size:1.4,sink:2.4,vib:.55,snag:.5,cost:0,art:'spoon',do:{sp:[.5,.28],rf:[.68,.32],tw:[.15,.45]},lift:.8,
  aff:{trout:1.05,lightning:1.02,lmb:.55,smb:.7,crappie:.4,gill:.25},colors:[C('Gold','#e9b52e','#a97a12','gold'),C('Silver','#dfe6ea','#8b98a1','silver'),C('Pink','#f2799f','#c6466f','bright')],
  tip:'Count it down to their depth, then reel with pauses. Gold in sun or dirty water, silver under cloud or in clear water.'},
 spinner:{n:'Inline spinner, 1/16 oz',rigs:['cast'],wt:.0625,size:1.1,sink:1.5,vib:.7,snag:.45,cost:5,art:'spinner',do:{sp:[.44,.2],rf:[.95,.28],tw:[0,.35]},lift:1,
  aff:{trout:.98,lightning:.98,smb:.75,lmb:.45,crappie:.45,gill:.5},colors:[C('Gold blade, black body','#e9b52e','#1d1d1d','gold'),C('Silver blade, white body','#dfe6ea','#ffffff','silver')],
  tip:'Slow and steady, just fast enough to turn the blade.'},
 mini:{n:'Mini jig, 1/32 oz',fall:0.8,rigs:['cast','bobber'],wt:.032,size:1,sink:1,vib:.18,snag:.3,cost:4,art:'jig',do:{sp:[.15,.3],rf:[.3,.34],tw:[.8,.65]},lift:1,
  aff:{trout:1.15,lightning:1.18,crappie:1,gill:.75,smb:.4,lmb:.25},colors:[C('White','#ffffff','#d8dde0','silver'),C('Yellow','#f5d63c','#d9b010','gold'),C('Pink','#f59bb8','#e06a92','bright'),C('Olive','#77803a','#4b5222','natural')],
  tip:'Two to four pound line or it won’t cast. Twitch, let it fall, twitch. Deadly on fresh plants.'},
 minnow:{n:'Split-back minnow',rigs:['cast'],wt:.22,size:3.6,sink:-1,dive:5,vib:.6,snag:.55,cost:10,art:'minnow',do:{sp:[.7,.28],rf:[.72,.32],tw:[.4,.6]},
  aff:{trout:.86,lightning:.84,lmb:.74,smb:.82},big:1,colors:[C('Rainbow','#7fa58c','#e58aa0','trout'),C('Silver shad','#dfe6ea','#64747e','silver')],tip:'Quick, with a jerk and a pause. Pulls the bigger trout up in late winter.'},
 stick:{n:'Soft stick worm, wacky',fall:0.98,rigs:['cast'],wt:.33,size:5,sink:1.3,vib:.2,snag:.35,cost:6,art:'stick',do:{sp:[.15,.3],rf:[.12,.24],tw:[.22,.32]},lift:.7,
  aff:{lmb:1.12,smb:1,trout:.1,cat:.1},temps:[55,82],colors:[C('Green pumpkin','#6b6a2c','#3f3f18','natural'),C('Watermelon candy','#5f8a3f','#c23b3b','natural'),C('Black and blue','#22242c','#2c4f94','dark')],
  tip:'Cast to the edge, let it sink on slack line, twitch once, wait. The pond standby.'},
 drop:{n:'Drop-shot worm',fall:0.6,rigs:['cast'],wt:.25,size:4,sink:2.6,vib:.12,snag:.35,cost:6,art:'drop',do:{sp:[.12,.3],rf:[.08,.24],tw:[1,.7]},zone:'bottom',lift:.6,
  aff:{lmb:1,smb:1.1,trout:.3,crappie:.4,gill:.35},colors:[C('Green pumpkin','#6b6a2c','#3f3f18','natural'),C('Morning pink','#d991ad','#8e6aa6','bright')],tip:'On the bottom, shake it in place. Finds bass that have slid off the weed edge.'},
 hog:{n:'Texas-rigged creature',fall:0.75,rigs:['cast'],wt:.5,size:5.5,sink:3,vib:.3,snag:.08,weedless:1,cost:7,art:'hog',do:{sp:[.2,.3],rf:[.28,.3],tw:[.4,.45]},zone:'bottom',lift:.5,
  aff:{lmb:1.05,smb:.75},temps:[56,85],colors:[C('Watermelon candy','#5f8a3f','#c23b3b','natural'),C('Black and blue','#22242c','#2c4f94','dark')],tip:'Goes in the brush and comes out. Drag, hop, let it sit.'},
 jigc:{n:'Jig and craw',fall:0.8,rigs:['cast'],wt:.5,size:4,sink:3.4,vib:.3,snag:.12,weedless:1,cost:9,art:'jigc',do:{sp:[.15,.3],rf:[.15,.25],tw:[.45,.45]},zone:'bottom',lift:.4,
  aff:{lmb:1.08,smb:.95},big:1,temps:[48,72],colors:[C('Brown craw','#7a4a22','#c2622a','natural'),C('Black and blue','#22242c','#2c4f94','dark')],tip:'Cold water and big females before the spawn. Slow, then slower.'},
 lip:{n:'Lipless crankbait',fall:0.6,rigs:['cast'],wt:.5,size:2.8,sink:2.4,vib:1.1,snag:.6,cost:8,art:'lip',do:{sp:[.85,.24],rf:[.95,.26],tw:[.1,.5]},lift:.88,
  aff:{lmb:.98,smb:.8,trout:.3},temps:[50,80],colors:[C('Chartreuse shad','#d3e63a','#33402a','bright'),C('Chrome','#dfe6ea','#4b6b8a','silver')],tip:'Fast. Rip it off the weed tops. Good in stained January water.'},
 crank:{n:'Deep crankbait',rigs:['cast'],wt:.5,size:2.6,sink:-1.4,dive:14,vib:1,snag:.45,cost:9,art:'crank',do:{sp:[.6,.24],rf:[.92,.28],tw:[0,.4]},
  aff:{lmb:.98,smb:1,trout:.55},temps:[56,84],colors:[C('Baby trout','#7fa58c','#e58aa0','trout'),C('Craw','#b5482a','#5a2413','bright'),C('Shad','#dfe6ea','#64747e','silver')],tip:'Long cast, steady crank down the Stanley rock.'},
 sbait:{n:'Spinnerbait',rigs:['cast'],wt:.38,size:3.5,sink:2.2,vib:1,snag:.12,weedless:1,cost:7,art:'sbait',do:{sp:[.48,.24],rf:[.92,.28],tw:[.05,.4]},lift:1.1,
  aff:{lmb:1,smb:.8},temps:[54,80],windy:1,colors:[C('White','#ffffff','#e9b52e','silver'),C('Chartreuse','#d3e63a','#e9b52e','bright')],tip:'Best with wind on the water. Comes through brush clean.'},
 pop:{n:'Topwater popper',rigs:['cast'],wt:.3,size:2.6,top:1,vib:.9,snag:.3,cost:9,art:'pop',do:{sp:[.2,.35],rf:[.18,.28],tw:[.75,.5]},
  aff:{lmb:1.1,smb:1.05,gill:.12},temps:[62,90],low:1,colors:[C('Bone','#f1ead6','#c9bd98','silver'),C('Frog','#6f8f34','#e9d05a','natural')],tip:'Low light and flat water. Pop, pop, rest. Wait until you feel the fish before you set.'},
 frog:{n:'Hollow-body frog',rigs:['cast'],wt:.6,size:2.7,top:1,vib:.7,snag:.02,weedless:1,cost:11,art:'frog',do:{sp:[.25,.35],rf:[.3,.32],tw:[.6,.5]},
  aff:{lmb:1.12},temps:[67,92],low:1,colors:[C('Leopard green','#6f8f34','#2f3d14','natural'),C('Black','#1f2021','#45484a','dark')],tip:'Over the thick summer weeds in the ponds. Weedless in the water, not in the trees. Heavy line. Count to one before you swing.'},
 swimb:{n:'Trout swimbait, 8 in',rigs:['cast'],wt:3,size:8,sink:1.3,vib:.75,snag:.4,cost:28,art:'swimb',do:{sp:[.27,.17],rf:[.93,.26],tw:[0,.25]},lift:.8,
  aff:{lmb:1.2},big:1,temps:[48,72],colors:[C('Stocker rainbow','#7fa58c','#e58aa0','trout')],tip:'The lake’s big bass eat planters. Slow roll it a day or two after the truck. Expect to blank.'}
};

const SKILLS={
 cast:{n:'Casting',d:'Longer casts that land where you aim'},
 touch:{n:'Touch',d:'More room for error on the retrieve, less wary fish'},
 hook:{n:'Hookset',d:'More time to react, better hookups'},
 fight:{n:'Fighting',d:'Line takes more, fish tire sooner'},
 sense:{n:'Water sense',d:'See deeper, and learn why fish refuse'}};

// Fictional regulars. test(e,S) sees every catch e
const troutish=e=>e.sp==='trout'||e.sp==='lightning', bassish=e=>e.sp==='lmb'||e.sp==='smb';
const QUESTS=[
 {id:'d1',by:'Dee, bait counter',t:'First stocker',d:'Catch a trout on dough bait. Any spot, cool months.',f:e=>troutish(e)&&e.lure==='dough',n:1,xp:40,cash:15},
 {id:'w1',by:'Walt, second dock',t:'Over the weeds',d:'Everybody drops it in the salad. Take a trout off the bottom in 20 feet or more with a 24 inch leader or longer.',f:e=>troutish(e)&&e.rig==='bottom'&&e.depth>=19&&e.leader>=24,n:2,xp:60,cash:18},
 {id:'l1',by:'Lupe, first dock',t:'Liver night',d:'Catch a channel cat from the first dock on chicken liver.',f:e=>e.sp==='cat'&&e.spot==='dock1'&&e.lure==='liver',n:1,xp:60,cash:22},
 {id:'w2',by:'Walt, second dock',t:'Chase the truck',d:'Within two days of a trout plant, catch three on artificial lures.',f:e=>troutish(e)&&!e.bait&&e.plant==='trout'&&e.days<=2,n:3,xp:90,cash:28},
 {id:'r1',by:'Cho, fish count volunteer',t:'Species count',d:'Log five different species for the lake survey.',f:(e,S)=>false,cnt:S=>Object.keys(S.count).length,n:5,xp:120,cash:35},
 {id:'m1',by:'Minh, float tube',t:'Pond standby',d:'Catch three bass from Lake Boris on the soft stick worm.',f:e=>bassish(e)&&e.spot==='arroyo'&&e.lure==='stick',n:3,xp:110,cash:32},
 {id:'m5',by:'Minh, float tube',t:'Tackle tree',d:'Shake a lure out of a tree and catch a fish on the same cast.',f:e=>e.dropped,n:1,xp:120,cash:34},
 {id:'k1',by:'Kid on a bike',t:'Prove it',d:'Catch a bass of 3 pounds or better out of Island Pond.',f:e=>bassish(e)&&(e.spot==='bank'||e.spot==='island')&&e.w>=3,n:1,xp:160,cash:5},
 {id:'l2',by:'Lupe, first dock',t:'Double digits',d:'Land a catfish of 10 pounds or better.',f:e=>e.sp==='cat'&&e.w>=10,n:1,xp:140,cash:45},
 {id:'m2',by:'Minh, float tube',t:'Before the sun’s on it',d:'Two bass on topwater, May to October.',f:e=>bassish(e)&&LURES[e.lure].top&&e.month>=4&&e.month<=9,n:2,xp:130,cash:40},
 {id:'w3',by:'Walt, second dock',t:'Trout in August',d:'They say there’s none left by summer. Catch one June to September. Find the cold water.',f:e=>troutish(e)&&e.month>=5&&e.month<=8,n:1,xp:160,cash:50},
 {id:'r2',by:'Cho, fish count volunteer',t:'Put them back',d:'Release ten bass from anywhere in the park.',f:e=>bassish(e)&&e.rel,n:10,xp:170,cash:45},
 {id:'m3',by:'Minh, float tube',t:'Stanley rock',d:'Catch a bass on a crankbait from the Stanley shoreline.',f:e=>bassish(e)&&e.spot==='stanley'&&(e.lure==='crank'||e.lure==='lip'),n:2,xp:150,cash:45},
 {id:'m4',by:'Minh, float tube',t:'Trout for a trout-eater',d:'Take a bass of 7 pounds or better on the 8 inch swimbait.',f:e=>e.sp==='lmb'&&e.w>=7&&e.lure==='swimb',n:1,xp:300,cash:90}];
// The fish people talk about. Three match the lake's reported records. Kaiser and the Ghost are bigger rumors.
const LEGENDS={
 bolt:{n:'Bolt',sp:'lightning',w:8.6,xp:350,cash:80,ok:(E,s)=>[10,11].includes(E.month)&&E.plant==='trout'&&E.days<=3&&['ramp','dock1','dock2','stanley'].includes(s),lures:['mini','tail','spoon'],
  c:'A gold trout the size of your forearm came off the truck. Late in the year, first days after a plant, along the docks or the ramp. It ignores dough.'},
 kaiser:{n:'Old Kaiser',sp:'cat',w:52,xp:700,cash:160,ok:(E,s)=>[6,7,8].includes(E.month)&&E.t>SUNSET[E.month]-1.9&&['dock1','deep'].includes(s)&&E.rare<.8,lures:['mack','liver'],
  c:'The monster. Named for the outfit that dug the pit, and long as a kid’s bike. Hot months, last hour of light, first dock. Cut bait, your strongest line, and a long soak.'},
 ghost:{n:'The Island Ghost',sp:'lmb',w:14.4,xp:650,cash:120,ok:(E,s)=>[3,4,5,8,9,10].includes(E.month)&&['bank','island'].includes(s)&&(E.tod===0||E.tod===4)&&E.rare<.3,lures:['frog','swimb','hog','jigc','pop'],
  c:'A giant largemouth in Island Pond that nobody believes in. Spring or fall, first light or evening, big slow bait near the island. Most days she isn’t there at all.'},
 toll:{n:'The Toll Taker',sp:'lmb',w:16,xp:700,cash:160,ok:(E,s)=>[1,2].includes(E.month)&&E.plant==='trout'&&E.days<=3&&['stanley','dock3','far'].includes(s),lures:['swimb'],
  c:'A 16 pound largemouth that eats planters. February or March, within three days of the truck, steep rock. It only looks at something trout-sized, moving slow.'},
 queen:{n:'The Quarry Queen',sp:'trout',w:18,xp:650,cash:150,ok:(E,s)=>[11,0,1].includes(E.month)&&E.press==='falling'&&['far','deep'].includes(s),lures:['minnow','tail','spoon'],
  c:'An 18 pound rainbow from the deep end. December to February when the glass is dropping ahead of a storm.'}};
