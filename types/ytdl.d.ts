declare module "@distube/ytdl-core" {
  import type { Readable } from "stream";

  interface VideoFormat {
    itag: number;
    url?: string;
    mimeType?: string;
    container?: string;
    hasVideo: boolean;
    hasAudio: boolean;
    height?: number;
    audioBitrate?: number;
  }

  interface VideoDetails {
    title?: string;
  }

  interface VideoInfo {
    videoDetails: VideoDetails;
    formats: VideoFormat[];
  }

  class Ytdl {
    getInfo(url: string): Promise<VideoInfo>;
    download(url: string, options?: { format?: VideoFormat; quality?: string }): Readable;
  }

  export { Ytdl };
}
