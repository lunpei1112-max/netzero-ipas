// 淨零碳的試煉之路 service worker：只把 App 本身存在使用者自己的裝置上，讓它可離線開啟；不收集、不上傳任何資料。
var VER='ipas-pwa-v0.30';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VER).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('ipas-pwa-')===0&&k!==VER}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin||u.searchParams.has('upd'))return;
  // 網頁本體：有網路就取最新版（確保版本更新立即生效），沒網路才用已存的版本
  e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){
    if(res&&res.ok){var cp=res.clone();caches.open(VER).then(function(c){c.put(r,cp)})}
    return res;
  }).catch(function(){
    return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('./index.html')});
  }));
});
