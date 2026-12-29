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

  const pickers = all('.picker')
  function closeMenus(except) {
    pickers.forEach(el => { if (el !== except) el.open = false })
  }
  pickers.forEach(el => {
    el.addEventListener('toggle', () => {
      if (el.open) {
        closeMenus(el)
        drawer(false)
      }
    })
    el.onkeydown = event => {
      if (event.key === 'Escape' && el.open) {
        el.open = false
        el.querySelector('summary').focus()
      }
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
      event.preventDefault()
      el.open = true
      const items = [...el.querySelectorAll('button, a')]
      const idx = items.indexOf(document.activeElement)
      const next = event.key === 'ArrowDown' ? idx + 1 : (idx < 0 ? -1 : idx - 1)
      items[(next + items.length) % items.length].focus()
    }
  })
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => closeMenus(event.target.closest('.picker')))
  }
  function theme(palette, mode) {
    html.dataset.p = palette
    html.dataset.m = mode
    html.classList.toggle('dark', mode === 'dark')
    save('p', palette)
    save('m', mode)
    $('#mode').setAttribute('aria-checked', mode === 'dark')
    all('[data-pal]').forEach(b => {
      const active = b.dataset.pal === palette
      b.setAttribute('aria-pressed', active)
      if (active) {
        const label = (pt ? 'Paleta de cores, ' : 'Color palette, ') + b.textContent.trim()
        $('#pals summary').setAttribute('aria-label', label)
        $('#pals summary').title = label
      }
    })
    $('.giscus-frame')?.contentWindow?.postMessage(
      {giscus:{setConfig:{theme:mode}}}, 'https://giscus.app')
  }
  all('[data-pal]').forEach(b => b.onclick = () => {
    theme(b.dataset.pal, html.dataset.m)
    closeMenus()
    $('#pals summary').focus()
  })
  $('#mode').onclick = () => theme(html.dataset.p, html.dataset.m === 'dark' ? 'light' : 'dark')
  const query = new URLSearchParams(location.search)
  const color = ['grafite','azul','salvia','areia','lavanda','terracota','bordo','petroleo'].indexOf(query.get('paleta'))
  const mode = new Map([['claro','light'], ['escuro','dark']]).get(query.get('modo'))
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

  const modal = $('#search-dialog'), q = $('#q')
  $('#search').onclick = () => {
    drawer(false)
    closeMenus()
    modal.showModal()
    q.focus()
    q.select()
  }
  modal.querySelector('[type=button]').onclick = () => modal.close()
  modal.querySelector('form').onsubmit = event => {
    const text = q.value.trim()
    if (!text) {
      event.preventDefault()
      q.focus()
      return
    }
    modal.querySelector('[name=q]').value = 'site:m7.blog.br ' + text
    modal.close()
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
  const comments = $('#comments')
  if (comments) {
    const cfg = comments.dataset
    const btn = comments.querySelector('button')
    const thread = $('#discussion')
    const initial = btn.innerHTML
    let loaded = false
    btn.onclick = () => {
      thread.hidden = !thread.hidden
      btn.setAttribute('aria-expanded', !thread.hidden)
      if (thread.hidden) {
        btn.innerHTML = initial
        return
      }
      btn.textContent = pt ? 'Ocultar comentários' : 'Hide comments'
      if (loaded || cfg.preview) return
      loaded = true
      thread.replaceChildren()
      const mount = document.createElement('div')
      const embed = document.createElement('script')
      embed.async = true
      if (cfg.disqus) {
        mount.id = 'disqus_thread'
        window.disqus_config = function () {
          this.page.url = cfg.url
          this.page.identifier = cfg.identifier
          this.language = pt ? 'pt_BR' : 'en'
        }
        embed.src = cfg.disqus
      } else {
        mount.className = 'giscus'
        embed.src = 'https://giscus.app/client.js'
        embed.crossOrigin = 'anonymous'
        Object.assign(embed.dataset, {
          repo:cfg.repo, repoId:cfg.repoId, category:cfg.category, categoryId:cfg.categoryId,
          mapping:'pathname', strict:'1', reactionsEnabled:'1', inputPosition:'top',
          theme:html.dataset.m, lang:pt ? 'pt' : 'en'
        })
      }
      embed.onerror = () => {
        loaded = false
        thread.textContent = pt ? 'Não foi possível carregar. Feche e tente de novo.' : 'Failed to load. Close and try again.'
      }
      thread.append(mount, embed)
    }
    if (cfg.repo && query.has('giscus')) btn.click()
  }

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
