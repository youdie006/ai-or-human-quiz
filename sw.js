// Offline cache: the booth Wi-Fi may drop, so every file is stored on first visit.
const CACHE = 'quiz-be39cd477c';
const FILES = ["./", "index.html", "quiz.js", "manifest.webmanifest", "img/char_kid.webp", "img/char_kid_hell.webp", "img/char_robot.webp", "img/char_robot_hell.webp", "img/cover.webp", "img/h_ai_cat.webp", "img/h_ai_hanriver.webp", "img/h_ai_jeju.webp", "img/h_ai_kiddrawing.webp", "img/h_ai_pigeons.webp", "img/h_ai_sink.webp", "img/h_ai_store.webp", "img/h_ai_subway.webp", "img/h_ai_watercolor.webp", "img/h_hu_alice.webp", "img/h_hu_biolum.webp", "img/h_hu_mammatus.webp", "img/h_hu_nasirmosque.webp", "img/h_hu_ninthwave.webp", "img/h_hu_prismatic.webp", "img/h_hu_rainbowmtn.webp", "img/h_hu_sierra.webp", "img/h_hu_spiral.webp", "img/hp_ai_fox.webp", "img/hp_ai_fruitbowl.webp", "img/hp_ai_hummingbird.webp", "img/hp_ai_jellyfish.webp", "img/hp_ai_lighthouse.webp", "img/hp_ai_pagoda.webp", "img/hp_hu_fox.webp", "img/hp_hu_fruitbowl.webp", "img/hp_hu_hummingbird.webp", "img/hp_hu_jellyfish.webp", "img/hp_hu_lighthouse.webp", "img/hp_hu_pagoda.webp", "img/icon.png", "img/q2_ai_cafe.webp", "img/q4_ai_food.webp", "img/q6_ai_cat.webp", "img/q6_human_cat.webp", "img/q7_ai_snow.webp", "img/q7_human_snow.webp", "img/q8_ai_photo.webp", "img/q9_human_lightpillars.webp", "img/s2q2_ai_hanok.webp", "img/s2q4_ai_tteokbokki.webp", "img/s2q6_ai_art.webp", "img/s2q6_human_art.webp", "img/s2q7_ai_photo.webp", "img/s2q7_human_photo.webp", "img/s2q8_ai_subway.webp", "img/s2q9_human_wow.webp", "img/s3q2_ai_poster.webp", "img/s3q4_ai_bibimbap.webp", "img/s3q6_ai_art.webp", "img/s3q6_human_art.webp", "img/s3q7_ai_photo.webp", "img/s3q7_human_photo.webp", "img/s3q8_ai_desk.webp", "img/s3q9_human_wow.webp", "img/s4q2_ai_fairytale.webp", "img/s4q4_ai_cake.webp", "img/s4q6_ai_art.webp", "img/s4q6_human_art.webp", "img/s4q7_ai_photo.webp", "img/s4q7_human_photo.webp", "img/s4q8_ai_busstop.webp", "img/s4q9_human_wow.webp", "img/s5q2_ai_fantasy.webp", "img/s5q4_ai_samgyeopsal.webp", "img/s5q6_ai_art.webp", "img/s5q6_human_art.webp", "img/s5q7_ai_photo.webp", "img/s5q7_human_photo.webp", "img/s5q8_ai_playground.webp", "img/s5q9_human_wow.webp"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // The page itself: network first so a redeploy shows up, cache when offline.
  // The page and the question data: network first so a redeploy shows up at once
  // (an old cached quiz.js next to a new page left hell mode without its questions).
  if (e.request.mode === 'navigate' || new URL(e.request.url).pathname.endsWith('/quiz.js')) {
    const key = e.request.mode === 'navigate' ? 'index.html' : 'quiz.js';
    e.respondWith(fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(key, copy));
      return res;
    }).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    // Fonts come from a CDN; keep a copy so text still renders offline.
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return res;
  })));
});
