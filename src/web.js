/* ===== WEB BUILD ONLY: install button, offline cache, storage ===== */
window.WEB=(()=>{let ask=null;const app=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const again=()=>{const b=document.getElementById('inst');if(b)b.outerHTML=html()};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;again()});addEventListener('appinstalled',()=>{ask=null;again()});
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 const html=()=>app?'':`<div id="inst"><h2 class="mt" style="margin-top:26px">Put it on your Home Screen</h2><p class="soft" style="margin-top:6px">${ios?'In Safari, tap Share, then Add to Home Screen. The installed game may start with an empty notebook, so copy your save code below first.':'It opens full screen and plays with no signal, even at the lake.'+(ask?'':' Look for Install or Add to Home Screen in your browser’s menu.')}</p>${ask?'<button class="go mt" data-do="install">Install Reel Shady</button>':''}</div>`;
 return{html,install(){if(ask){ask.prompt();ask=null}}}})();
