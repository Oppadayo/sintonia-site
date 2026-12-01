import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import './page.css'
import SintoniaDemo from './demo/SintoniaDemo'

// ---------- Demo ----------

function DemoHost() {
  const [run, setRun] = useState(0)
  // The Replay button lives in the figcaption (static HTML); it remounts the
  // demo at the story boundary.
  useEffect(() => {
    const replay = document.getElementById('replay')
    if (!replay) return
    const onClick = () => setRun((n) => n + 1)
    replay.hidden = false
    replay.addEventListener('click', onClick)
    return () => replay.removeEventListener('click', onClick)
  }, [])
  return <SintoniaDemo key={run} />
}

const demoEl = document.getElementById('demo')
if (demoEl) {
  createRoot(demoEl).render(
    <StrictMode>
      <DemoHost />
    </StrictMode>,
  )
}

// ---------- Release ----------

// The repository comes from the GitHub Pages address (<owner>.github.io/<repo>/).
// For a custom domain, set it here, e.g. 'owner/sintonia'.
const REPO_OVERRIDE = ''

type Asset = { name: string; size: number; browser_download_url: string }
type Release = { tag_name: string; published_at: string; html_url: string; assets: Asset[] }
type OsId = 'windows' | 'macos' | 'linux'

const PLATFORMS: { id: OsId; name: string; match: (n: string) => boolean; order: RegExp[] }[] = [
  { id: 'windows', name: 'Windows', match: (n) => /\.(msi|exe)$/i.test(n), order: [/x64.*setup\.exe$/i, /setup\.exe$/i, /\.msi$/i, /\.exe$/i] },
  { id: 'macos', name: 'macOS', match: (n) => /\.dmg$/i.test(n), order: [/aarch64\.dmg$/i, /universal\.dmg$/i, /\.dmg$/i] },
  { id: 'linux', name: 'Linux', match: (n) => /\.(AppImage|deb|rpm)$/i.test(n), order: [/\.AppImage$/i, /\.deb$/i, /\.rpm$/i] },
]

function repoFromLocation(): string | null {
  if (REPO_OVERRIDE) return REPO_OVERRIDE
  const host = location.hostname
  if (!host.endsWith('.github.io')) return null
  const owner = host.replace('.github.io', '')
  const first = location.pathname.split('/').filter(Boolean)[0]
  return `${owner}/${first || host}`
}

function detectOS(): OsId | null {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const p = nav.userAgentData?.platform || navigator.platform || navigator.userAgent
  if (/android|iphone|ipad/i.test(navigator.userAgent)) return null
  if (/win/i.test(p)) return 'windows'
  if (/mac/i.test(p)) return 'macos'
  if (/linux|x11/i.test(p)) return 'linux'
  return null
}

const mb = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const fmtSize = (b: number) => (b >= 1048576 ? `${mb.format(b / 1048576)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const fmtDate = (s: string) => new Date(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
const version = (r: Release) => r.tag_name.replace(/^v/, '')

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const btn = $<HTMLAnchorElement>('main-btn')
const label = $('main-label')
const meta = $('main-meta')
const list = $('platforms')
const note = $('release-note')

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) {
  const e = Object.assign(document.createElement(tag), props)
  e.append(...kids)
  return e
}

function setButton(text: string, href: string) {
  label.textContent = text
  btn.href = href
  btn.removeAttribute('aria-disabled')
}

function retryButton() {
  const b = el('button', { type: 'button', className: 'text-btn', textContent: 'Tentar de novo' })
  b.addEventListener('click', load)
  return b
}

function renderMessage(text: string, ...extra: Node[]) {
  list.replaceChildren(el('p', { className: 'state' }, text, ...extra.flatMap((n) => [' ', n])))
}

function render(release: Release) {
  const os = detectOS()
  const sorted = os ? [...PLATFORMS].sort((a, b) => Number(b.id === os) - Number(a.id === os)) : PLATFORMS

  note.textContent = `Versão ${version(release)}, publicada em ${fmtDate(release.published_at)}.`

  const rows = sorted.map((p) => {
    const files = release.assets.filter((a) => p.match(a.name))
    const head = el('div', { className: 'platform__name' }, el('span', { textContent: p.name }))
    if (p.id === os) head.append(el('span', { className: 'platform__mine', textContent: 'seu sistema' }))
    const body = files.length
      ? el('ul', { className: 'files' }, ...files.map((a) =>
          el('li', {}, el('a', { href: a.browser_download_url, className: 'file' },
            el('span', { className: 'file__name', textContent: a.name }),
            el('span', { className: 'file__size', textContent: fmtSize(a.size) }),
          )),
        ))
      : el('p', { className: 'state state--inline', textContent: `Esta versão não tem instalador para ${p.name}.` })
    return el('div', { className: 'platform' + (p.id === os ? ' platform--mine' : '') }, head, body)
  })
  list.replaceChildren(...rows)

  const platform = PLATFORMS.find((p) => p.id === os)
  const pick = platform && platform.order.map((re) => release.assets.find((a) => re.test(a.name))).find(Boolean)
  if (platform && pick) {
    setButton(`Baixar para ${platform.name}`, pick.browser_download_url)
    meta.textContent = `Versão ${version(release)}, ${fmtSize(pick.size)}. ${pick.name}`
  } else {
    setButton('Escolher o instalador', '#instaladores')
    meta.textContent = platform
      ? `A versão ${version(release)} não tem instalador para ${platform.name}. Veja os outros sistemas abaixo.`
      : `Versão ${version(release)}. Escolha o instalador do seu computador na lista abaixo.`
  }
  $('other-link').hidden = !pick
}

async function load() {
  const repo = repoFromLocation()
  btn.setAttribute('aria-disabled', 'true')
  label.textContent = 'Procurando a versão mais recente'
  meta.textContent = ''
  renderMessage('Carregando a lista de instaladores.')

  if (!repo) {
    setButton('Ver instaladores', '#instaladores')
    $('other-link').hidden = true
    renderMessage('Esta página encontra os instaladores quando está publicada no GitHub Pages do repositório. Aqui ela está rodando fora dele.')
    return
  }

  const repoUrl = `https://github.com/${repo}`
  for (const id of ['repo-link', 'releases-link']) $(id).hidden = false
  $<HTMLAnchorElement>('repo-link').href = repoUrl
  $<HTMLAnchorElement>('releases-link').href = `${repoUrl}/releases`

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    if (res.status === 404) {
      setButton('Acompanhar no GitHub', `${repoUrl}/releases`)
      $('other-link').hidden = true
      meta.textContent = 'Ainda não há uma versão publicada.'
      renderMessage('Nenhuma versão foi publicada ainda. Quando sair a primeira, os instaladores aparecem aqui.')
      return
    }
    if (!res.ok) throw new Error(String(res.status))
    render(await res.json())
  } catch {
    setButton('Abrir as versões no GitHub', `${repoUrl}/releases`)
    $('other-link').hidden = true
    meta.textContent = 'Não foi possível consultar o GitHub agora.'
    renderMessage('Não foi possível carregar a lista. Os instaladores também ficam na página de versões do GitHub.', retryButton())
  }
}

load()
