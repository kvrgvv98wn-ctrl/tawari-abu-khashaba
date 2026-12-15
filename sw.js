/* طوارئ PWA service worker — offline app shell; Supabase data handled by app cache */
var CACHE = "tawari-pwa-v2";
var SHELL = ["./index.html","./app.webmanifest"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);})
    .then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k!==CACHE) return caches.delete(k); }));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch", function(e){
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return; // Supabase/WhatsApp: network
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put("./index.html",copy);});
      return res;
    }).catch(function(){ return caches.match("./index.html"); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    var net = fetch(e.request).then(function(res){
      if (res.ok) { var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy);}); }
      return res;
    }).catch(function(){ return hit; });
    return hit || net;
  }));
});
