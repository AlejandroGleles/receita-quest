import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/** Gera sw.js com a lista de todos os arquivos do build, para funcionar offline. */
function offline(): Plugin {
  return {
    name: 'offline-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', ...Object.keys(bundle), ...readdirSync('public')].filter((f) => f !== 'sw.js')
      const hashes = Object.values(bundle).map((c) => (c.type === 'chunk' ? c.code : String(c.source))).join('')
      const version = createHash('sha256').update(files.join() + hashes).digest('hex').slice(0, 12)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE='rq-${version}';const FILES=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rq-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true,cacheName:CACHE}).then(r=>r||fetch(e.request)))});`,
      })
    },
  }
}

export default defineConfig({ base: '/receita-quest/', plugins: [react(), offline()] })
