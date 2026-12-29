import fs from 'node:fs';
import vm from 'node:vm';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { marked } from 'marked';
import { LINKS, CONTACT, SITE, APP } from './site.config.js';

const root = import.meta.dirname;

// content/gizlilik.md → gizlilik.html içindeki <!--gizlilik--> yerine; tablolar mobilde yatay kaysın.
function privacyHtml() {
  const md = fs.readFileSync(resolve(root, 'content/gizlilik.md'), 'utf8');
  return marked
    .parse(md)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
}

const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];
const dropAttr = (tag, name) => tag.replace(new RegExp(`\\s${name}="[^"]*"`), '');

// Google Drive paylaşım bağlantısı (…/file/d/<ID>/view veya ?id=<ID>) doğrudan indirme adresine çevrilir.
function driveDownload(url) {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/);
  return m ? `https://drive.usercontent.google.com/download?id=${m[1]}&export=download` : url;
}

function linkFor(key) {
  if (!(key in LINKS)) throw new Error(`site.config.js içinde LINKS.${key} yok`);
  return driveDownload(String(LINKS[key] || '').trim());
}

const PLATFORM_NAMES = { windows: 'Windows', android: 'Android', linux: 'Linux' };
function appText(key) {
  const files = APP.files || [];
  if (key === 'sizes')
    return files
      .map((f) => `${(f.platform === 'linux' ? (f.format === 'deb' ? 'Pardus (.deb)' : 'Linux (.AppImage)') : PLATFORM_NAMES[f.platform] || f.platform)} ${(f.bytes / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB${f.version ? ` (sürüm ${f.version})` : ''}`)
      .join('; ');
  return files.map((f) => `${f.sha256}  ${f.name}`).join('\n');
}

// index.html'deki bağlantıları site.config.js'den doldurur; böylece JavaScript çalışmadan da doğrudurlar.
//   <a data-link="web">…</a>                      adres varsa href (dış adreslerde yeni sekme) eklenir
//   adres boşsa                                    href'siz, aria-disabled ve data-soon ile "yakında" görünür;
//                                                  data-soon-label varsa içerik o yazıyla değişir
//   data-empty="hide"                             adres boşsa öğe tamamen kaldırılır
//   <!--if-empty:a,b-->…<!--/if-empty-->          listedeki adreslerin hepsi boşsa içerik kalır
//   <!--if-set:a-->…<!--/if-set-->                 listedeki adreslerden en az biri doluysa içerik kalır
function siteLinks() {
  return {
    name: 'kampusai-site-links',
    transformIndexHtml(html) {
      return html
        .replace(/<!--if-empty:([\w,]+)-->([\s\S]*?)<!--\/if-empty-->/g, (m, keys, body) =>
          keys.split(',').every((k) => !linkFor(k)) ? body : '',
        )
        .replace(/<!--if-set:([\w,]+)-->([\s\S]*?)<!--\/if-set-->/g, (m, keys, body) =>
          keys.split(',').some((k) => linkFor(k)) ? body : '',
        )
        .replace(/<a\b([^>]*\sdata-link="(\w+)"[^>]*)>([\s\S]*?)<\/a>/g, (m, attrs, key, inner) => {
          const url = linkFor(key);
          let tag = dropAttr(dropAttr(dropAttr(attrs, 'href'), 'target'), 'rel');
          if (url) {
            const external = /^https?:\/\//.test(url);
            tag = dropAttr(dropAttr(tag, 'data-soon-label'), 'data-empty');
            return `<a${tag} href="${escapeHtml(url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
          }
          if (attr(tag, 'data-empty') === 'hide') return '';
          const label = attr(tag, 'data-soon-label');
          tag = dropAttr(tag, 'data-soon-label');
          return `<a${tag} aria-disabled="true" data-soon>${label ? escapeHtml(label) : inner}</a>`;
        })
        // <a data-contact="email|instagram"></a>: CONTACT doluysa bağlantı olur, boşsa kaldırılır.
        .replace(/<a\b([^>]*\sdata-contact="(\w+)"[^>]*)><\/a>/g, (m, attrs, key) => {
          const value = String(CONTACT[key] || '').trim().replace(/^@/, '');
          if (!value) return '';
          if (key === 'email') return `<a${attrs} href="mailto:${escapeHtml(value)}">${escapeHtml(value)}</a>`;
          if (key === 'instagram') {
            const url = `https://www.instagram.com/${encodeURIComponent(value)}/`;
            return `<a${attrs} href="${url}" target="_blank" rel="noopener">Instagram @${escapeHtml(value)}</a>`;
          }
          throw new Error(`Bilinmeyen iletişim alanı: ${key}`);
        })
        // Paket boyutları ve SHA256 satırları site.config.js > APP'ten gelir.
        .replace(/\{\{app:(sizes|sums)\}\}/g, (m, key) => escapeHtml(appText(key)))
        .replace(/\{\{app:version\}\}/g, escapeHtml(APP.version))
        .replace(/\{\{app:date\}\}/g, new Date(APP.date + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }))
        .replace(/\{\{veri:(\w+)\}\}/g, (m, key) => readAppData().counts[key].toLocaleString('tr-TR'))
        .replace(/\{\{year\}\}/g, String(new Date().getFullYear()))
        .replace(/\{\{site:url\}\}/g, escapeHtml(SITE.url))
        .replace('<!--gizlilik-->', () => privacyHtml());
    },
  };
}

