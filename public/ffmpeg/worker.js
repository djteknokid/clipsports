// Classic worker — uses importScripts with UMD ffmpeg-core
importScripts('/ffmpeg/ffmpeg-core-umd.js');

let ffmpeg = null;

self.onmessage = async (e) => {
  const { id, type, data } = e.data;
  try {
    if (type === 'load') {
      ffmpeg = await createFFmpegCore({
        locateFile: (path) => {
          if (path.endsWith('.wasm')) return '/ffmpeg/ffmpeg-core-umd.wasm';
          return path;
        },
      });
      ffmpeg.setLogger(({ type, message }) => {
        self.postMessage({ id: null, type: 'log', data: { type, message } });
      });
      ffmpeg.setProgress(({ ratio }) => {
        self.postMessage({ id: null, type: 'progress', data: { ratio } });
      });
      self.postMessage({ id, type: 'load', data: true });
    } else if (type === 'exec') {
      const { args } = data;
      ffmpeg.exec(...args);
      const ret = ffmpeg.ret;
      ffmpeg.reset();
      self.postMessage({ id, type: 'exec', data: ret });
    } else if (type === 'writeFile') {
      ffmpeg.FS.writeFile(data.path, data.data);
      self.postMessage({ id, type: 'writeFile', data: true });
    } else if (type === 'readFile') {
      const result = ffmpeg.FS.readFile(data.path);
      self.postMessage({ id, type: 'readFile', data: result }, [result.buffer]);
    } else if (type === 'deleteFile') {
      ffmpeg.FS.unlink(data.path);
      self.postMessage({ id, type: 'deleteFile', data: true });
    }
  } catch (err) {
    self.postMessage({ id, type: 'error', data: err.message });
  }
};
