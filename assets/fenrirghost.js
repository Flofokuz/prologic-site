/* Fenrir Ghost (/fenrirghost/): the sealed dev log between Flofokuz and Leon (Alpha Wolf).
   Everything happens in this browser. The passphrase and the notes are never sent or saved by this file:
   no storage, no cookies, and the only request it makes is to read /fenrirghost/log.json.

   log.json is a list of { "date": ISO time in UTC, "sealed": base64 text }.
   "sealed" unpacks to: 16 bytes salt + 12 bytes IV + the AES-256-GCM ciphertext with its 16-byte tag on the end.
   Key: PBKDF2, HMAC-SHA-256, 600,000 rounds, 32 bytes. Inside is JSON: { "from": who, "note": text }.
   Change any of this and the notes already in the log, and Leon's crawler, stop matching. */
(function(){
  "use strict";
  var LOG="/fenrirghost/log.json", ROUNDS=600000, SALT=16, IV=12, TAG=16, MIN_PASS=16;
  var $=function(id){return document.getElementById(id);};
  var enc=new TextEncoder(), dec=new TextDecoder("utf-8",{fatal:true});
  var subtle=window.crypto&&window.crypto.subtle;

  function b64(bytes){var s=""; for(var i=0;i<bytes.length;i++) s+=String.fromCharCode(bytes[i]); return btoa(s);}
  function unb64(text){var s=atob(text), out=new Uint8Array(s.length); for(var i=0;i<s.length;i++) out[i]=s.charCodeAt(i); return out;}
  function say(el,text,kind){el.textContent=text; el.className="fg-msg"+(kind?" "+kind:"");}

  async function makeKey(pass,salt){
    var base=await subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);
    return subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:salt,iterations:ROUNDS},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  /* Notes sealed with the same passphrase share a salt, so opening a long log makes the slow key once, not once a note. */
  function keyring(pass){
    var made={};
    return function(salt){var id=b64(salt); return made[id]||(made[id]=makeKey(pass,salt));};
  }

  async function readLog(){
    var r=await fetch(LOG,{cache:"no-store"});
    if(!r.ok) throw new Error("We couldn't load the log file. Check your connection and try again.");
    var list; try{list=await r.json();}catch(e){list=null;}
    if(!Array.isArray(list)) throw new Error("The log file has a typo in it, most likely a missing or extra comma. Fix log.json on GitHub, then try again.");
    return list;
  }
  /* Gives back {from,note}, or null when this passphrase doesn't open it (or the entry is damaged). */
  async function open(entry,getKey){
    try{
      var raw=unb64(entry.sealed);
      if(raw.length<=SALT+IV+TAG) return null;
      var key=await getKey(raw.slice(0,SALT));
      var plain=await subtle.decrypt({name:"AES-GCM",iv:raw.slice(SALT,SALT+IV)},key,raw.slice(SALT+IV));
      var m=JSON.parse(dec.decode(plain));
      return {from:String(m.from),note:String(m.note)};
    }catch(e){return null;}
  }
  function when(e){var t=Date.parse(e&&e.date); return isNaN(t)?-Infinity:t;}
  function newestFirst(list){return list.slice().sort(function(a,b){var x=when(a),y=when(b); return x===y?0:(y>x?1:-1);});}
  function niceDate(e){
    var t=when(e); if(t===-Infinity) return "No date";
    return new Date(t).toLocaleString(undefined,{dateStyle:"full",timeStyle:"short"});
  }

  /* ---- Unlock ---- */
  function lock(){
    $("fgLog").textContent=""; $("fgLock").hidden=true; $("fgPass").value="";
  }
  async function unlock(ev){
    ev.preventDefault();
    var msg=$("fgUnlockMsg"), go=$("fgUnlockGo"), pass=$("fgPass").value;
    if(!pass){say(msg,"Type the passphrase first.","bad"); $("fgPass").focus(); return;}
    go.disabled=true; $("fgLog").textContent=""; $("fgLock").hidden=true; say(msg,"Opening the log\u2026");
    try{
      var list=newestFirst(await readLog());
      if(!list.length){lock(); say(msg,"The log is empty. Seal the first note below."); return;}
      var getKey=keyring(pass), shown=0;
      for(var i=0;i<list.length;i++){
        var m=await open(list[i],getKey); if(!m) continue;
        shown++;
        var li=document.createElement("li"), h=document.createElement("h3"), t=document.createElement("time"), p=document.createElement("p");
        li.className="card fg-note"; h.textContent=m.from; t.textContent=niceDate(list[i]);
        if(when(list[i])!==-Infinity) t.dateTime=new Date(when(list[i])).toISOString();
        p.textContent=m.note; li.append(h,t,p); $("fgLog").append(li);
      }
      if(!shown){say(msg,"That passphrase doesn't open any notes. Check the spelling, capitals and spaces.","bad"); return;}
      var left=list.length-shown;
      $("fgPass").value=""; $("fgLock").hidden=false;
      say(msg,shown+(shown===1?" note":" notes")+" open, newest first."+(left?" "+left+" stayed shut: sealed with another passphrase, or damaged.":""),"good");
    }catch(e){say(msg,e.message||"Something went wrong. Try again.","bad");}
    finally{go.disabled=false;}
  }

  /* ---- Seal ---- */
  async function seal(ev){
    ev.preventDefault();
    var msg=$("fgSealMsg"), go=$("fgSealGo"), out=$("fgOut"), pass=$("fgSealPass").value, note=$("fgNote").value.trim();
    $("fgResult").hidden=true; out.value="";
    if(!note){say(msg,"Write the note first.","bad"); $("fgNote").focus(); return;}
    if(pass.length<MIN_PASS){say(msg,"Use the full passphrase, "+MIN_PASS+" characters or more.","bad"); $("fgSealPass").focus(); return;}
    go.disabled=true; say(msg,"Sealing\u2026");
    try{
      var list=newestFirst(await readLog()), getKey=keyring(pass), salt=null;
      for(var i=0;i<list.length&&!salt;i++){
        if(await open(list[i],getKey)) salt=unb64(list[i].sealed).slice(0,SALT);
        else if(i>=4) break; /* a few tries is enough to tell */
      }
      var strange=list.length>0&&!salt;
      if(!salt) salt=crypto.getRandomValues(new Uint8Array(SALT));
      var iv=crypto.getRandomValues(new Uint8Array(IV)), key=await getKey(salt);
      var body=new Uint8Array(await subtle.encrypt({name:"AES-GCM",iv:iv},key,enc.encode(JSON.stringify({from:$("fgFrom").value,note:note}))));
      var all=new Uint8Array(SALT+IV+body.length); all.set(salt,0); all.set(iv,SALT); all.set(body,SALT+IV);
      var entry={date:new Date().toISOString().replace(/\.\d+Z$/,"Z"),sealed:b64(all)};
      out.value=JSON.stringify(entry)+(list.length?",":"");
      $("fgResult").hidden=false; $("fgSealPass").value="";
      if(strange) say(msg,"Sealed, but this passphrase doesn't open the latest notes in the log. If you didn't mean to change it, check it and seal again.","bad");
      else say(msg,"Sealed. Copy the entry below into the log file.","good");
    }catch(e){say(msg,e.message||"Something went wrong. Try again.","bad");}
    finally{go.disabled=false;}
  }
  async function copy(){
    var out=$("fgOut");
    try{await navigator.clipboard.writeText(out.value); say($("fgSealMsg"),"Copied.","good");}
    catch(e){out.focus(); out.select(); say($("fgSealMsg"),"Your browser blocked the copy. The entry is selected: press Ctrl+C, or Command+C on a Mac.");}
  }

  function showToggle(box,field){$(box).addEventListener("change",function(){$(field).type=this.checked?"text":"password";});}

  if(!subtle){
    say($("fgUnlockMsg"),"This browser can't do the encryption here. Open the page over https in an up-to-date browser.","bad");
    return;
  }
  $("fgUnlock").addEventListener("submit",unlock);
  $("fgSeal").addEventListener("submit",seal);
  $("fgLock").addEventListener("click",function(){lock(); say($("fgUnlockMsg"),"Locked."); $("fgPass").focus();});
  $("fgCopy").addEventListener("click",copy);
  showToggle("fgShow","fgPass"); showToggle("fgSealShow","fgSealPass");
  $("fgUnlockGo").disabled=false; $("fgSealGo").disabled=false;
  /* Coming back with the Back button shouldn't bring an open log back with it. */
  window.addEventListener("pagehide",function(){lock(); $("fgSealPass").value=""; say($("fgUnlockMsg"),"");});
})();