// Sitedeki 3B sahneler uygulamanın gerçek verisinden kurulur: konu listesi (konu kuleleri) ve 2025 taban
// puanları (tercih dağı). Dosyalar her derlemede ../js/data'dan yeniden üretilir, elle düzenlenmez.
const SUBJECTS = {
  matematik: ['Matematik', 0], fizik: ['Fizik', 1], kimya: ['Kimya', 1], biyoloji: ['Biyoloji', 1],
  edebiyat: ['Türk Dili ve Edebiyatı', 2], tarih: ['Tarih', 2], inkilap: ['İnkılap Tarihi', 2], cagdas: ['Çağdaş Tarih', 2],
  cografya: ['Coğrafya', 2], felsefe: ['Felsefe', 2], psikoloji: ['Psikoloji', 2], sosyoloji: ['Sosyoloji', 2],
  din: ['Din Kültürü', 2], ingilizce: ['İngilizce', 3],
};
function loadAppData(file) {
  const App = { data: {} };
  const ctx = { App };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(resolve(root, '../js/data', file), 'utf8'), ctx);
  return ctx.App.data;
}
let appData = null;
function readAppData() {
  if (appData) return appData;
  const index = loadAppData('content-index.js').contentIndex;
  const ids = Object.keys(SUBJECTS);
  const topics = [];
  for (const [key, value] of Object.entries(index)) {
    const [grade, subject] = key.split('/');
    const s = ids.indexOf(subject);
    if (s < 0) continue;
    for (const unit of value.u) for (const o of unit.outcomes) topics.push([Number(grade), s, `${unit.id}/${o.id}`, o.title.tr]);
  }
  const tercih = loadAppData('tercih-2025.js').tercih;
  // İkili biçim: 5 adet Uint16 sayaç (TYT, SAY, EA, SÖZ, DİL), ardından her türün artan sıralı taban puanları (×100).
  const byType = [[], [], [], [], []];
  for (const r of tercih.R) if (r[8]) byType[r[4]].push(r[8]);
  byType.forEach((a) => a.sort((a1, b1) => a1 - b1));
  const bin = Buffer.from(new Uint16Array([...byType.map((a) => a.length), ...byType.flat()]).buffer);
  appData = {
    topics: JSON.stringify({ s: ids.map((id) => [id, ...SUBJECTS[id]]), k: topics }),
    programs: bin,
    counts: { konu: topics.length, program: byType.flat().length, universite: tercih.U.length },
  };
  return appData;
}
function appDataFiles() {
  return {
    name: 'kampusai-site-app-data',
    configureServer(server) {
      server.middlewares.use('/data/konular.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(readAppData().topics);
      });
      server.middlewares.use('/data/programlar.bin', (req, res) => {
        res.setHeader('Content-Type', 'application/octet-stream');
        res.end(readAppData().programs);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'data/konular.json', source: readAppData().topics });
      this.emitFile({ type: 'asset', fileName: 'data/programlar.bin', source: readAppData().programs });
    },
  };
}

// robots.txt ve sitemap.xml yayın adresinden üretilir.
function seoFiles() {
  return {
    name: 'kampusai-site-seo',
    generateBundle() {
      const pages = ['', 'gizlilik.html'];
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${SITE.url}sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          pages.map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`).join('\n') +
          '\n</urlset>\n',
      });
    },
  };
}

// /surum.json: uygulamanın "yeni sürüm çıktı" kartı bunu okur (js/modules/update-notice.js).
// Başka adreslerden (Windows/Android uygulaması) okunabilmesi için public/_headers CORS izni verir.
function versionFile() {
  const https = (key) => (/^https:\/\//.test(linkFor(key)) ? linkFor(key) : '');
  const json = () =>
    JSON.stringify(
      {
        app: 'kampusai',
        version: APP.version,
        date: APP.date,
        notes: APP.notes || [],
        files: APP.files || [],
        downloads: { windows: https('windows'), android: https('android'), linux: https('linux'), web: SITE.url + 'uygulama/' },
        page: SITE.url + '#indir',
      },
      null,
      2,
    ) + '\n';
  if (!/^\d+\.\d+\.\d+$/.test(APP.version)) throw new Error('site.config.js APP.version x.y.z biçiminde olmalı');
  return {
    name: 'kampusai-site-version',
    configureServer(server) {
      server.middlewares.use('/surum.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(json());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'surum.json', source: json() });
    },
  };
}

export default defineConfig({
  // Göreli taban: site herhangi bir statik sunucuda, alt klasörde de çalışır.
  base: './',
  plugins: [siteLinks(), appDataFiles(), seoFiles(), versionFile()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        gizlilik: resolve(root, 'gizlilik.html'),
        notFound: resolve(root, '404.html'),
      },
    },
  },
});
