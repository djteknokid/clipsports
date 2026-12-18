import { useState, useRef } from 'react'
import { getFFmpeg, fetchFile } from './ffmpeg'

function formatSecs(s) {
  if (!s || isNaN(s)) return '0:00'
  s = Math.max(0, s)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

function formatBytes(b) {
  if (!b) return ''
  if (b > 1024 ** 3) return `${(b / 1024 ** 3).toFixed(1)} GB`
  if (b > 1024 ** 2) return `${(b / 1024 ** 2).toFixed(0)} MB`
  return `${(b / 1024).toFixed(0)} KB`
}

export default function MergeExporter() {
  const [videos, setVideos] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const [merging, setMerging] = useState(false)
  const [result, setResult] = useState(null)
  const [outputName, setOutputName] = useState('merged')
  const [mergeStatus, setMergeStatus] = useState('')

  const dragItem = useRef(null)

  function addFiles(files) {
    const videoFiles = Array.from(files).filter(f => f.type.startsWith('video/'))
    if (!videoFiles.length) return
    const newEntries = videoFiles.map(f => ({
      id: `${Date.now()}-${Math.random()}`,
      file: f,
      name: f.name.replace(/\.[^.]+$/, ''),
      duration: null,
      objectUrl: URL.createObjectURL(f),
      size: f.size,
    }))
    setVideos(prev => [...prev, ...newEntries])
    newEntries.forEach(entry => probeDuration(entry))
  }

  function probeDuration(entry) {
    const vid = document.createElement('video')
    vid.preload = 'metadata'
    vid.src = entry.objectUrl
    vid.onloadedmetadata = () => {
      setVideos(prev => prev.map(v => v.id === entry.id ? { ...v, duration: vid.duration } : v))
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  function onFileInput(e) {
    addFiles(e.target.files)
    e.target.value = ''
  }

  function removeVideo(id) {
    setVideos(prev => {
      const v = prev.find(x => x.id === id)
      if (v) URL.revokeObjectURL(v.objectUrl)
      return prev.filter(x => x.id !== id)
    })
  }

  function onDragStart(e, idx) {
    dragItem.current = idx
    e.dataTransfer.effectAllowed = 'move'
  }

  function onDragEnter(idx) {
    setVideos(prev => {
      if (dragItem.current === null || dragItem.current === idx) return prev
      const next = [...prev]
      const [moved] = next.splice(dragItem.current, 1)
      next.splice(idx, 0, moved)
      dragItem.current = idx
      return next
    })
  }

  function onDragEnd() { dragItem.current = null }

  async function mergeAll() {
    if (videos.length < 1) return
    setMerging(true)
    setResult(null)
    setMergeStatus('Loading ffmpeg…')
    try {
      const ff = await getFFmpeg()
      for (let i = 0; i < videos.length; i++) {
        setMergeStatus(`Writing file ${i + 1} of ${videos.length}…`)
        await ff.writeFile(`input_${i}.mp4`, await fetchFile(videos[i].file))
      }
      const listContent = videos.map((_, i) => `file 'input_${i}.mp4'`).join('\n')
      await ff.writeFile('list.txt', listContent)
      setMergeStatus('Merging…')
      await ff.exec(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'output.mp4'])
      const data = await ff.readFile('output.mp4')
      const blob = new Blob([data.buffer], { type: 'video/mp4' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${outputName.trim() || 'merged'}.mp4`
      a.click()
      URL.revokeObjectURL(url)
      for (let i = 0; i < videos.length; i++) await ff.deleteFile(`input_${i}.mp4`)
      await ff.deleteFile('list.txt')
      await ff.deleteFile('output.mp4')
      setResult({ ok: true })
      setMergeStatus('Done')
    } catch (err) {
      setResult({ ok: false, error: err.message })
      setMergeStatus(`Error: ${err.message}`)
      console.error(err)
    } finally {
      setMerging(false)
    }
  }

  const totalDuration = videos.reduce((sum, v) => sum + (v.duration || 0), 0)

  return (
    <div className="merge-exporter">
      <div
        className={`merge-dropzone${dragOver ? ' drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <span className="merge-drop-icon">+</span>
        <span className="merge-drop-label">Drop videos here or</span>
        <label className="btn-ghost btn-sm merge-browse">
          Browse…
          <input type="file" accept="video/*" multiple style={{ display: 'none' }} onChange={onFileInput} />
        </label>
      </div>

      {videos.length > 0 && (
        <>
          <div className="merge-list">
            <div className="merge-list-header">
              <span className="merge-list-title">
                {videos.length} video{videos.length !== 1 ? 's' : ''}
                {totalDuration > 0 && <span className="merge-total-dur"> · {formatSecs(totalDuration)} total</span>}
              </span>
              <span className="merge-hint">Drag to reorder</span>
            </div>
            {videos.map((v, idx) => (
              <div
                key={v.id}
                className="merge-row"
                draggable
                onDragStart={e => onDragStart(e, idx)}
                onDragEnter={() => onDragEnter(idx)}
                onDragEnd={onDragEnd}
                onDragOver={e => e.preventDefault()}
              >
                <span className="merge-handle">⠿</span>
                <span className="merge-num">{idx + 1}</span>
                <span className="merge-name">{v.name}</span>
                <span className="merge-meta">
                  {v.duration != null && formatSecs(v.duration)}
                  {v.size ? ` · ${formatBytes(v.size)}` : ''}
                </span>
                {!merging && <button className="clip-remove" onClick={() => removeVideo(v.id)} title="Remove">×</button>}
              </div>
            ))}
          </div>

          <div className="merge-actions">
            <input className="merge-name-input" value={outputName} onChange={e => setOutputName(e.target.value)} placeholder="Output filename…" />
            <button className="btn-primary export-btn" disabled={merging || videos.length === 0} onClick={mergeAll}>
              {merging ? mergeStatus || 'Merging…' : `Merge ${videos.length} video${videos.length !== 1 ? 's' : ''}`}
            </button>
          </div>

          {result && (
            <div className={`merge-result${result.ok ? '' : ' merge-result-err'}`}>
              {result.ok ? '✓ Download started' : `✗ ${result.error}`}
            </div>
          )}
        </>
      )}

      {videos.length === 0 && (
        <div className="merge-empty">
          <p>Add two or more video files to merge them into one.</p>
          <p className="merge-empty-sub">Order them by dragging rows. All files are joined in sequence without re-encoding.</p>
        </div>
      )}
    </div>
  )
}
