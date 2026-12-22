// TAG Sim — landing page. Sem bibliotecas: barra fixa, aparecer ao rolar, vídeo do topo e o formulário de demonstração.
(() => {
  'use strict'

  const raiz = document.documentElement
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  raiz.classList.add('js')

  /* ---------- Barra do topo fica sólida depois de rolar ---------- */
  const nav = document.querySelector('.nav')
  const aoRolar = () => nav && nav.classList.toggle('solid', window.scrollY > 40)
  window.addEventListener('scroll', aoRolar, { passive: true })
  aoRolar()

  /* ---------- Aparece ao entrar na tela ---------- */
  const revelar = document.querySelectorAll('.reveal')
  if (!menosMovimento && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    revelar.forEach((el) => io.observe(el))
  } else {
    revelar.forEach((el) => el.classList.add('in'))
  }

  /* ---------- Vídeo do topo: só em tela larga, sem "menos movimento" e sem economia de dados ---------- */
  const video = document.querySelector('.hero-media video')
  const economia = navigator.connection && navigator.connection.saveData
  if (video && !menosMovimento && !economia && window.innerWidth > 640) {
    video.src = video.dataset.src
    video.preload = 'auto'
    video.play().catch(() => {})
  }

  /* ---------- Passeio: em tela larga, toca enquanto está visível; se o visitante pausar, fica pausado ---------- */
  const passeio = document.querySelector('[data-passeio]')
  if (passeio && !menosMovimento && !economia && window.innerWidth > 640 && 'IntersectionObserver' in window) {
    let naTela = false
    let pausadoPeloVisitante = false
    passeio.addEventListener('pause', () => {
      if (naTela) pausadoPeloVisitante = true
    })
    passeio.addEventListener('play', () => {
      pausadoPeloVisitante = false
    })
    new IntersectionObserver(
      ([e]) => {
        naTela = e.isIntersecting
        if (!naTela) passeio.pause()
        else if (!pausadoPeloVisitante) passeio.play().catch(() => {})
      },
      { threshold: 0.4 },
    ).observe(passeio)
  }

  /* ---------- Ano no rodapé ---------- */
  const ano = document.getElementById('ano')
  if (ano) ano.textContent = String(new Date().getFullYear())

  /* ---------- Formulário: validação no campo e envio pelo FormSubmit (AJAX) ---------- */
  const form = document.getElementById('form-demo')
  if (!form) return

  // Web3Forms: o pedido chega em tagsim.real@gmail.com. A chave de acesso é pública por desenho (só envia para esse e-mail).
  const ENDPOINT = 'https://api.web3forms.com/submit'
  const CHAVE_WEB3FORMS = '1f961f32-cb85-48ce-8365-091d105c51d7'
  const CAMPOS_TECNICOS = ['access_key', 'subject', 'from_name', 'replyto', 'botcheck']
  const botao = form.querySelector('.btn-enviar')
  const rotulo = botao.querySelector('.btn-label')
  const caixaErro = form.querySelector('.form-erro')
  const caixaOk = document.querySelector('.form-ok')

  const regras = {
    nome: (v) => v.trim().length >= 2 || 'Informe seu nome.',
    email: (v) => {
      const t = v.trim()
      if (!t) return 'Informe seu e-mail.'
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) || 'Confira o e-mail.'
    },
    empresa: (v) => v.trim().length >= 2 || 'Informe a empresa ou a escola.',
    telefone: (v) => {
      const digitos = v.replace(/\D/g, '')
      return !v.trim() || (digitos.length >= 10 && digitos.length <= 13) || 'Use DDD + número.'
    },
  }

  const campos = Array.from(form.querySelectorAll('[data-regra]'))

  /** Valida um campo e mostra o resultado nele. `mostrar` = false só calcula. */
  function conferir(campo, mostrar = true) {
    const resultado = regras[campo.dataset.regra](campo.value)
    const ok = resultado === true
    if (mostrar) {
      const caixa = campo.closest('.field')
      caixa.classList.toggle('invalido', !ok)
      caixa.classList.toggle('valido', ok && campo.value.trim() !== '')
      campo.setAttribute('aria-invalid', ok ? 'false' : 'true')
      caixa.querySelector('.field-erro').textContent = ok ? '' : resultado
    }
    return ok
  }

  function atualizarBotao() {
    const pronto = campos.every((c) => conferir(c, false))
    botao.setAttribute('aria-disabled', pronto ? 'false' : 'true')
  }

  campos.forEach((campo) => {
    campo.addEventListener('blur', () => {
      if (campo.value.trim() || campo.dataset.tocado) conferir(campo)
      campo.dataset.tocado = '1'
    })
    campo.addEventListener('input', () => {
      // depois do primeiro erro, a correção aparece na hora
      if (campo.getAttribute('aria-invalid') === 'true' || campo.closest('.field').classList.contains('valido')) conferir(campo)
      caixaErro.hidden = true
      atualizarBotao()
    })
  })
  atualizarBotao()

  let enviando = false

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    if (enviando) return

    const invalidos = campos.filter((c) => !conferir(c))
    if (invalidos.length) {
      invalidos[0].focus()
      return
    }

    const dados = new FormData(form)
    const texto = (nome) => String(dados.get(nome) || '').trim()
    const empresa = texto('empresa')

    const corpo = {
      Nome: texto('nome'),
      email: texto('email'),
      Empresa: empresa,
      'Telefone/WhatsApp': texto('telefone') || '—',
      Perfil: texto('perfil') || '—',
      'O que quer treinar': texto('mensagem') || '—',
      access_key: CHAVE_WEB3FORMS,
      subject: `TAG Sim · pedido de demonstração · ${empresa}`,
      from_name: 'Site TAG Sim',
      replyto: texto('email'),
      botcheck: texto('_honey'),
    }

    enviando = true
    caixaErro.hidden = true
    botao.setAttribute('aria-busy', 'true')
    rotulo.textContent = 'Enviando…'

    // sem resposta em 20 s, desiste e oferece o e-mail (nunca fica parado sem dizer nada)
    const limite = new AbortController()
    const relogio = setTimeout(() => limite.abort(), 20000)

    try {
      const resposta = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(corpo),
        signal: limite.signal,
      })
      const json = await resposta.json().catch(() => ({}))
      if (!resposta.ok || json.success !== true) throw new Error(json.message || `HTTP ${resposta.status}`)

      caixaOk.querySelector('.ok-email').textContent = corpo.email
      form.hidden = true
      caixaOk.hidden = false
      caixaOk.scrollIntoView({ behavior: 'smooth', block: 'center' })
      caixaOk.focus({ preventScroll: true })

      if (window.fbq) fbq('track', 'Lead')
      if (window.gtag) gtag('event', 'generate_lead')
    } catch (erro) {
      console.warn('TAG Sim · envio do formulário falhou:', erro && erro.message)
      // o lead não se perde: o link abre o e-mail do visitante já com os dados preenchidos
      const linhas = Object.entries(corpo)
        .filter(([k]) => !CAMPOS_TECNICOS.includes(k))
        .map(([k, v]) => `${k === 'email' ? 'E-mail' : k}: ${v}`)
      caixaErro.querySelector('.erro-email').href =
        `mailto:tagsim.real@gmail.com?subject=${encodeURIComponent(corpo.subject)}&body=${encodeURIComponent(linhas.join('\n'))}`
      caixaErro.hidden = false
      caixaErro.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } finally {
      clearTimeout(relogio)
      enviando = false
      botao.removeAttribute('aria-busy')
      rotulo.textContent = 'Solicitar demonstração'
    }
  })
})()
