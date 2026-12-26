(() => {
  'use strict'
  const $ = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const html = document.documentElement
  const pt = html.lang.startsWith('pt')
  const save = (key, value) => { try { localStorage.setItem('ms_' + key, value) } catch {} }
  let timer
  function toast(message) {
    const box = $('#toast')
    box.textContent = message
    box.classList.add('show')
    clearTimeout(timer)
    timer = setTimeout(() => box.classList.remove('show'), 1550)
  }

  function theme(palette, mode) {
    html.dataset.p = palette
    html.dataset.m = mode
    html.classList.toggle('dark', mode === 'dark')
    save('p', palette)
    save('m', mode)
    all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode))
    all('[data-pal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pal === palette))
  }
  all('[data-pal]').forEach(b => b.onclick = () => {
    theme(b.dataset.pal, html.dataset.m)
    toast(b.title)
  })
  all('[data-mode]').forEach(b => b.onclick = () => theme(html.dataset.p, b.dataset.mode))
  const query = new URLSearchParams(location.search)
  const color = ['grafite','azul','salvia','areia'].indexOf(query.get('paleta'))
  const mode = {claro:'light', escuro:'dark'}[query.get('modo')]
  theme(color === -1 ? html.dataset.p : String(color), mode || html.dataset.m)
  if (query.has('paleta') || query.has('modo')) {
    query.delete('paleta')
    query.delete('modo')
    history.replaceState(null, '', location.pathname + (query.size ? '?' + query : '') + location.hash)
  }

  function layout(value) {
    html.dataset.layout = value
    save('v', value)
    all('button[data-layout]').forEach(b => {
      b.classList.toggle('on', b.dataset.layout === value)
      b.setAttribute('aria-pressed', b.dataset.layout === value)
    })
    $('#items')?.classList.toggle('grid', value === 'grid')
  }
  all('button[data-layout]').forEach(b => b.onclick = () => layout(b.dataset.layout))
  layout(html.dataset.layout === 'grid' ? 'grid' : 'list')

  const menu = $('#menu'), shade = $('#shade'), side = $('#side')
  function drawer(open) {
    side.classList.toggle('open', open)
    shade.hidden = !open
    menu.setAttribute('aria-expanded', open)
    menu.setAttribute('aria-label', open ? (pt ? 'Fechar menu' : 'Close menu') : (pt ? 'Abrir menu' : 'Open menu'))
    if (open) side.querySelector('a')?.focus()
    else if (side.contains(document.activeElement)) menu.focus()
  }
  menu.onclick = () => drawer(shade.hidden)
  shade.onclick = () => drawer(false)
  matchMedia('(min-width:941px)').addEventListener('change', () => drawer(false))
  $('#top').onclick = () => window.scrollTo(0,0)

  const carousel = $('.highlights'), slides = all('.slide')
  if (slides.length > 1) {
    let pos = 0, start, suppress = false
    const dots = all('[data-slide]')
    function show(index) {
      const focused = slides[pos].matches(':focus')
      pos = (index + slides.length) % slides.length
      slides.forEach((a,i) => {
        a.inert = i !== pos
        a.setAttribute('aria-hidden', i !== pos)
        dots[i].setAttribute('aria-pressed', i === pos)
      })
      if (focused) slides[pos].focus({preventScroll:true})
    }
    dots.forEach((dot,i) => dot.onclick = () => show(i))
    all('[data-skip]').forEach(b => b.onclick = () => show(pos + Number(b.dataset.skip)))
    carousel.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
      e.preventDefault()
      show(pos + (e.key === 'ArrowRight' ? 1 : -1))
      if (e.target.hasAttribute('data-slide')) dots[pos].focus()
    }
    carousel.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null
      suppress = false
    }, {passive:true})
    carousel.addEventListener('touchend', e => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      start = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
        suppress = true
        show(pos + (dx < 0 ? 1 : -1))
        setTimeout(() => suppress = false, 350)
      }
    }, {passive:true})
    carousel.addEventListener('click', e => {
      if (suppress) { e.stopPropagation(); e.preventDefault() }
    }, true)
  }

  const modal = $('dialog'), q = $('#q'), matches = $('#matches')
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  let posts = null
  function results() {
    if (!posts) return
    const words = norm(q.value.trim()).split(/\s+/)
    matches.replaceChildren()
    for (const post of posts) {
      if (!words.every(w => post.search.includes(w))) continue
      const a = document.createElement('a')
      a.href = post.url
      a.textContent = post.title
      const tags = document.createElement('small')
      tags.textContent = post.tags.join(' · ')
      a.append(tags)
      matches.append(a)
    }
    if (!matches.children.length) message(pt ? 'Nenhum artigo encontrado.' : 'No posts found.')
  }
  function message(text) {
    const p = document.createElement('p')
    p.textContent = text
    matches.replaceChildren(p)
  }
  $('#search').onclick = async () => {
    drawer(false)
    q.value = ''
    modal.showModal()
    q.focus()
    if (!posts) {
      message(pt ? 'Carregando…' : 'Loading…')
      try {
        const r = await fetch(modal.dataset.index)
        if (!r.ok) throw new Error()
        posts = (await r.json()).map(p => ({...p, search:norm([p.title,p.description,p.body,...p.tags].join(' '))}))
      } catch {
        message(pt ? 'Falha ao carregar a busca. Tente novamente.' : 'Search failed to load. Try again.')
        return
      }
    }
    results()
  }
  q.oninput = results
  q.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); $('#matches a')?.click() }
  }
  modal.onclick = e => {
    const b = modal.getBoundingClientRect()
    if (e.target === modal && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) modal.close()
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !shade.hidden) drawer(false)
    if (e.ctrlKey || e.altKey || e.metaKey || modal.open || e.target.isContentEditable ||
        e.target.matches('input, textarea, select')) return
    if (e.key === '/') { e.preventDefault(); $('#search').click() }
  })
  all('[data-copy]').forEach(b => b.onclick = async () => {
    const code = b.closest('.code').querySelector('pre code, pre')
    if (!code) return
    try {
      await navigator.clipboard.writeText(code.textContent)
      toast(pt ? 'Código copiado' : 'Code copied')
    } catch {
      getSelection().selectAllChildren(code)
      toast(pt ? 'Texto selecionado para copiar' : 'Text selected for copying')
    }
  })
})()
