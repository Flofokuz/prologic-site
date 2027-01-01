/* The line between the checklist and the stream overlay: a live channel named after a long random key.
   Nothing is stored anywhere. A message is only ever test ids and results, and both ends check it. */
window.SALT_WIRE=function(key,got,up){
var C=window.PrologicAuthConfig||{url:'https://bddktxzyrwjuvdpipktn.supabase.co',anonKey:'sb_publishable_JvdgwkBN47ZTG2zJeohdug_1VEAitXu'},topic='realtime:salt-check-'+key,w=null,on=false,ref=1,wait=1500,beat=0;
function put(ev,p,t){if(w&&w.readyState===1)w.send(JSON.stringify({topic:t||topic,event:ev,ref:String(++ref),join_ref:t?undefined:'1',payload:p}))}
function clean(m){if(!m||typeof m!=='object')return null;if(m.ask)return{ask:1};var ok={},r={};(window.SALT_TESTS||{groups:[]}).groups.forEach(function(g){g.tests.forEach(function(x){ok[x.id]=1})});
 for(var k in(m.r||{}))if(ok[k]&&(m.r[k]==='ok'||m.r[k]==='bad'))r[k]=m.r[k];var t=+m.t;if(!(t>0)||t>Date.now()+6e5)return null;return{v:String(m.v).slice(0,12),now:ok[m.now]?m.now:'',r:r,t:t}}
function open(){on=false;try{w=new WebSocket(C.url.replace(/^http/,'ws').replace(/\/+$/,'')+'/realtime/v1/websocket?apikey='+encodeURIComponent(C.anonKey)+'&vsn=1.0.0')}catch(e){setTimeout(open,15000);return}
 w.onopen=function(){ref=1;w.send(JSON.stringify({topic:topic,event:'phx_join',ref:'1',join_ref:'1',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}}}))};
 w.onmessage=function(e){var m;try{m=JSON.parse(e.data)}catch(x){return}if(m.event==='phx_reply'&&m.ref==='1'&&m.payload&&m.payload.status==='ok'&&!on){on=true;wait=1500;if(up)up()}else if(m.event==='broadcast'&&m.topic===topic){var c=clean(m.payload&&m.payload.payload);if(c)got(c)}else if(m.event==='phx_close'||m.event==='phx_error')w.close()};
 w.onclose=function(){on=false;clearInterval(beat);setTimeout(open,wait);wait=Math.min(30000,wait*2)};
 clearInterval(beat);beat=setInterval(function(){put('heartbeat',{},'phoenix')},25000)}
open();return{send:function(m){if(on)put('broadcast',{type:'broadcast',event:'s',payload:m})}}};
