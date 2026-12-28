// 淨零碳的試煉之路 service worker：只把 App 本身存在使用者自己的裝置上，讓它可離線開啟；不收集、不上傳任何資料。
var NUM='0.39';
var VER='ipas-pwa-v'+NUM;
var ASSETS=['./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
// 安裝：抓到版本相符的網頁才算成功；失敗就保留舊版，下次再試
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VER).then(function(c){
    return fetch('./',{cache:'reload'}).then(function(res){
      if(!res.ok)throw new Error('page '+res.status);
      return res.clone().text().then(function(t){
        if(t.indexOf("var APP_VER='"+NUM+"'")<0)throw new Error('old page');
        return c.put('./',res);
      });
    }).then(function(){return Promise.all(ASSETS.map(function(u){return c.add(u).catch(function(){})}))});
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('ipas-pwa-')===0&&k!==VER}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin||u.searchParams.has('upd'))return;
  if(r.mode==='navigate'){
    var net=function(){return fetch(u.href,{cache:'no-cache'}).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(VER).then(function(c){return c.put('./',cp)})}
      return res;
    })};
    var saved=function(){return caches.open(VER).then(function(c){return c.match('./')})};
    // 按「點此更新」（網址帶 ?v=）時抓最新；平常直接開手機裡存好的版本
    if(u.searchParams.has('v'))e.respondWith(net().catch(saved));
    else e.respondWith(saved().then(function(m){return m||net()}));
    return;
  }
  e.respondWith(caches.match(r).then(function(m){return m||fetch(r)}));
});
