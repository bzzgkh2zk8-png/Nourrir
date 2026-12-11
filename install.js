(function(){
  var KEY="mep.install.dismissed";
  var standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  if(standalone)return;
  try{var d=+localStorage.getItem(KEY)||0;if(Date.now()-d<7*864e5)return}catch(e){}
  var ua=navigator.userAgent;
  var ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var android=/Android/.test(ua);
  var deferred=null;
  addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;if(!box)show()});
  addEventListener("appinstalled",close);
  var box;
  function close(){if(box){box.remove();box=null}}
  function dismiss(){try{localStorage.setItem(KEY,Date.now())}catch(e){}close()}
  function show(){
    if(box)return;
    var steps;
    if(deferred) steps="";
    else if(ios) steps='<ol><li>Appuie sur <b>Partager</b> <span style="font-size:1.2em">⎙</span> (en bas de Safari)</li><li>Choisis <b>« Sur l\'écran d\'accueil »</b></li><li>Appuie sur <b>Ajouter</b></li></ol><p class="mi-n">Ça ne marche que dans <b>Safari</b>.</p>';
    else if(android) steps='<ol><li>Appuie sur le menu <b>⋮</b> de Chrome</li><li>Choisis <b>« Installer l\'application »</b></li></ol>';
    else return;
    box=document.createElement("div");
    box.setAttribute("role","dialog");box.setAttribute("aria-label","Installer l'appli");
    box.innerHTML='<style>.mi-b{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif}.mi-c{background:#1b1e1b;color:#f2f2ee;border:1px solid #D6FF3D;border-radius:18px 18px 0 0;max-width:460px;width:100%;padding:22px 20px calc(22px + env(safe-area-inset-bottom));box-sizing:border-box}.mi-c h2{margin:0 0 6px;font-size:20px}.mi-c p{margin:6px 0;opacity:.85;line-height:1.4}.mi-c ol{padding-left:20px;line-height:1.7}.mi-r{display:flex;gap:10px;margin-top:14px}.mi-r button{flex:1;padding:13px;border-radius:12px;font-size:16px;border:1px solid #555;background:transparent;color:inherit}.mi-r .mi-y{background:#D6FF3D;color:#111;border-color:#D6FF3D;font-weight:700}@media(min-width:600px){.mi-b{align-items:center}.mi-c{border-radius:18px}}</style><div class="mi-b"><div class="mi-c"><h2>📲 Installer Mise en place</h2><p>Ajoute l\'appli à ton écran d\'accueil : accès direct, plein écran, et ça marche aussi sans internet.</p>'+steps+'<div class="mi-r"><button class="mi-n2">Plus tard</button>'+(deferred?'<button class="mi-y">Installer</button>':'<button class="mi-y">Compris</button>')+'</div></div></div>';
    document.body.appendChild(box);
    box.querySelector(".mi-n2").onclick=dismiss;
    box.querySelector(".mi-y").onclick=function(){
      if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;close()})}
      else dismiss();
    };
  }
  addEventListener("load",function(){setTimeout(function(){if(ios||(android&&!deferred))show()},4000)});
})();
