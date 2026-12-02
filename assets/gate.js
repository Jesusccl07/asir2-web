/* Puerta de acceso de la web. Cada página la carga la primera: si no hay sesión, tapa el contenido y pide usuario y contraseña.
   Las cuentas las crea el administrador aquí abajo. Solo se guardan hashes salados (PBKDF2-SHA256), nunca contraseñas en claro.
   IMPORTANTE: es una puerta en el navegador, no seguridad real: GitHub Pages es estático y el repositorio es público.
   Las cuentas con first:true obligan a elegir contraseña propia en el primer acceso; la nueva se guarda en Firestore
   (colección cuentas-ranking, que ya permiten las reglas de «*ranking») para que valga desde cualquier dispositivo. */
(function(){
  var USERS={
    clement:{name:'CLEMENT',iter:150000,salt:'768baa1a5ab74e537942f1061c691812',hash:'34996734c6c31d386412e631b6231710b8f013ae674d8f45a07b61e1050d9b06'},
    abraham:{name:'ABRAHAM',iter:150000,salt:'d3ef6e4d8bbc608974dd728fc152b40d',hash:'93fc6f78b8315a3454cc1e74cfdc4c6f3d926c6358f62c74ae9d7807d21585c3',first:true},
    froi:{name:'FROI',iter:150000,salt:'c773f7f7702cef63b64027907e8c0c41',hash:'712cb98f325e813c4e97cd328bf3b68a01fba62dc78e9cd98706ccf161bc93ff',first:true}
  };
  window.ASIR_USER_LIST=Object.keys(USERS).map(function(k){return{id:k,name:USERS[k].name}});
  var AV={froi:'froi.jpg'};
  var SES='asir.session',OVR='asir.auth.',COL='cuentas-ranking',DAYS=30;
  var self=document.currentScript,base=self&&self.src?self.src.replace(/[^/]*$/,''):'assets/';
  function rd(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
  function addOut(){
    if(document.getElementById('gate-out'))return;
    var b=document.createElement('button');b.id='gate-out';b.type='button';var av=AV[window.ASIR_USER.toLowerCase()];
    if(av){var im=document.createElement('img');im.src=base+'avatars/'+av;im.alt='';im.className='gav';b.appendChild(im)}
    b.appendChild(document.createTextNode('Salir · '+window.ASIR_USER));
    b.onclick=function(){try{localStorage.removeItem(SES)}catch(e){}location.reload()};
    document.body.appendChild(b);
  }
  var CSS='#gate-out{position:fixed;right:12px;bottom:12px;z-index:2147482000;padding:7px 12px;border-radius:999px;border:1px solid #ffffff2a;background:#0d0f1ccc;color:#cfd3ea;font:600 12px "Segoe UI",system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);opacity:.75;transition:opacity .2s}#gate-out:hover{opacity:1}#gate-out{display:flex;align-items:center;gap:8px}#gate-out .gav{width:26px;height:26px;border-radius:50%;object-fit:cover;border:1px solid #ffffff55}';
  var ses=rd(SES);
  if(ses&&ses.exp>Date.now()&&USERS[ses.u]){
    window.ASIR_USER=USERS[ses.u].name;window.ASIR_USER_ID=ses.u;
    var s0=document.createElement('style');s0.textContent=CSS;document.head.appendChild(s0);
    ready(addOut);
    /* nombre fijo = cuenta; foto de la cuenta junto a su nombre en cualquier ranking */
    function decorate(){
      ['nick','alias'].forEach(function(i){var e=document.getElementById(i);if(e&&e.value!==window.ASIR_USER){e.value=window.ASIR_USER;e.readOnly=true;e.title='Tu nombre es el de tu cuenta'}});
      Array.prototype.forEach.call(document.querySelectorAll('table.rank td,[id*="ank"] td,[id*="ank"] li,.nm'),function(el){
        if(el.querySelector('.gav'))return;
        var t=(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.nodeValue:el.textContent||'').trim().toLowerCase().replace(/\s*\(.*$/,'');
        if(!AV[t])return;
        var im=document.createElement('img');im.src=base+'avatars/'+AV[t];im.alt='';im.className='gav';
        im.style.cssText='width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:7px;border:1px solid #8884';
        el.insertBefore(im,el.firstChild);
      });
    }
    ready(function(){decorate();var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(decorate,60)}).observe(document.body,{childList:true,subtree:true,characterData:true})});
    return;
  }

  /* sin sesión: se oculta todo hasta entrar */
  var st=document.createElement('style');
  st.textContent='html.gated{overflow:hidden!important}html.gated body>*:not(#gate){display:none!important}'+
    '#gate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:radial-gradient(1000px 600px at 50% -10%,#1a1d4a,transparent 70%),#07080f;color:#f2f3fa;font:16px/1.5 "Segoe UI",system-ui,sans-serif}'+
    '#gate form{width:min(380px,100%);padding:30px;border-radius:26px;border:1px solid #ffffff1f;background:#ffffff0d;backdrop-filter:blur(10px);box-shadow:0 30px 80px #000a}'+
    '#gate .lg{width:54px;height:54px;border-radius:16px;margin:0 auto 14px;display:grid;place-items:center;background:linear-gradient(135deg,#6a48d6,#0a84ff);box-shadow:0 10px 28px #7c7bff55}'+
    '#gate .lg svg{width:30px;height:30px;color:#fff}#gate h1{margin:0;text-align:center;font-size:24px;letter-spacing:-.5px}'+
    '#gate p{margin:6px 0 18px;text-align:center;color:#9aa0b8;font-size:14px}'+
    '#gate label{display:block;margin:12px 0 6px;font-size:12px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:#9aa0b8}'+
    '#gate input{width:100%;padding:13px 15px;border-radius:13px;border:1px solid #ffffff22;background:#ffffff0c;color:#f2f3fa;font:inherit;outline:none}'+
    '#gate input:focus{border-color:#7c7bff;box-shadow:0 0 0 3px #7c7bff35}'+
    '#gate button{width:100%;margin-top:20px;padding:14px;border:0;border-radius:14px;background:linear-gradient(135deg,#7c7bff,#4f8cff);color:#fff;font:800 15px inherit;cursor:pointer}'+
    '#gate button:disabled{opacity:.55;cursor:wait}#gate .er{min-height:20px;margin:12px 0 0;text-align:center;color:#ff6b62;font-weight:600;font-size:14px}';
  document.head.appendChild(st);
  document.documentElement.classList.add('gated');
  ready(showLogin);

  /* ---- criptografía ---- */
  function bytes(hex){var a=new Uint8Array(hex.length/2);for(var i=0;i<a.length;i++)a[i]=parseInt(hex.substr(i*2,2),16);return a}
  function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
  function derive(pw,salt,iter){
    if(!window.crypto||!crypto.subtle)return Promise.reject(new Error('https'));
    return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){
      return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:iter},k,256)}).then(hex);
  }
  function same(a,b){if(a.length!==b.length)return false;var d=0;for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}

  /* ---- Firestore (REST) para las contraseñas cambiadas ---- */
  function cfg(){
    return new Promise(function(res){
      var c=(window.ASIR_CONFIG||{}).firebase;if(c)return res(c);
      var s=document.createElement('script');s.src=base+'config.js';
      s.onload=function(){res((window.ASIR_CONFIG||{}).firebase||null)};s.onerror=function(){res(null)};document.head.appendChild(s);
    });
  }
  function docUrl(c,u){return 'https://firestore.googleapis.com/v1/projects/'+c.projectId+'/databases/(default)/documents/'+COL+'/'+u+'?key='+c.apiKey}
  function remoteGet(u){
    return cfg().then(function(c){
      if(!c)return{ok:false};
      return fetch(docUrl(c,u)).then(function(r){
        if(r.status===404)return{ok:true,doc:null};
        if(!r.ok)return{ok:false};
        return r.json().then(function(j){var f=j.fields||{};
          return{ok:true,doc:{salt:f.salt&&f.salt.stringValue,hash:f.hash&&f.hash.stringValue,iter:f.iter?+f.iter.integerValue:150000}}});
      }).catch(function(){return{ok:false}});
    });
  }
  function remoteSet(u,o){
    return cfg().then(function(c){
      if(!c)throw new Error('sin-config');
      return fetch(docUrl(c,u),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{
        salt:{stringValue:o.salt},hash:{stringValue:o.hash},iter:{integerValue:String(o.iter)},t:{integerValue:String(Date.now())}}})
      }).then(function(r){if(!r.ok)throw new Error('http-'+r.status)});
    });
  }
  /* cuenta vigente: la contraseña cambiada (nube o este navegador) manda sobre la inicial */
  function account(u){
    var def=USERS[u];
    return remoteGet(u).then(function(r){
      if(r.ok&&r.doc&&r.doc.hash){wr(OVR+u,r.doc);return{a:r.doc,initial:false}}
      if(r.ok)return{a:def,initial:true};
      var loc=rd(OVR+u);return loc&&loc.hash?{a:loc,initial:false}:{a:def,initial:true};
    });
  }

  /* ---- pantallas ---- */
  var fails=0,lockUntil=0;
  function card(inner){
    var g=document.getElementById('gate');if(!g){g=document.createElement('div');g.id='gate';document.body.appendChild(g)}
    g.innerHTML='<form autocomplete="on" novalidate><div class="lg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/></svg></div>'+inner+'</form>';
    return g.firstChild;
  }
  function enter(u){wr(SES,{u:u,exp:Date.now()+DAYS*864e5});location.reload()}
  function showLogin(){
    var f=card('<h1>ASIR 2</h1><p>Acceso solo para cuentas autorizadas</p>'+
      '<label for="gU">Usuario</label><input id="gU" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required>'+
      '<label for="gP">Contraseña</label><input id="gP" name="password" type="password" autocomplete="current-password" required>'+
      '<button type="submit" id="gB">Entrar</button><p class="er" id="gE" role="alert"></p>');
    var U=f.querySelector('#gU'),P=f.querySelector('#gP'),B=f.querySelector('#gB'),E=f.querySelector('#gE');
    U.focus();
    f.onsubmit=function(ev){
      ev.preventDefault();
      var wait=Math.ceil((lockUntil-Date.now())/1000);if(wait>0){E.textContent='Espera '+wait+' s antes de volver a intentarlo.';return}
      var u=U.value.trim().toLowerCase(),pw=P.value;
      if(!u||!pw){E.textContent='Escribe usuario y contraseña.';return}
      B.disabled=true;E.textContent='';
      var known=!!USERS[u];
      var acc=known?account(u):Promise.resolve({a:USERS.clement,initial:true});
      acc.then(function(r){
        return derive(pw,r.a.salt,r.a.iter||150000).then(function(h){
          if(known&&same(h,r.a.hash)){
            if(USERS[u].first&&r.initial)return changePw(u);
            return enter(u);
          }
          fails++;if(fails>=3)lockUntil=Date.now()+Math.min(60,(fails-2)*5)*1000;
          E.textContent='Usuario o contraseña incorrectos.';B.disabled=false;P.value='';P.focus();
        });
      }).catch(function(e){
        E.textContent=e&&e.message==='https'?'Abre la web con https:// para poder entrar.':'No se pudo comprobar. Inténtalo de nuevo.';B.disabled=false;
      });
    };
  }
  function changePw(u){
    var f=card('<h1>Hola, '+USERS[u].name+'</h1><p>Es tu primer acceso: elige tu propia contraseña (mínimo 6 caracteres). La recordaré para la próxima vez.</p>'+
      '<label for="gN">Nueva contraseña</label><input id="gN" type="password" autocomplete="new-password" required>'+
      '<label for="gR">Repítela</label><input id="gR" type="password" autocomplete="new-password" required>'+
      '<button type="submit" id="gB">Guardar y entrar</button><p class="er" id="gE" role="alert"></p>');
    var N=f.querySelector('#gN'),R=f.querySelector('#gR'),B=f.querySelector('#gB'),E=f.querySelector('#gE');N.focus();
    f.onsubmit=function(ev){
      ev.preventDefault();var a=N.value,b=R.value;
      if(a.length<6){E.textContent='Mínimo 6 caracteres.';return}
      if(a!==b){E.textContent='Las dos contraseñas no coinciden.';return}
      B.disabled=true;E.textContent='';
      var salt=hex(crypto.getRandomValues(new Uint8Array(16))),iter=150000;
      derive(a,salt,iter).then(function(h){
        var o={salt:salt,hash:h,iter:iter};
        return remoteSet(u,o).then(function(){wr(OVR+u,o);enter(u)});
      }).catch(function(){E.textContent='No se pudo guardar la contraseña. Revisa la conexión e inténtalo otra vez.';B.disabled=false});
    };
  }
})();
