import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { getFingerprint } from './fingerprint'

function PaywallModal({ onClose, checkoutLoading, onCheckout, paywallKey, setPaywallKey, paywallKeyError, setPaywallKeyError, paywallKeyLoading, onActivateKey }) {
  const [plan, setPlan] = useState('monthly')
  return createPortal(
    <div className="cs-paywall-overlay" onClick={onClose}>
      <div className="cs-paywall-modal" onClick={e => e.stopPropagation()}>
        <button className="cs-paywall-close" onClick={onClose}>✕</button>
        <div className="cs-paywall-lock">◆</div>
        <h2 className="cs-paywall-title">Unlock unlimited highlights</h2>
        <p className="cs-paywall-desc">You've used your 4 free highlights. Upgrade to Pro for unlimited highlights.</p>
        <div className="cs-paywall-plan-toggle">
          <button
            className={`cs-paywall-plan-btn${plan === 'monthly' ? ' active' : ''}`}
            onClick={() => setPlan('monthly')}
          >
            Monthly<br /><span>$2.89 / mo</span>
          </button>
          <button
            className={`cs-paywall-plan-btn${plan === 'yearly' ? ' active' : ''}`}
            onClick={() => setPlan('yearly')}
          >
            Yearly<br /><span>$20 / yr <em>save 42%</em></span>
          </button>
        </div>
        <button
          className="cs-paywall-pay-btn"
          onClick={() => onCheckout(plan)}
          disabled={checkoutLoading}
          style={{ width: '100%', marginBottom: 16 }}
        >
          {checkoutLoading ? '...' : `Upgrade to Pro — ${plan === 'yearly' ? '$20/yr' : '$2.89/mo'}`}
        </button>
        <div className="cs-paywall-divider"><span>Already have a key?</span></div>
        <div className="cs-paywall-key-row">
          <input
            className="cs-paywall-key-input"
            placeholder="Enter license key..."
            value={paywallKey}
            onChange={e => { setPaywallKey(e.target.value); setPaywallKeyError('') }}
            onKeyDown={e => { if (e.key === 'Enter') onActivateKey(paywallKey) }}
          />
          <button
            className="cs-paywall-key-btn"
            onClick={() => onActivateKey(paywallKey)}
            disabled={paywallKeyLoading || !paywallKey.trim()}
          >
            {paywallKeyLoading ? '...' : 'Unlock'}
          </button>
        </div>
        {paywallKeyError && <p className="cs-paywall-key-error">{paywallKeyError}</p>}
      </div>
    </div>,
    document.body
  )
}

let _ytPlayerCounter = 0

