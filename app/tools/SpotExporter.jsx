import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { getFFmpeg, fetchFile } from './ffmpeg'
import { getFingerprint } from './fingerprint'

function PaywallModal({ onClose, paywallEmail, setPaywallEmail, paywallEmailLoading, paywallEmailSent, paywallEmailError, onRequestKey, paywallKey, setPaywallKey, paywallKeyError, setPaywallKeyError, paywallKeyLoading, onActivateKey }) {
  return createPortal(
    <div className="cs-paywall-overlay" onClick={onClose}>
      <div className="cs-paywall-modal" onClick={e => e.stopPropagation()}>
        <button className="cs-paywall-close" onClick={onClose}>✕</button>
        <div className="cs-paywall-lock">◆</div>
        <h2 className="cs-paywall-title">Unlock unlimited highlights</h2>
        <p className="cs-paywall-desc">You've used your 5 free highlights. Enter your email and we'll send you a free Pro key.</p>
        {paywallEmailSent ? (
          <p style={{ color: '#16a34a', fontWeight: 600, fontSize: 14, margin: '0 0 16px' }}>✓ Check your email for your key!</p>
        ) : (
          <>
            <div className="cs-paywall-key-row" style={{ marginBottom: 8 }}>
              <input
                className="cs-paywall-key-input"
                type="email"
                placeholder="your@email.com"
                value={paywallEmail}
                onChange={e => setPaywallEmail(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') onRequestKey(paywallEmail) }}
                autoFocus
              />
              <button
                className="cs-paywall-pay-btn"
                style={{ width: 'auto', padding: '10px 16px', whiteSpace: 'nowrap' }}
                onClick={() => onRequestKey(paywallEmail)}
                disabled={paywallEmailLoading || !paywallEmail.includes('@')}
              >
                {paywallEmailLoading ? '...' : 'Get key'}
              </button>
            </div>
            {paywallEmailError && <p className="cs-paywall-key-error">{paywallEmailError}</p>}
          </>
        )}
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

const HIGHLIGHT_PAD = 5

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

// ── Shared timeline track ─────────────────────────────────────────────────
function TimelineTrack({
  duration, winStart, winEnd,
  clips, selectedClipId, currentTime,
  onSeek, onClipChange, onSelectClip,
  onZoomPan, // ({ newWinStart, newWinEnd }) => void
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

  // ── Mouse events ──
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
        if (hit.type === 'start') {
          onClipChange(hit.clipId, sec, null)
        } else {
          onClipChange(hit.clipId, null, sec)
        }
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

    // Pan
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
    // click inside a clip selects it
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

  // ── Touch events ──
  function onTouchStart(e) {
    if (e.touches.length === 2) {
      // Pinch start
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

      // Scrub / pan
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

  // Build ticks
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
      {/* Clips */}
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

      {/* Ticks */}
      {ticks.map(({ t, x, label }) => (
        <div key={t} className="tl-track-tick" style={{ left: x }}>
          <div className="tl-track-tick-line" />
          <span className="tl-track-tick-label">{label}</span>
        </div>
      ))}

      {/* Playhead */}
      {playVisible && (
        <div className="tl-track-playhead" style={{ left: playX }} />
      )}
    </div>
  )
}



export default function SpotExporter() {
  const isMobile = useIsMobile()
  const [fileObj, setFileObj] = useState(null)
  const [fileName, setFileName] = useState('')
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [clips, setClips] = useState([])
  const [exporting, setExporting] = useState(false)
  const [exportResults, setExportResults] = useState([])
  const [exportingOne, setExportingOne] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [ffmpegProgress, setFfmpegProgress] = useState(0)
  const [ffmpegStatus, setFfmpegStatus] = useState('')
  const [dirHandle, setDirHandle] = useState(null)
  const objectUrlRef = useRef(null)
  const [videoSrc, setVideoSrc] = useState(null)

  const [winStart, setWinStart] = useState(0)
  const [winEnd, setWinEnd] = useState(0)
  const [selectedClipId, setSelectedClipId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [editingClipId, setEditingClipId] = useState(null)
  const dragReorder = null
  const [isPro, setIsPro] = useState(false)
  const [showPaywall, setShowPaywall] = useState(false)
  const [paywallKey, setPaywallKey] = useState('')
  const [paywallKeyError, setPaywallKeyError] = useState('')
  const [paywallKeyLoading, setPaywallKeyLoading] = useState(false)
  const [paywallEmail, setPaywallEmail] = useState('')
  const [paywallEmailLoading, setPaywallEmailLoading] = useState(false)
  const [paywallEmailSent, setPaywallEmailSent] = useState(false)
  const [paywallEmailError, setPaywallEmailError] = useState('')

  // Flash feedback when H is pressed
  const [highlightFlash, setHighlightFlash] = useState(false)

  const videoRef = useRef(null)

  // Initialize window to first 60s (or full duration if shorter)
  useEffect(() => {
    if (duration > 0 && winEnd === 0) {
      setWinStart(0)
      setWinEnd(Math.min(60, duration))
    }
  }, [duration])

  // Check pro status on mount
  useEffect(() => {
    const key = localStorage.getItem('cs_pro_key')
    if (!key) return
    getFingerprint().then(fingerprint => {
      fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, fingerprint }),
      }).then(r => r.json()).then(d => { if (d.valid) setIsPro(true) }).catch(() => {})
    })
  }, [])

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

  async function requestKey(email) {
    setPaywallEmailLoading(true)
    setPaywallEmailError('')
    try {
      const res = await fetch('/api/request-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (res.ok) {
        setPaywallEmailSent(true)
      } else {
        setPaywallEmailError('Something went wrong. Try again.')
      }
    } catch {
      setPaywallEmailError('Something went wrong. Try again.')
    }
    setPaywallEmailLoading(false)
  }

  function dropHighlight(atTime) {
    if (!duration) return
    if (!isPro && clips.length >= 5) { setShowPaywall(true); return }
    const start = Math.max(0, atTime - HIGHLIGHT_PAD)
    const end = Math.min(duration, atTime + HIGHLIGHT_PAD)
    if (end - start < 0.5) return
    const id = Date.now()
    setClips(prev => [...prev, { id, name: '', start, end, pin: atTime }])
    setHighlightFlash(true)
    setTimeout(() => setHighlightFlash(false), 300)
    if (typeof gtag !== 'undefined') gtag('event', 'highlight_added', { clip_count: clips.length + 1 })
  }

  function loadFile(file) {
    if (!file) return
    setLoading(false)
    setFileObj(null)
    setClips([])
    setExportResults([])
    setWinStart(0)
    setWinEnd(0)
    setCurrentTime(0)
    setDuration(0)
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const objUrl = URL.createObjectURL(file)
    objectUrlRef.current = objUrl
    setFileObj(file)
    setFileName(file.name.replace(/\.[^.]+$/, ''))
    setVideoSrc(objUrl)
    if (typeof gtag !== 'undefined') gtag('event', 'video_loaded', { file_type: file.type })
  }

  function onDrop(e) {
    const file = e.dataTransfer.files[0]
    if (file) loadFile(file)
  }

  function onFileInput(e) {
    const file = e.target.files[0]
    if (!file) return
    setLoading(true)
    // yield to browser to paint the loading state before the file read blocks
    setTimeout(() => loadFile(file), 0)
  }

  function togglePlay() {
    if (!videoRef.current) return
    if (videoRef.current.paused) { videoRef.current.play(); setPlaying(true) }
    else { videoRef.current.pause(); setPlaying(false) }
  }

  function changeRate(rate) {
    if (videoRef.current) videoRef.current.playbackRate = rate
    setPlaybackRate(rate)
  }

  function seekTo(sec) {
    const clamped = Math.max(0, Math.min(duration, sec))
    if (!videoRef.current) return
    videoRef.current.currentTime = clamped
    setCurrentTime(clamped)
  }

  function removeClip(id) {
    setClips(prev => prev.filter(c => c.id !== id))
    setSelectedClipId(prev => prev === id ? null : prev)
  }
  function renameClip(id, name) { setClips(prev => prev.map(c => c.id === id ? { ...c, name } : c)) }
  function selectClip(id) {
    setSelectedClipId(prev => prev === id ? null : id)
    const clip = clips.find(c => c.id === id)
    if (!clip) return
    seekTo(clip.start)
    // Pan the timeline so the clip is visible and centered
    const clipDur = clip.end - clip.start
    const curWinDur = (winEnd === 0 ? 0 : winEnd) - winStart
    // Use the current window size, but make sure it's at least as wide as the clip
    const winDur = Math.max(curWinDur, clipDur * 1.5)
    const mid = (clip.start + clip.end) / 2
    const newStart = Math.max(0, mid - winDur / 2)
    const newEnd = newStart + winDur
    setWinStart(newStart)
    setWinEnd(newEnd)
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
    if (fromIdx === toIdx) { setDragReorder(null); return }
    setClips(prev => {
      const next = [...prev]
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, moved)
      return next
    })
    setDragReorder(null)
  }

  function onRowDragEnd() {
    setDragReorder(null)
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'Escape') { setMaximized(false); setSelectedClipId(null); return }
      if (e.key === 'h' || e.key === 'H') dropHighlight(currentTime)
      if (e.key === ' ') { e.preventDefault(); togglePlay() }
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
        if (currentIdx === -1) {
          nextIdx = e.key === 'ArrowDown' ? 0 : clips.length - 1
        } else {
          nextIdx = e.key === 'ArrowDown'
            ? Math.min(clips.length - 1, currentIdx + 1)
            : Math.max(0, currentIdx - 1)
        }
        const nextClip = clips[nextIdx]
        setSelectedClipId(nextClip.id)
        seekTo(nextClip.start)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [currentTime, duration, selectedClipId])

  async function pickFolder() {
    try {
      const handle = await window.showDirectoryPicker({ mode: 'readwrite' })
      setDirHandle(handle)
      return handle
    } catch {
      return null
    }
  }

  function todayString() {
    return new Date().toISOString().slice(0, 10)
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob)
    // iOS Safari/Chrome don't support the download attribute — open in new tab
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      return
    }
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.target = '_blank'
    a.rel = 'noopener'
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  async function saveBlob(handle, filename, blob) {
    if (!handle) {
      downloadBlob(blob, filename)
      return
    }
    const today = todayString()
    const dateDir = await handle.getDirectoryHandle(today, { create: true })
    const file = await dateDir.getFileHandle(filename, { create: true })
    const writable = await file.createWritable()
    await writable.write(blob)
    await writable.close()
  }

  async function exportAll() {
    if (!fileObj || clips.length === 0) return
    const handle = isMobile ? null : (dirHandle || await pickFolder())
    if (!isMobile && !handle) return
    setExporting(true)
    setExportResults([])
    if (typeof gtag !== 'undefined') gtag('event', 'export_started', { export_type: 'separate', clip_count: clips.length })
    setFfmpegProgress(0)
    setFfmpegStatus('Loading ffmpeg…')
    try {
      const ff = await getFFmpeg(({ progress }) => setFfmpegProgress(Math.round(progress * 100)))
      setFfmpegStatus('Writing file…')
      const inputName = 'input.mp4'
      await ff.writeFile(inputName, await fetchFile(fileObj))
      const today = todayString()
      const results = []
      for (let i = 0; i < clips.length; i++) {
        const clip = clips[i]
        const outName = `clip_${i}.mp4`
        setFfmpegStatus(`Exporting clip ${i + 1} of ${clips.length}…`)
        await ff.exec([
          '-ss', String(clip.start),
          '-i', inputName,
          '-t', String(clip.end - clip.start),
          '-c', 'copy',
          outName,
        ])
        const data = await ff.readFile(outName)
        const blob = new Blob([data.buffer], { type: 'video/mp4' })
        const filename = clip.name.trim()
          ? clip.name.trim().replace(/\.mp4$/i, '') + '.mp4'
          : `${today}.clip${i + 1}.mp4`
        await saveBlob(handle, filename, blob)
        await ff.deleteFile(outName)
        results.push({ index: i, label: filename, ok: true })
        setExportResults([...results])
      }
      await ff.deleteFile(inputName)
      setFfmpegStatus('Done')
    } catch (err) {
      setFfmpegStatus(`Error: ${err.message}`)
      console.error(err)
    } finally {
      setExporting(false)
    }
  }

  async function exportAsOne() {
    if (!fileObj || clips.length === 0) return
    const handle = isMobile ? null : (dirHandle || await pickFolder())
    if (!isMobile && !handle) return
    setExportingOne(true)
    if (typeof gtag !== 'undefined') gtag('event', 'export_started', { export_type: 'merged', clip_count: clips.length })
    setFfmpegProgress(0)
    setFfmpegStatus('Loading ffmpeg…')
    try {
      const ff = await getFFmpeg(({ progress }) => setFfmpegProgress(Math.round(progress * 100)))
      setFfmpegStatus('Writing file…')
      const inputName = 'input.mp4'
      await ff.writeFile(inputName, await fetchFile(fileObj))
      const sorted = [...clips].sort((a, b) => a.start - b.start)
      const segNames = []
      for (let i = 0; i < sorted.length; i++) {
        const clip = sorted[i]
        const segName = `seg_${i}.mp4`
        setFfmpegStatus(`Cutting segment ${i + 1} of ${sorted.length}…`)
        await ff.exec([
          '-ss', String(clip.start),
          '-i', inputName,
          '-t', String(clip.end - clip.start),
          '-c', 'copy',
          segName,
        ])
        segNames.push(segName)
      }
      const listContent = segNames.map(n => `file '${n}'`).join('\n')
      await ff.writeFile('list.txt', listContent)
      setFfmpegStatus('Merging segments…')
      await ff.exec(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'output.mp4'])
      const data = await ff.readFile('output.mp4')
      const blob = new Blob([data.buffer], { type: 'video/mp4' })
      const filename = `${todayString()}.combined.mp4`
      await saveBlob(handle, filename, blob)
      for (const n of segNames) await ff.deleteFile(n)
      await ff.deleteFile('list.txt')
      await ff.deleteFile('output.mp4')
      await ff.deleteFile(inputName)
      setFfmpegStatus('Done')
    } catch (err) {
      setFfmpegStatus(`Error: ${err.message}`)
      console.error(err)
    } finally {
      setExportingOne(false)
    }
  }

  const busy = exporting || exportingOne

  function requestExportAll() { exportAll() }
  function requestExportAsOne() { exportAsOne() }

  if (!fileObj) {
    return (
      <div
        className={`drop-zone${dragOver ? ' drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        {loading ? (
          <div className="drop-zone-inner">
            <div className="drop-loading-spinner" />
            <p className="drop-title">Loading video…</p>
            <p className="drop-sub">Reading from your library</p>
          </div>
        ) : (
          <div className="drop-zone-inner">
            <div className="drop-icon">🎬</div>
            <p className="drop-title">Drop a video file here</p>
            <p className="drop-sub">MP4 · MOV · MKV — stays on your device</p>
            <label className="btn-primary drop-browse">
              {isMobile ? 'Choose video' : 'Browse…'}
              <input type="file" accept="video/*" style={{ display: 'none' }} onChange={onFileInput} />
            </label>
          </div>
        )}
      </div>
    )
  }

  // ── Mobile layout ────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        {showPaywall && <PaywallModal
          onClose={() => setShowPaywall(false)}
          paywallEmail={paywallEmail} setPaywallEmail={setPaywallEmail}
          paywallEmailLoading={paywallEmailLoading} paywallEmailSent={paywallEmailSent}
          paywallEmailError={paywallEmailError} onRequestKey={requestKey}
          paywallKey={paywallKey} setPaywallKey={setPaywallKey}
          paywallKeyError={paywallKeyError} setPaywallKeyError={setPaywallKeyError}
          paywallKeyLoading={paywallKeyLoading} onActivateKey={activateKey}
        />}
        <div className="se-mobile">
        <div className="se-mobile-video">
          <video
            ref={videoRef}
            className="player-video"
            src={videoSrc}
            onLoadedMetadata={e => setDuration(e.target.duration)}
            onTimeUpdate={e => setCurrentTime(e.target.currentTime)}
            onEnded={() => setPlaying(false)}
            onPause={() => setPlaying(false)}
            onPlay={() => setPlaying(true)}
            playsInline
          />
        </div>

        {/* Mobile controls */}
        <div className="se-mobile-controls">
          <div className="se-mobile-top">
            <span className="player-filename">{fileName}</span>
            <button className="btn-ghost btn-sm" onClick={() => { setFileObj(null); setClips([]) }}>Change</button>
          </div>

          <div className="se-mobile-transport">
            <button className="btn-primary se-mobile-play" onClick={togglePlay}>
              {playing ? '⏸' : '▶'}
            </button>
            <span className="se-mobile-time">{formatSecs(currentTime)}</span>
            <div className="speed-group">
              {[1, 1.5, 2].map(r => (
                <button key={r} className={`speed-btn${playbackRate === r ? ' active' : ''}`} onClick={() => changeRate(r)}>
                  {r === 1 ? '1×' : `${r}×`}
                </button>
              ))}
            </div>
          </div>

          {/* Zoomable timeline */}
          <div className="timeline-wrapper">
            <TimelineTrack
              duration={duration}
              winStart={winStart}
              winEnd={winEnd === 0 ? duration : winEnd}
              clips={clips}
              selectedClipId={selectedClipId}
              currentTime={currentTime}
              onSeek={seekTo}
              onClipChange={(id, start, end) => {
                setClips(prev => prev.map(c => {
                  if (c.id !== id) return c
                  return {
                    ...c,
                    start: start !== null ? Math.max(0, Math.min(c.end - 0.1, start)) : c.start,
                    end: end !== null ? Math.min(duration, Math.max(c.start + 0.1, end)) : c.end,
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
        <div className="se-mobile-queue" style={{ paddingBottom: 72 }}>
          <div className="clip-list-header">
            <span className="clip-list-title">{clips.length} clip{clips.length !== 1 ? 's' : ''}</span>
            {busy && ffmpegStatus
              ? <span className="export-dir">{ffmpegStatus}{ffmpegProgress > 0 && ffmpegProgress < 100 ? ` ${ffmpegProgress}%` : ''}</span>
              : dirHandle
                ? <span className="export-dir">→ {dirHandle.name}/</span>
                : null
            }
          </div>

          {clips.length === 0 ? (
            <div className="se-queue-empty">
              <p>No clips yet — tap Highlight while watching.</p>
            </div>
          ) : (
            clips.map((clip, idx) => {
              const result = exportResults.find(r => r.index === idx)
              return (
                <div
                  key={clip.id}
                  className={`clip-row clip-row-mobile${clip.id === selectedClipId ? ' selected' : ''}${result ? (result.ok ? ' exported' : ' export-err') : ''}`}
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
                    <span className="clip-dur">{formatSecs(clip.end - clip.start)}</span>
                    {result && <span className="clip-status">{result.ok ? '✓' : '✗'}</span>}
                    <button className="clip-remove" onClick={e => { e.stopPropagation(); removeClip(clip.id) }}>×</button>
                  </div>
                </div>
              )
            })
          )}

          {clips.length > 0 && (
            <div className="clip-actions" />
          )}
        </div>

        {/* Sticky bottom bar */}
        <div className="se-mobile-sticky-bar">
          <button
            className={`btn-primary se-mobile-sticky-btn se-mobile-sticky-highlight${highlightFlash ? ' flash' : ''}`}
            onClick={() => dropHighlight(currentTime)}
          >
            ◆ Highlight
          </button>
          <button
            className="btn-primary se-mobile-sticky-btn"
            disabled={busy || clips.length === 0}
            onClick={requestExportAsOne}
          >
            {exportingOne ? (ffmpegStatus || 'Merging…') : 'Export'}
          </button>
        </div>
      </div>
      </>
    )
  }

  return (
    <div className={`spot-exporter${maximized ? ' maximized' : ''}`}>

      {showPaywall && <PaywallModal
        onClose={() => setShowPaywall(false)}
        paywallEmail={paywallEmail} setPaywallEmail={setPaywallEmail}
        paywallEmailLoading={paywallEmailLoading} paywallEmailSent={paywallEmailSent}
        paywallEmailError={paywallEmailError} onRequestKey={requestKey}
        paywallKey={paywallKey} setPaywallKey={setPaywallKey}
        paywallKeyError={paywallKeyError} setPaywallKeyError={setPaywallKeyError}
        paywallKeyLoading={paywallKeyLoading} onActivateKey={activateKey}
      />}

      {/* ── Left: video + controls ── */}
      <div className="se-main">
        <div className="player-wrapper">
          <video
            ref={videoRef}
            className="player-video"
            src={videoSrc}
            onLoadedMetadata={e => setDuration(e.target.duration)}
            onTimeUpdate={e => setCurrentTime(e.target.currentTime)}
            onEnded={() => setPlaying(false)}
            onPause={() => setPlaying(false)}
            onPlay={() => setPlaying(true)}
            onRateChange={e => setPlaybackRate(e.target.playbackRate)}
          />
        </div>

        <div className="controls-panel">
          {/* Header row */}
          <div className="transport">
            <span className="player-filename">{fileName}</span>
            <div className="transport-spacer" />
            <button className="btn-ghost btn-sm" onClick={() => setMaximized(v => !v)} title={maximized ? 'Exit fullscreen' : 'Maximize'}>
              {maximized ? '⊡' : '⛶'}
            </button>
            <button className="btn-ghost btn-sm" onClick={() => { setFileObj(null); setClips([]); setMaximized(false) }}>
              Change file
            </button>
          </div>

          {/* Transport row */}
          <div className="transport">
            <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime - 5)} title="←5s">⟨⟨</button>
            <button className="btn-primary transport-btn transport-play" onClick={togglePlay}>
              {playing ? '⏸' : '▶'}
            </button>
            <button className="btn-ghost transport-btn" onClick={() => seekTo(currentTime + 5)} title="+5s">⟩⟩</button>
            <span className="transport-time">{formatSecs(currentTime)}</span>
            <span className="transport-sep">/</span>
            <span className="transport-time transport-dur">{formatSecs(duration)}</span>
            <div className="speed-group">
              {[1, 1.5, 2, 3].map(r => (
                <button key={r} className={`speed-btn${playbackRate === r ? ' active' : ''}`} onClick={() => changeRate(r)}>
                  {r === 1 ? '1×' : `${r}×`}
                </button>
              ))}
            </div>
            <div className="transport-spacer" />
            <button
              className={`highlight-btn${highlightFlash ? ' flash' : ''}`}
              onClick={() => dropHighlight(currentTime)}
              title="Drop highlight ±5s (H)"
            >
              ◆ Highlight
            </button>
          </div>

          <div className="timeline-wrapper">
            <TimelineTrack
              duration={duration}
              winStart={winStart}
              winEnd={winEnd === 0 ? duration : winEnd}
              clips={clips}
              selectedClipId={selectedClipId}
              currentTime={currentTime}
              onSeek={seekTo}
              onClipChange={(id, start, end) => {
                setClips(prev => prev.map(c => {
                  if (c.id !== id) return c
                  return {
                    ...c,
                    start: start !== null ? Math.max(0, Math.min(c.end - 0.1, start)) : c.start,
                    end: end !== null ? Math.min(duration, Math.max(c.start + 0.1, end)) : c.end,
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
            {busy && ffmpegStatus
              ? <span className="export-dir">{ffmpegStatus}{ffmpegProgress > 0 && ffmpegProgress < 100 ? ` ${ffmpegProgress}%` : ''}</span>
              : dirHandle
                ? <span className="export-dir">→ {dirHandle.name}/</span>
                : <button className="btn-ghost btn-sm" onClick={pickFolder}>Choose folder…</button>
            }
          </div>

          {clips.length === 0 ? (
            <div className="se-queue-empty">
              <p>No clips yet.</p>
              <p>Press <kbd>H</kbd> while watching to drop a highlight.</p>
            </div>
          ) : (
            clips.map((clip, idx) => {
              const result = exportResults.find(r => r.index === idx)
              const selected = clip.id === selectedClipId
              const isDragging = dragReorder?.fromIdx === idx
              const isDropTarget = dragReorder && dragReorder.overIdx === idx && dragReorder.fromIdx !== idx
              return (
                <div
                  key={clip.id}
                  className={`clip-row${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}${isDropTarget ? ' drop-target' : ''}${result ? (result.ok ? ' exported' : ' export-err') : ''}`}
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
                  <span className="clip-dur">{formatSecs(clip.end - clip.start)}</span>
                  {result && <span className="clip-status">{result.ok ? '✓' : '✗'}</span>}
                  <button className="clip-remove" onClick={e => { e.stopPropagation(); removeClip(clip.id) }} title="Remove">×</button>
                </div>
              )
            })
          )}

          {clips.length > 0 && (
            <div className="clip-actions">
              <button className="btn-primary export-btn" disabled={busy || clips.length === 0} onClick={requestExportAsOne}>
                {exportingOne ? ffmpegStatus || 'Merging…' : 'Export as one clip'}
              </button>
              <button className="btn-ghost export-btn" disabled={busy || clips.length === 0} onClick={requestExportAll}>
                {exporting ? ffmpegStatus || 'Exporting…' : `Export ${clips.length} separately`}
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
