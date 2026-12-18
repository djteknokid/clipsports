import { fetchFile } from '@ffmpeg/util'

let worker = null
let pending = {}
let msgId = 0
let loaded = false
let progressCb = null

function getWorker() {
  if (worker) return worker
  worker = new Worker('/ffmpeg/worker.js')
  worker.onmessage = (e) => {
    const { id, type, data } = e.data
    if (type === 'log') return
    if (type === 'progress') {
      if (progressCb) progressCb({ progress: data.ratio })
      return
    }
    if (pending[id]) {
      if (type === 'error') {
        pending[id].reject(new Error(data))
      } else {
        pending[id].resolve(data)
      }
      delete pending[id]
    }
  }
  return worker
}

function send(type, data, transfer) {
  return new Promise((resolve, reject) => {
    const id = ++msgId
    pending[id] = { resolve, reject }
    getWorker().postMessage({ id, type, data }, transfer || [])
  })
}

const ff = {
  load: () => send('load', {}),
  exec: (args) => send('exec', { args }),
  writeFile: async (path, data) => {
    let buf
    if (data instanceof Uint8Array) {
      buf = data
    } else if (typeof data === 'string') {
      buf = new TextEncoder().encode(data)
    } else {
      buf = new Uint8Array(await data.arrayBuffer())
    }
    return send('writeFile', { path, data: buf }, [buf.buffer])
  },
  readFile: (path) => send('readFile', { path }),
  deleteFile: (path) => send('deleteFile', { path }),
  on: (event, cb) => { if (event === 'progress') progressCb = cb },
}

export async function getFFmpeg(onProgress) {
  if (onProgress) ff.on('progress', onProgress)
  if (!loaded) {
    await ff.load()
    loaded = true
  }
  return ff
}

export { fetchFile }
