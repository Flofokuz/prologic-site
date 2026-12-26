/* Tests the near-miss catcher in 404.html: node _tools/test_404.js
   Runs the page's first script with a made-up address and reports where it sends you. */
const fs=require("fs"), path=require("path");
const html=fs.readFileSync(path.join(__dirname,"..","404.html"),"utf8");
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function where(p){ let to=null; const location={pathname:p,search:"",hash:"",replace:u=>{to=u;}};
  new Function("location",code)(location); return to; }
/* Follows the lowercase/dash redirect once, like the browser would, unless it lands on a real folder. */
const real=new Set(fs.readdirSync(path.join(__dirname,"..")).filter(d=>fs.existsSync(path.join(__dirname,"..",d,"index.html"))));
function land(p){ let to=where(p); if(to && /^\/[^\/]+\/?$/.test(to) && !real.has(to.replace(/\//g,"")) && to!=="/") to=where(to)||to; return to; }
const hit={
  "/cinmea":"/network/cinema/","/Cinema":"/network/cinema/","/CINEMA/":"/network/cinema/","/movies":"/network/cinema/","/theater":"/network/cinema/","/thecinema":"/network/cinema/",
  "/premier":"/network/cinema/","/torch-run":"/network/cinema/","/podcasts":"/network/xtra-hype/","/podcats":"/network/xtra-hype/",
  "/extrahype":"/network/xtra-hype/","/cooler-talk":"/network/xtra-hype/","/flowfocus":"/network/team/flofokuz/","/flofokus":"/network/team/flofokuz/",
  "/flofukoz":"/network/team/flofokuz/","/floe-fokuz":"/network/team/flofokuz/","/FloFokuz":"/network/team/flofokuz/","/markus":"/network/team/marcus/","/alpha-wolf":"/network/team/leon/","/genjynx":"/network/team/ronnie/",
  "/contactus":"/home/#pullup","/contcat":"/home/#pullup","/questbaord":"/gameplan/quest-board/","/servcies":"/gameplan/services/",
  "/strategem":"/workshop/playtest/strategems/","/stratagems":"/workshop/playtest/strategems/","/driftland":"/workshop/playtest/driftown/",
  "/casebok":"/study/casebook/","/casestudies":"/study/casebook/","/whistelblower":"/study/casebook/ai-whistleblower/",
  "/door":"/","/front-door":"/","/frontdoor":"/","/entrance":"/","/welcome":"/","/fornt-door":"/",
  "/humonizer":"/hum/","/humidifier":"/hum/","/hum-midi-fire":"/hum/","/Hum":"/hum/","/Sing":"/sing","/singing":"/sing/"
};
const miss=["/human","/harmony","/harmonizer","/sign","/hub","/home2","/contract","/strategies","/facebook","/james","/marco","/marcos","/leonn","/ronny","/leo","/leonard","/mark","/ron","/clem",
  "/cinemax","/throw","/xyz","/network/cinmea","/thermal","/live","/livemusicplayer"];
let bad=0;
for(const [p,want] of Object.entries(hit)){ const got=land(p); if(got!==want){ bad++; console.log("FAIL hit ",p,"->",got,"want",want); } }
for(const p of miss){ const got=land(p); if(got && got!==p.toLowerCase()){ bad++; console.log("FAIL miss",p,"->",got); } }
/* No other name may be a real folder (the real page would win and the name would do nothing). */
const also=code.match(/var ALSO=(\{[\s\S]*?\n  \});/)[1];
for(const w of JSON.stringify(eval("("+also+")")).match(/"[a-z]+"/g).map(x=>x.slice(1,-1))) if(real.has(w)){ bad++; console.log("FAIL real folder in ALSO:",w); }
console.log(bad?bad+" problem(s)":"404 catcher: "+Object.keys(hit).length+" hits and "+miss.length+" near misses all land right.");
process.exit(bad?1:0);