const HIGHLIGHT_PAD = 5

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || window.matchMedia('(max-width: 768px)').matches
  })
  useEffect(() => {
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    const mq = window.matchMedia('(max-width: 768px)')
    const handler = (e) => setIsMobile(isIOS || e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

function formatSecs(s) {
  if (s == null || isNaN(s)) return '0:00'
  s = Math.max(0, s)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  const ms = Math.round((s % 1) * 10)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${ms}`
  return `${m}:${String(sec).padStart(2, '0')}.${ms}`
}

function parseYouTubeId(input) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ]
  for (const p of patterns) {
    const m = input.trim().match(p)
    if (m) return m[1]
  }
  return null
}

function buildShareUrl(videoId, clips) {
  const json = JSON.stringify(clips.map(c => [Math.floor(c.start), Math.floor(c.end), c.name || '']))
  const b64 = btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  return `/marker/share?v=${videoId}&m=${b64}`
}

// ── Timeline track (identical to SpotExporter) ────────────────────────────
function TimelineTrack({
  duration, winStart, winEnd,
  clips, selectedClipId, currentTime,
  onSeek, onClipChange, onSelectClip,
  onZoomPan,
  height = 64,
}) {
  const ref = useRef(null)
  const panDrag = useRef(null)
  const markerDrag = useRef(null)
  const pinch = useRef(null)
  const winDur = winEnd - winStart
  const HANDLE_HIT = 14

  function secToX(sec) {
    if (!winDur) return 0
    const w = ref.current?.clientWidth || 1
    return ((sec - winStart) / winDur) * w
  }
  function xToSec(x) {
    if (!winDur) return 0
    const w = ref.current?.clientWidth || 1
    return Math.max(0, Math.min(duration, winStart + (x / w) * winDur))
  }
  function clampWindow(start, end) {
    const dur = end - start
    const minDur = Math.max(0.5, duration / 500)
    const clampedDur = Math.max(minDur, Math.min(duration, dur))
    const clampedStart = Math.max(0, Math.min(duration - clampedDur, start))
    return { newWinStart: clampedStart, newWinEnd: clampedStart + clampedDur }
  }

  function getHandleAt(x) {
    for (const clip of clips) {
      const x1 = secToX(clip.start)
      const x2 = secToX(clip.end)
      if (Math.abs(x - x2) <= HANDLE_HIT) return { type: 'end', clipId: clip.id }
      if (Math.abs(x - x1) <= HANDLE_HIT) return { type: 'start', clipId: clip.id }
    }
    return null
  }

  function onMouseDown(e) {
    if (e.button !== 0) return
    e.preventDefault()
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const hit = getHandleAt(x)

    if (hit) {
      markerDrag.current = hit
      function onMove(ev) {
        const mx = ev.clientX - rect.left
        const sec = xToSec(mx)
        onSeek(sec)
        if (hit.type === 'start') onClipChange(hit.clipId, sec, null)
        else onClipChange(hit.clipId, null, sec)
      }
      function onUp() {
        markerDrag.current = null
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
      }
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
      return
    }

    const startX = e.clientX
    const startWinStart = winStart
    panDrag.current = true
    function onMove(ev) {
      const dx = ev.clientX - startX
      const w = ref.current?.clientWidth || 1
      const delta = -(dx / w) * winDur
      onZoomPan(clampWindow(startWinStart + delta, startWinStart + delta + winDur))
    }
    function onUp() {
      panDrag.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  function onClick(e) {
    if (markerDrag.current || panDrag.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    if (getHandleAt(x)) return
    for (const clip of clips) {
      if (x >= secToX(clip.start) && x <= secToX(clip.end)) {
        onSelectClip(clip.id)
        return
      }
    }
    onSelectClip(null)
    onSeek(xToSec(x))
  }

  function onMouseMove(e) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    ref.current.style.cursor = getHandleAt(x) ? 'ew-resize' : 'crosshair'
  }

  function onWheel(e) {
    e.preventDefault()
    const rect = ref.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseSec = xToSec(mouseX)
    const factor = e.deltaY < 0 ? 1.25 : 0.8
    const newDur = Math.max(0.5, Math.min(duration, winDur * (1 / factor)))
    const ratio = mouseX / (ref.current?.clientWidth || 1)
    onZoomPan(clampWindow(mouseSec - ratio * newDur, mouseSec + (1 - ratio) * newDur))
  }

  function onTouchStart(e) {
    if (e.touches.length === 2) {
      e.preventDefault()
      const t0 = e.touches[0], t1 = e.touches[1]
      pinch.current = {
        dist: Math.abs(t0.clientX - t1.clientX),
        midSec: xToSec(((t0.clientX + t1.clientX) / 2) - ref.current.getBoundingClientRect().left),
        winStart, winEnd,
      }
      return
    }
    if (e.touches.length === 1) {
      e.preventDefault()
      const rect = ref.current.getBoundingClientRect()
      const x = e.touches[0].clientX - rect.left
      const hit = getHandleAt(x)
      if (hit) {
        function onMove(ev) {
          const mx = ev.touches[0].clientX - rect.left
          const sec = xToSec(mx)
          onSeek(sec)
          if (hit.type === 'start') onClipChange(hit.clipId, sec, null)
          else onClipChange(hit.clipId, null, sec)
        }
        function onEnd() {
          window.removeEventListener('touchmove', onMove)
          window.removeEventListener('touchend', onEnd)
        }
        window.addEventListener('touchmove', onMove, { passive: false })
        window.addEventListener('touchend', onEnd)
        return
      }
      const startX = e.touches[0].clientX
      const startWinStart = winStart
      function onMove(ev) {
        if (ev.touches.length === 1) {
          const dx = ev.touches[0].clientX - startX
          const w = ref.current?.clientWidth || 1
          const delta = -(dx / w) * winDur
          onZoomPan(clampWindow(startWinStart + delta, startWinStart + delta + winDur))
        }
      }
      function onEnd() {
        window.removeEventListener('touchmove', onMove)
        window.removeEventListener('touchend', onEnd)
      }
      window.addEventListener('touchmove', onMove, { passive: false })
      window.addEventListener('touchend', onEnd)
    }
  }

  function onTouchMove(e) {
    if (e.touches.length === 2 && pinch.current) {
      e.preventDefault()
      const t0 = e.touches[0], t1 = e.touches[1]
      const newDist = Math.abs(t0.clientX - t1.clientX)
      const scale = pinch.current.dist / newDist
      const origDur = pinch.current.winEnd - pinch.current.winStart
      const newDur = Math.max(0.5, Math.min(duration, origDur * scale))
      const rect = ref.current.getBoundingClientRect()
      const midX = ((t0.clientX + t1.clientX) / 2) - rect.left
      const ratio = midX / (ref.current?.clientWidth || 1)
      onZoomPan(clampWindow(
        pinch.current.midSec - ratio * newDur,
        pinch.current.midSec + (1 - ratio) * newDur
      ))
    }
  }

  const ticks = []
  if (duration > 0) {
    const rawInterval = winDur / 8
    const intervals = [0.1, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600]
    const interval = intervals.find(i => i >= rawInterval) || 3600
    const start = Math.ceil(winStart / interval) * interval
    for (let t = start; t <= winEnd; t += interval) {
      ticks.push({ t, x: secToX(t), label: formatSecs(t) })
    }
  }

  const playX = secToX(currentTime)
  const playVisible = currentTime >= winStart && currentTime <= winEnd

  return (
    <div
      ref={ref}
      className="tl-track"
      style={{ height }}
      onMouseDown={onMouseDown}
      onClick={onClick}
      onMouseMove={onMouseMove}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
    >
      {clips.map(clip => {
        const x1 = secToX(clip.start)
        const x2 = secToX(clip.end)
        const w = ref.current?.clientWidth || 0
        if (x2 < 0 || x1 > w) return null
        const sel = clip.id === selectedClipId
        const visW = Math.max(2, x2 - x1)
        return (
          <div key={clip.id} className={`tl-track-clip${sel ? ' selected' : ''}`} style={{ left: x1, width: visW }}>
            <div className="tl-track-handle tl-track-handle-start" />
            <div className="tl-track-handle tl-track-handle-end" />
          </div>
        )
      })}

      {ticks.map(({ t, x, label }) => (
        <div key={t} className="tl-track-tick" style={{ left: x }}>
          <div className="tl-track-tick-line" />
          <span className="tl-track-tick-label">{label}</span>
        </div>
      ))}

      {playVisible && (
        <div className="tl-track-playhead" style={{ left: playX }} />
      )}
    </div>
  )
}

// ── Share modal ───────────────────────────────────────────────────────────
// (removed — share link is shown inline in the queue)

/** @param {{ initialVideoId?: string | null, initialClips?: Array<{id: number, start: number, end: number, name: string}> }} props */
export default function YouTubeMarker({ initialVideoId = null, initialClips = [] }) {
  const initialClipCount = initialClips.length
  const [url, setUrl] = useState('')
  const [videoId, setVideoId] = useState(initialVideoId)
  const [urlError, setUrlError] = useState('')
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playerReady, setPlayerReady] = useState(false)
  const [clips, setClips] = useState(() =>
    initialClips.length > 0
      ? [...initialClips].sort((a, b) => a.start - b.start).map((c, i) => ({ ...c, id: c.id ?? Date.now() + i }))
      : []
  )
  const [selectedClipId, setSelectedClipId] = useState(null)
  const [editingClipId, setEditingClipId] = useState(null)
  const [dragReorder, setDragReorder] = useState(null)
  const [highlightFlash, setHighlightFlash] = useState(false)
  const [copied, setCopied] = useState(false)
  const [winStart, setWinStart] = useState(0)
  const [winEnd, setWinEnd] = useState(0)
  const [isPro, setIsPro] = useState(false)
  const [proChecked, setProChecked] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [paywallReason, setPaywallReason] = useState('')
  const [paywallKey, setPaywallKey] = useState('')
  const [paywallKeyError, setPaywallKeyError] = useState('')
  const [paywallKeyLoading, setPaywallKeyLoading] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const isMobile = useIsMobile()

  const playerRef = useRef(null)
  const pollRef = useRef(null)
  const playerIdRef = useRef(`yt-player-${++_ytPlayerCounter}`)
  const winRef = useRef({ start: 0, end: 0 })

  // Load YouTube IFrame API once
  useEffect(() => {
    if (window.YT && window.YT.Player) return
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
  }, [])

  // Keep winRef current so poll can read without stale closure
  useEffect(() => { winRef.current = { start: winStart, end: winEnd } }, [winStart, winEnd])

  // Check pro status on mount
  useEffect(() => {
    const key = localStorage.getItem('cs_pro_key')
    if (!key) { setProChecked(true); return }
    getFingerprint().then(fingerprint => {
      fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, fingerprint }),
      }).then(r => r.json()).then(d => { if (d.valid) setIsPro(true) }).catch(() => {}).finally(() => setProChecked(true))
    })
  }, [])

  // Block non-pro users who open a link that already has 4+ clips
  useEffect(() => {
    if (proChecked && !isPro && clips.length >= 4) { setPaywallReason('link_limit'); setShowPaywall(true) }
  }, [proChecked, isPro])

  async function activateKey(key) {
    setPaywallKeyLoading(true)
    setPaywallKeyError('')
    const fingerprint = await getFingerprint()
    const res = await fetch('/api/validate-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: key.trim().toUpperCase(), fingerprint }),
    })
    const data = await res.json()
    setPaywallKeyLoading(false)
    if (data.valid) {
      localStorage.setItem('cs_pro_key', key.trim().toUpperCase())
      setIsPro(true)
      setShowPaywall(false)
    } else {
      setPaywallKeyError(
        data.reason === 'machine_limit'
          ? 'Device limit reached. Email support@clipsports.app to reset.'
          : 'Invalid key. Check your email and try again.'
      )
    }
  }

  async function startCheckout(plan = 'monthly') {
    setCheckoutLoading(true)
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan }) })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch {
      // silent — user stays on page
    }
    setCheckoutLoading(false)
  }

  // Init player when videoId changes
  useEffect(() => {
    if (!videoId) return
    setPlayerReady(false)
    setCurrentTime(0)
    setDuration(0)
    setWinStart(0)
    setWinEnd(0)
    let cancelled = false

    function init() {
      if (cancelled) return
      const el = document.getElementById(playerIdRef.current)
      if (!el) { requestAnimationFrame(init); return }
      if (playerRef.current) {
        try { playerRef.current.destroy() } catch {}
        playerRef.current = null
      }
      playerRef.current = new window.YT.Player(playerIdRef.current, {
        videoId,
        playerVars: { autoplay: 1, enablejsapi: 1, rel: 0, controls: 0, modestbranding: 1, iv_load_policy: 3, origin: window.location.origin, ...(clips.length > 0 && { start: Math.floor([...clips].sort((a, b) => a.start - b.start)[0].start) }) },
        events: {
          onReady: (e) => {
            if (cancelled) return
            setPlayerReady(true)
            const dur = e.target.getDuration()
            if (dur > 0) {
              setDuration(dur)
              setWinStart(0)
              setWinEnd(Math.min(60, dur))
            }
            startPoll()
          },
        },
      })
    }

    if (window.YT && window.YT.Player) {
      requestAnimationFrame(init)
    } else {
      window.onYouTubeIframeAPIReady = () => requestAnimationFrame(init)
    }

    return () => {
      cancelled = true
      clearInterval(pollRef.current)
      if (playerRef.current) {
        try { playerRef.current.destroy() } catch {}
        playerRef.current = null
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId])

  function startPoll() {
    clearInterval(pollRef.current)
    pollRef.current = setInterval(() => {
      if (!playerRef.current) return
      if (typeof playerRef.current.getCurrentTime === 'function') {
        const t = playerRef.current.getCurrentTime() || 0
        setCurrentTime(t)
        // Pan the editor window to follow if playhead jumped outside it
        const { start: ws, end: we } = winRef.current
        if (we > ws && (t < ws || t > we)) {
          const winDur = we - ws
          const dur = playerRef.current?.getDuration?.() || 0
          const ns = Math.max(0, Math.min(dur > 0 ? dur - winDur : t, t - winDur / 2))
          setWinStart(ns)
          setWinEnd(ns + winDur)
        }
      }
      if (typeof playerRef.current.getDuration === 'function') {
        const dur = playerRef.current.getDuration()
        if (dur > 0) {
          setDuration(prev => {
            if (prev === 0 && dur > 0) {
              setWinEnd(w => w === 0 ? Math.min(60, dur) : w)
            }
            return dur
          })
        }
      }
    }, 250)
  }

  function handleUrlSubmit(e) {
    e.preventDefault()
    const id = parseYouTubeId(url)
    if (!id) { setUrlError('Paste a valid YouTube URL or video ID.'); return }
    setUrlError('')
    setClips([])
    setSelectedClipId(null)
    setVideoId(id)
  }

  function seekTo(sec) {
    const clamped = Math.max(0, Math.min(duration || 1e9, sec))
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(clamped, true)
    }
    setCurrentTime(clamped)
  }

  const dropHighlight = useCallback(() => {
    if (!playerReady) return
    if (!isPro && clips.length >= 4) { setPaywallReason(clips.length >= 4 ? 'limit' : ''); setShowPaywall(true); return }
    const t = playerRef.current && typeof playerRef.current.getCurrentTime === 'function'
      ? playerRef.current.getCurrentTime()
      : currentTime
    const dur = duration || 1e9
    const start = Math.max(0, t - HIGHLIGHT_PAD)
    const end = Math.min(dur, t + HIGHLIGHT_PAD)
    if (end - start < 0.5) return
    const newClip = { id: Date.now(), name: '', start, end, pin: t }
    setClips(prev => {
      const next = [...prev, newClip]
      return next.sort((a, b) => a.start - b.start)
    })
    setHighlightFlash(true)
    setTimeout(() => setHighlightFlash(false), 300)
  }, [playerReady, currentTime, duration, isPro, clips.length])

  function removeClip(id) {
    setClips(prev => prev.filter(c => c.id !== id))
    setSelectedClipId(prev => prev === id ? null : prev)
  }

  function onRowDragStart(e, fromIdx) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(fromIdx))
    setDragReorder({ fromIdx, overIdx: fromIdx })
  }

  function onRowDragOver(e, overIdx) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragReorder(prev => prev ? { ...prev, overIdx } : null)
  }

  function onRowDrop(e, toIdx) {
    e.preventDefault()
    const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10)
    if (fromIdx !== toIdx) {
      setClips(prev => {
        const next = [...prev]
        const [moved] = next.splice(fromIdx, 1)
        next.splice(toIdx, 0, moved)
        return next
      })
    }
    setDragReorder(null)
  }

  function onRowDragEnd() {
    setDragReorder(null)
  }

  function renameClip(id, name) {
    setClips(prev => prev.map(c => c.id === id ? { ...c, name } : c))
  }

  function selectClip(id) {
    setSelectedClipId(prev => prev === id ? null : id)
    const clip = clips.find(c => c.id === id)
    if (!clip) return
    seekTo(clip.start)
    const clipDur = clip.end - clip.start
    const curWinDur = winEnd - winStart
    const winDur = Math.max(curWinDur, clipDur * 1.5)
    const mid = (clip.start + clip.end) / 2
    const newStart = Math.max(0, mid - winDur / 2)
    setWinStart(newStart)
    setWinEnd(newStart + winDur)
  }

  // Keyboard shortcuts
  useEffect(() => {
    if (!videoId || !playerReady) return
    function onKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === 'h' || e.key === 'H') { e.preventDefault(); dropHighlight() }
      if (e.key === ' ') {
        e.preventDefault()
        if (playerRef.current) {
          const state = playerRef.current.getPlayerState?.()
          if (state === 1) playerRef.current.pauseVideo?.()
          else playerRef.current.playVideo?.()
        }
      }
      if (e.key === 'ArrowLeft') seekTo(currentTime - 5)
      if (e.key === 'ArrowRight') seekTo(currentTime + 5)
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedClipId != null) {
        e.preventDefault()
        removeClip(selectedClipId)
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        if (clips.length === 0) return
        e.preventDefault()
        const currentIdx = clips.findIndex(c => c.id === selectedClipId)
        let nextIdx
        if (currentIdx === -1) nextIdx = e.key === 'ArrowDown' ? 0 : clips.length - 1
        else nextIdx = e.key === 'ArrowDown'
          ? Math.min(clips.length - 1, currentIdx + 1)
          : Math.max(0, currentIdx - 1)
        const nextClip = clips[nextIdx]
        setSelectedClipId(nextClip.id)
        seekTo(nextClip.start)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoId, playerReady, currentTime, duration, selectedClipId, clips, dropHighlight])

  // ── URL input screen ──────────────────────────────────────────────────────
  if (!videoId) {
    return (
      <form onSubmit={handleUrlSubmit} className="ym-url-form">
        <div className="drop-zone" style={{ minHeight: 160, flexDirection: 'column', gap: 16, padding: '32px 24px' }}>
          <div className="drop-zone-inner">
            <div className="drop-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="10" fill="#ff0000" opacity="0.08"/>
                <path d="M16 13.5l13 6.5-13 6.5V13.5Z" fill="#ff0000"/>
              </svg>
            </div>
            <p className="drop-title">Paste a YouTube link</p>
            <p className="drop-sub">Game footage shared by a coach, club, or parent</p>
            <div className="ym-url-row">
              <input
                type="text"
                className="merge-name-input"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={e => { setUrl(e.target.value); setUrlError('') }}
                autoFocus
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
                Load video
              </button>
            </div>
            {urlError && <p className="ym-url-error">{urlError}</p>}
          </div>
        </div>
      </form>
    )
  }

  // ── Main editor (mirrors SpotExporter layout exactly) ────────────────────
  const shareUrl = videoId && clips.length > 0
    ? (typeof window !== 'undefined' ? window.location.origin : '') + buildShareUrl(videoId, clips)
    : null

  function copyLink() {
    if (!shareUrl) return
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }

  if (isMobile && videoId) {
    return (
      <>
        {showPaywall && <PaywallModal
          onClose={() => setShowPaywall(false)}
          checkoutLoading={checkoutLoading} onCheckout={startCheckout}
          paywallKey={paywallKey} setPaywallKey={setPaywallKey}
          paywallKeyError={paywallKeyError} setPaywallKeyError={setPaywallKeyError}
          paywallKeyLoading={paywallKeyLoading} onActivateKey={activateKey}
        />}

        <div className="se-mobile" style={{ paddingBottom: 72 }}>
        <div className="se-mobile-video">
          <div id={playerIdRef.current} style={{ width: '100%', height: '100%' }} />
        </div>

        <div className="se-mobile-controls">
          <div className="se-mobile-top">
            <span className="player-filename">YouTube · {videoId}</span>
            {isPro && <span className="cs-pro-badge">◆ Pro</span>}
            <button className="btn-ghost btn-sm" onClick={() => { setVideoId(null); setUrl(''); setClips([]) }}>Change</button>
          </div>

          <div className="se-mobile-transport">
            <button
              className="btn-primary se-mobile-play"
              disabled={!playerReady}
              onClick={() => {
                if (!playerRef.current) return
                const state = playerRef.current.getPlayerState?.()
                if (state === 1) playerRef.current.pauseVideo?.()
                else playerRef.current.playVideo?.()
              }}
            >▶</button>
            <span className="se-mobile-time">{formatSecs(currentTime)}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime - 5)} disabled={!playerReady}>⟨⟨</button>
              <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime + 5)} disabled={!playerReady}>⟩⟩</button>
            </div>
          </div>

          <div className="timeline-wrapper">
            <TimelineTrack
              duration={duration || 1}
              winStart={winStart}
              winEnd={winEnd === 0 ? (duration || 1) : winEnd}
              clips={clips}
              selectedClipId={selectedClipId}
              currentTime={currentTime}
              onSeek={seekTo}
              onClipChange={(id, start, end) => {
                setClips(prev => prev.map(c => {
                  if (c.id !== id) return c
                  const dur = duration || 1e9
                  return {
                    ...c,
                    start: start !== null ? Math.max(0, Math.min(c.end - 0.1, start)) : c.start,
                    end: end !== null ? Math.min(dur, Math.max(c.start + 0.1, end)) : c.end,
                  }
                }))
              }}
              onSelectClip={(id) => {
                if (id === null) { setSelectedClipId(null); return }
                selectClip(id)
              }}
              onZoomPan={({ newWinStart, newWinEnd }) => {
                setWinStart(newWinStart)
                setWinEnd(newWinEnd)
              }}
              height={72}
            />
          </div>

          <div className="tl-zoom-bar">
            <svg className="tl-zoom-icon" viewBox="0 0 20 14" fill="none">
              <rect x="0.5" y="0.5" width="19" height="13" rx="2" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="5" y1="0.5" x2="5" y2="13.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="15" y1="0.5" x2="15" y2="13.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="0" y1="7" x2="20" y2="7" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            <input
              type="range"
              className="tl-zoom-slider"
              min={-100} max={100} step={1}
              value={(() => {
                if (!duration) return 0
                const winDur = (winEnd === 0 ? duration : winEnd) - winStart
                return Math.round(Math.log2(60 / Math.max(0.5, winDur)) * 20)
              })()}
              onChange={e => {
                if (!duration) return
                const v = parseFloat(e.target.value)
                const newDur = Math.max(0.5, Math.min(duration, 60 / Math.pow(2, v / 20)))
                const ns = Math.max(0, Math.min(duration - newDur, currentTime - newDur / 2))
                setWinStart(ns)
                setWinEnd(Math.min(duration, ns + newDur))
              }}
            />
            <span className="tl-zoom-pct">
              {duration > 0 ? `${Math.round((60 / Math.max(0.5, (winEnd === 0 ? duration : winEnd) - winStart)) * 100)}%` : '100%'}
            </span>
          </div>
        </div>

        <div className="se-mobile-queue">
          <div className="clip-list-header">
            <span className="clip-list-title">{clips.length} clip{clips.length !== 1 ? 's' : ''}</span>
          </div>

          {clips.length === 0 ? (
            <div className="se-queue-empty">
              <p>No clips yet — tap Highlight while watching.</p>
            </div>
          ) : (
            [...clips].sort((a, b) => a.start - b.start).map((clip, idx) => (
              <div
                key={clip.id}
                className={`clip-row clip-row-mobile${clip.id === selectedClipId ? ' selected' : ''}`}
                onClick={() => selectClip(clip.id)}
              >
                <div className="clip-row-summary">
                  <span className="clip-num">{idx + 1}</span>
                  <input
                    className="clip-label-input"
                    value={clip.name}
                    onChange={e => renameClip(clip.id, e.target.value)}
                    onClick={e => e.stopPropagation()}
                    placeholder={`clip ${idx + 1}`}
                  />
                  <span className="clip-range">{formatSecs(clip.start)} → {formatSecs(clip.end)}</span>
                  <span className="clip-dur">{formatSecs(clip.end - clip.start)}</span>
                  <button className="clip-remove" onClick={e => { e.stopPropagation(); removeClip(clip.id) }}>×</button>
                </div>
              </div>
            ))
          )}

          {clips.length > 0 && (
            <div className="clip-actions">
              {shareUrl && (
                <>
                  <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600, color: 'var(--foreground)' }}>Your Highlight Video</p>
                  <input
                    readOnly
                    value={shareUrl}
                    className="merge-name-input"
                    style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 0 }}
                    onFocus={e => e.target.select()}
                  />
                </>
              )}
            </div>
          )}
        </div>

        {/* Sticky bottom bar — always visible once video is loaded */}
        <div className="se-mobile-sticky-bar">
          <button
            className={`btn-primary se-mobile-sticky-btn se-mobile-sticky-highlight${highlightFlash ? ' flash' : ''}`}
            onClick={dropHighlight}
            disabled={!playerReady}
          >
            ◆ Highlight
          </button>
          {clips.length > 0 && (
            <button className="btn-ghost se-mobile-sticky-btn se-mobile-sticky-copy" onClick={copyLink} disabled={!shareUrl}>
              {copied ? '✓ Copied!' : 'Copy link'}
            </button>
          )}
        </div>
      </div>
      </>
    )
  }

  return (
    <div className="spot-exporter">

      {/* Paywall modal */}
      {showPaywall && <PaywallModal
        onClose={() => setShowPaywall(false)}
        checkoutLoading={checkoutLoading} onCheckout={startCheckout}
        paywallKey={paywallKey} setPaywallKey={setPaywallKey}
        paywallKeyError={paywallKeyError} setPaywallKeyError={setPaywallKeyError}
        paywallKeyLoading={paywallKeyLoading} onActivateKey={activateKey}
      />}

      {/* ── Left: player + controls ── */}      <div className="se-main">
        <div className="player-wrapper">
          <div id={playerIdRef.current} style={{ width: '100%', height: '100%' }} />
        </div>

        <div className="controls-panel">
          {/* Header row */}
          <div className="transport">
            <span className="player-filename">YouTube · {videoId}</span>
            {isPro && <span className="cs-pro-badge">◆ Pro</span>}
            <div className="transport-spacer" />
            <button
              className="btn-ghost btn-sm"
              onClick={() => { setVideoId(null); setUrl(''); setClips([]) }}
            >
              Change video
            </button>
          </div>

          {/* Transport row */}
          <div className="transport">
            <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime - 5)} title="←5s" disabled={!playerReady}>⟨⟨</button>
            <button
              className="btn-primary transport-btn transport-play"
              disabled={!playerReady}
              onClick={() => {
                if (!playerRef.current) return
                const state = playerRef.current.getPlayerState?.()
                if (state === 1) playerRef.current.pauseVideo?.()
                else playerRef.current.playVideo?.()
              }}
            >▶</button>
            <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime + 5)} title="+5s" disabled={!playerReady}>⟩⟩</button>
            <span className="transport-time">{formatSecs(currentTime)}</span>
            <span className="transport-sep">/</span>
            <span className="transport-time transport-dur">{formatSecs(duration)}</span>
            <div className="transport-spacer" />
            <button
              className={`highlight-btn${highlightFlash ? ' flash' : ''}`}
              onClick={dropHighlight}
              disabled={!playerReady}
              title="Drop highlight ±5s (H)"
            >
              ◆ Highlight
            </button>
          </div>

          <div className="timeline-wrapper">
            <TimelineTrack
              duration={duration || 1}
              winStart={winStart}
              winEnd={winEnd === 0 ? (duration || 1) : winEnd}
              clips={clips}
              selectedClipId={selectedClipId}
              currentTime={currentTime}
              onSeek={seekTo}
              onClipChange={(id, start, end) => {
                setClips(prev => prev.map(c => {
                  if (c.id !== id) return c
                  const dur = duration || 1e9
                  return {
                    ...c,
                    start: start !== null ? Math.max(0, Math.min(c.end - 0.1, start)) : c.start,
                    end: end !== null ? Math.min(dur, Math.max(c.start + 0.1, end)) : c.end,
                  }
                }))
              }}
              onSelectClip={(id) => {
                if (id === null) { setSelectedClipId(null); return }
                selectClip(id)
              }}
              onZoomPan={({ newWinStart, newWinEnd }) => {
                setWinStart(newWinStart)
                setWinEnd(newWinEnd)
              }}
              height={72}
            />
          </div>

          <div className="tl-zoom-bar">
            <svg className="tl-zoom-icon" viewBox="0 0 20 14" fill="none">
              <rect x="0.5" y="0.5" width="19" height="13" rx="2" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="5" y1="0.5" x2="5" y2="13.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="15" y1="0.5" x2="15" y2="13.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="0" y1="7" x2="20" y2="7" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            <input
              type="range"
              className="tl-zoom-slider"
              min={-100}
              max={100}
              step={1}
              value={(() => {
                if (!duration) return 0
                const winDur = (winEnd === 0 ? duration : winEnd) - winStart
                return Math.round(Math.log2(60 / Math.max(0.5, winDur)) * 20)
              })()}
              onChange={e => {
                if (!duration) return
                const v = parseFloat(e.target.value)
                const newDur = Math.max(0.5, Math.min(duration, 60 / Math.pow(2, v / 20)))
                const pivot = currentTime
                const ns = Math.max(0, Math.min(duration - newDur, pivot - newDur / 2))
                setWinStart(ns)
                setWinEnd(Math.min(duration, ns + newDur))
              }}
            />
            <span className="tl-zoom-pct">
              {duration > 0 ? `${Math.round((60 / Math.max(0.5, (winEnd === 0 ? duration : winEnd) - winStart)) * 100)}%` : '100%'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Right: clip queue ── */}
      <div className="se-queue">
        <div className="clip-list" style={{ marginTop: 0 }}>
          <div className="clip-list-header">
            <span className="clip-list-title">{clips.length} clip{clips.length !== 1 ? 's' : ''}</span>
          </div>

          {clips.length === 0 ? (
            <div className="se-queue-empty">
              <p>No clips yet.</p>
              <p>Press <kbd>H</kbd> while watching to drop a highlight.</p>
            </div>
          ) : (
            clips.map((clip, idx) => {
              const selected = clip.id === selectedClipId
              const isDragging = dragReorder?.fromIdx === idx
              const isDropTarget = dragReorder && dragReorder.overIdx === idx && dragReorder.fromIdx !== idx
              return (
                <div
                  key={clip.id}
                  className={`clip-row${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}${isDropTarget ? ' drop-target' : ''}`}
                  draggable
                  onDragStart={e => onRowDragStart(e, idx)}
                  onDragOver={e => onRowDragOver(e, idx)}
                  onDrop={e => onRowDrop(e, idx)}
                  onDragEnd={onRowDragEnd}
                  onClick={() => selectClip(clip.id)}
                >
                  <span className="clip-drag-handle" title="Drag to reorder">⠿</span>
                  <span className="clip-num">{idx + 1}</span>
                  {editingClipId === clip.id ? (
                    <input
                      className="clip-label-input editing"
                      value={clip.name}
                      autoFocus
                      onChange={e => renameClip(clip.id, e.target.value)}
                      onBlur={() => setEditingClipId(null)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditingClipId(null) }}
                      onClick={e => e.stopPropagation()}
                      placeholder={`clip ${idx + 1}`}
                    />
                  ) : (
                    <span className="clip-label-text">{clip.name || `clip ${idx + 1}`}</span>
                  )}
                  <button
                    className="clip-edit-name"
                    title="Rename clip"
                    onClick={e => { e.stopPropagation(); setEditingClipId(clip.id) }}
                  >
                    <svg viewBox="0 0 16 16" fill="none" width="12" height="12">
                      <path d="M11.5 2.5a1.414 1.414 0 0 1 2 2L5 13H3v-2L11.5 2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  <span className="clip-range">{formatSecs(clip.start)} → {formatSecs(clip.end)}</span>
                  <span className="clip-dur">{formatSecs(clip.end - clip.start)}</span>
                  <button className="clip-remove" onClick={e => { e.stopPropagation(); removeClip(clip.id) }} title="Remove">×</button>
                </div>
              )
            })
          )}

          {clips.length > 0 && (
            <div className="clip-actions">
              {shareUrl && (
                <>
                  <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600, color: 'var(--foreground)' }}>Your Highlight Video</p>
                  <input
                    readOnly
                    value={shareUrl}
                    className="merge-name-input"
                    style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}
                    onFocus={e => e.target.select()}
                  />
                </>
              )}
              <button
                className="btn-primary export-btn"
                onClick={copyLink}
                disabled={!shareUrl}
              >
                {copied ? '✓ Copied!' : 'Copy link'}
              </button>
              {shareUrl && (
                <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.4 }}>
                  Use this link to watch or re-edit your highlights
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
