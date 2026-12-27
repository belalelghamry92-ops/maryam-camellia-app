(function(){
  var frame=document.getElementById('game');
  var load=document.getElementById('load');
  function showLoad(on){ if(load) load.hidden=!on; }
  function openGame(path){
    document.body.classList.add('playing');
    frame.removeAttribute('srcdoc');
    showLoad(true);
    function fromCache(){
      if(!('caches' in window))return Promise.reject();
      return caches.match(path).then(function(hit){
        if(!hit)throw new Error('miss');
        return hit.text().then(function(t){frame.srcdoc=t;});
      });
    }
    function fromNet(){
      return fetch(path,{cache:'no-store'}).then(function(r){
        if(!r||!r.ok)throw new Error('bad');
        return r.clone().text().then(function(t){frame.srcdoc=t;});
      });
    }
    var online=navigator.onLine!==false;
    (online?fromNet().catch(fromCache):fromCache().catch(fromNet))
      .catch(function(){frame.src=path;});
  }
  function closeGame(){
    document.body.classList.remove('playing');
    frame.removeAttribute('srcdoc');
    frame.removeAttribute('src');
    showLoad(false);
  }
  frame.addEventListener('load',function(){showLoad(false);});
  function route(){
    var h=location.hash;
    if(h==='#camellia')openGame('camellia.html');
    else if(h==='#maryam')openGame('maryam.html');
    else if(h==='#cards')openGame('cards.html');
    else closeGame();
  }
  Array.prototype.forEach.call(document.querySelectorAll('a.card'),function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      history.pushState({g:a.getAttribute('href')},'',a.getAttribute('href'));
      route();
    });
  });
  window.addEventListener('popstate',route);
  route();
  if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){});}
  var btn=document.getElementById('install'),def=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();def=e;btn.hidden=false;});
  btn.addEventListener('click',function(){if(!def)return;def.prompt();def=null;btn.hidden=true;});
  window.addEventListener('appinstalled',function(){btn.hidden=true;});
  var net=document.getElementById('net');
  function upd(){var off=!navigator.onLine;net.textContent=off?'شغّالة من غير نت ✓':'';net.classList.toggle('on',off);}
  window.addEventListener('online',upd);window.addEventListener('offline',upd);upd();
})();
