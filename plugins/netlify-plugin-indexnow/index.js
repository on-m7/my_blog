// Publicar com sucesso tem prioridade sobre notificar os buscadores.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { setTimeout: wait } = require('node:timers/promises')
const origin = 'https://m7.blog.br'
const endpoint = 'https://api.indexnow.org/indexnow'
const manifest = 'indexnow.json'
const production = () => process.env.CONTEXT === 'production' &&
  process.env.BRANCH === 'main' && process.env.NETLIFY === 'true' &&
  !!process.env.DEPLOY_ID && process.env.NETLIFY_LOCAL !== 'true'

function validRoute(route) {
  return /^\/(?:[a-zA-Z0-9_~%-][a-zA-Z0-9_.~%-]*\/)*$/.test(route) &&
    new URL(route, origin).pathname === route
}

// Apenas as páginas nos sitemaps do Hugo. Mudanças globais de CSS ou do menu
// não devem produzir um aviso para cada artigo.
function inventory(dir) {
  const pages = {}
  for (const lang of ['pt', 'en']) {
    const xml = fs.readFileSync(path.join(dir, lang, 'sitemap.xml'), 'utf8')
    if (!xml.includes('<urlset')) throw Error('Sitemap ausente ou inválido')
    for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const { origin: site, pathname: route } = new URL(loc)
      if (site !== origin || !validRoute(route)) throw Error('URL inesperada no sitemap')
      const html = fs.readFileSync(path.join(dir, route, 'index.html'), 'utf8')
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
      if (!main || /<meta\b[^>]*noindex/i.test(html)) throw Error('HTML inválido ou privado')
      pages[route] = createHash('sha256').update(main[1]).digest('hex')
    }
    if (!pages[lang === 'pt' ? '/' : '/en/']) throw Error('Sitemap incompleto')
  }
  return pages
}

async function readLive(name) {
  return fetch(origin + '/' + name, {
    headers: { 'Cache-Control': 'no-cache' }, redirect: 'error',
    signal: AbortSignal.timeout(6000)
  })
}

async function prepare(dir) {
  const pages = inventory(dir)
  const res = await readLive(manifest)
  let previous = {}
  if (res.ok) {
    previous = (await res.json()).pages
    if (!previous?.['/'] || !previous['/en/']) throw Error('Histórico inválido')
  } else if (res.status !== 404) {
    throw Error('Falha ao consultar histórico: HTTP ' + res.status)
  }
  const changes = new Set([...Object.keys(previous), ...Object.keys(pages)])
  const routes = [...changes].filter(p => validRoute(p) && previous[p] !== pages[p])
  fs.writeFileSync(path.join(dir, manifest), JSON.stringify({pages, routes}))
  console.log('[IndexNow] URLs alteradas:', routes.length)
}

async function notify(dir) {
  const file = path.join(dir, manifest)
  if (!fs.existsSync(file)) return
  const data = fs.readFileSync(file, 'utf8')
  const { routes } = JSON.parse(data)
  if (!routes.length) return
  const keys = fs.readdirSync(dir).filter(name => /^[a-f0-9]{32}\.txt$/.test(name))
  if (keys.length !== 1) throw Error('Arquivo de chave ausente ou ambíguo')
  const key = keys[0].slice(0, -4)
  // Aguardar a versão correta no domínio canônico, inclusive na primeira publicação.
  let ready = false
  for (const delay of [0, 1500, 4000]) {
    if (delay) await wait(delay)
    const live = await readLive(manifest)
    if (live.ok && (await live.text()) === data) { ready = true; break }
  }
  if (!ready) throw Error('O domínio ainda não serve esta versão')
  const proof = await readLive(keys[0])
  if (!proof.ok || (await proof.text()).trim() !== key) throw Error('Chave pública inválida')
  for (let i = 0; i < routes.length; i += 10000) {
    const urlList = routes.slice(i, i + 10000).map(route => origin + route)
    const result = await fetch(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(origin).hostname, key, urlList })
    })
    if (![200, 202].includes(result.status)) throw Error('API HTTP ' + result.status)
    console.log('[IndexNow] HTTP', result.status, 'URLs enviadas:', urlList.length)
  }
}

function guarded(handler) {
  return async ({ constants }) => {
    if (!production()) return
    try { await handler(constants.PUBLISH_DIR) }
    catch (e) { console.warn('[IndexNow] Aviso pendente:', e.message) }
  }
}
module.exports = { onPostBuild: guarded(prepare), onSuccess: guarded(notify) }
