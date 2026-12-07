// Service worker: เก็บไฟล์ทั้งหมดไว้ในเครื่อง เพื่อให้เล่นได้แม้ไม่มีอินเทอร์เน็ต
// เมื่อแก้คำถามหรือหน้าเกม ให้เปลี่ยนเลขเวอร์ชันด้านล่าง เครื่องผู้เล่นจะโหลดของใหม่อัตโนมัติ
const VERSION = 'p2-quest-v1';
const FILES = [
  './', './index.html', './questions.json', './manifest.webmanifest', './fonts/fonts.css',
  './fonts/sarabun-thai-400-normal.woff2', './fonts/sarabun-thai-600-normal.woff2', './fonts/sarabun-thai-800-normal.woff2',
  './fonts/sarabun-latin-400-normal.woff2', './fonts/sarabun-latin-600-normal.woff2', './fonts/sarabun-latin-800-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// หน้าเว็บและคำถาม: ลองโหลดของใหม่ก่อน ถ้าออฟไลน์ใช้ของในเครื่อง / ไฟล์อื่น: ใช้ของในเครื่องก่อน
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || req.url.endsWith('questions.json');
  if (fresh) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});
