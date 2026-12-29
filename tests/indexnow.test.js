const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const hooks = require('../plugins/netlify-plugin-indexnow')

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm7-check-'))
  t.after(() => fs.rmSync(dir, { recursive:true, force:true }))
  Object.assign(process.env, {NETLIFY:'true', CONTEXT:'production', BRANCH:'main', DEPLOY_ID:'local-test'})
  const key = 'b'.repeat(32)
  const host = 'https://m7.blog.br/'
  const requests = []
  const file = name => path.join(dir,name)
  const write = (name,value) => {
    fs.mkdirSync(path.dirname(file(name)), {recursive:true})
    fs.writeFileSync(file(name),value)
  }
  write(key+'.txt',key)
  const sitemap = (lang, paths) => write(lang+'/sitemap.xml', '<urlset>' +
    paths.map(p=>'<url><loc>'+host+p+'</loc></url>').join('')+'</urlset>')
  for (const [lang,prefix] of [['pt',''],['en','en/']]) {
    sitemap(lang,[prefix])
    write(prefix+'index.html','<main>home</main>')
  }
  write('posts/draft/index.html','<main>draft</main>')
  const old = global.fetch
  t.after(()=>{global.fetch=old})
  global.fetch = async (url,options) => {
    if (url === 'https://api.indexnow.org/indexnow') {
      assert.equal(options.method,'POST')
      requests.push(JSON.parse(options.body))
      return new Response('', { status:202 })
    }
    assert.ok(url.startsWith(host))
    const p=file(url.slice(host.length))
    return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('',{status:404})
  }
  const args = {constants:{PUBLISH_DIR:dir}}
  return {key, requests, file, write, sitemap, build:()=>hooks.onPostBuild(args), notify:()=>hooks.onSuccess(args)}
}

test('Somente produção na main, sem avisos durante o build ou em prévias', async t=>{
  const {build,notify,requests,file}=setup(t)
  for (const [context,branch] of [['deploy-preview','main'],['branch-deploy','dev'],['production','dev']]) {
    Object.assign(process.env,{CONTEXT:context,BRANCH:branch})
    await build()
    await notify()
  }
  assert.equal(fs.existsSync(file('indexnow.json')),false)
  assert.equal(requests.length,0)
})

test('Primeiro envio, rascunho, republicação sem mudanças, novo post, edição e remoção', async t=>{
  const {build,notify,write,requests,key,sitemap}=setup(t)
  await build()
  assert.equal(requests.length,0)
  await notify()
  assert.deepEqual(requests[0],{host:'m7.blog.br',key,urlList:['https://m7.blog.br/','https://m7.blog.br/en/']})
  write('index.html','<header>new</header><main>home</main>')
  await build()
  await notify()
  assert.equal(requests.length,1)
  sitemap('pt',['','posts/new/'])
  write('posts/new/index.html','<main>new</main>')
  await build()
  await notify()
  write('posts/new/index.html','<main>edited</main>')
  await build()
  await notify()
  sitemap('pt',[''])
  await build()
  await notify()
  assert.equal(requests.length,4)
  for (const req of requests.slice(1)) assert.deepEqual(req.urlList,['https://m7.blog.br/posts/new/'])
})

test('Chave incorreta ou serviço indisponível não interrompem a publicação', async t=>{
  const {build,notify,requests,key,write}=setup(t)
  await build()
  write(key+'.txt','wrong')
  await notify()
  assert.equal(requests.length,0)
  write(key+'.txt',key)
  const fn=global.fetch
  global.fetch=(url,...args)=>url.includes('api.indexnow.org') ? new Response('',{status:429}) : fn(url,...args)
  await assert.doesNotReject(notify())
})
