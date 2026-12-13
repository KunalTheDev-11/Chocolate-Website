export const CLIP_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261210_171916_9f530c06-4809-4ecf-9052-1e9b716f0c8e.mp4';

export const STILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261210_171720_a6fb38d4-4bf8-4a45-b2ae-01b97577a138.png&w=810&q=85';

export function createDecoderWorker(): Worker {
  const localMp4boxUrl = new URL('./vendor/mp4box.all.min.js', document.baseURI).href;
  const cdnMp4boxUrl = 'https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js';

  const workerCode = `
'use strict';
try {
  importScripts(${JSON.stringify(localMp4boxUrl)});
} catch (_e) {
  importScripts(${JSON.stringify(cdnMp4boxUrl)});
}

const CLIP_URL = ${JSON.stringify(CLIP_URL)};
const FPS = 25;
const OUT_W = 810;
const OUT_H = 1080;
const POOL_SIZE = 4;

async function run() {
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({ err: 'WebCodecs or OffscreenCanvas unsupported' });
    return;
  }

  const res = await fetch(CLIP_URL, { mode: 'cors' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = await res.arrayBuffer();
  buf.fileStart = 0;

  const mp4 = MP4Box.createFile();
  let track = null;
  let description = null;
  const allSamples = [];

  await new Promise((resolve, reject) => {
    mp4.onError = (e) => reject(new Error(String(e)));
    mp4.onReady = (info) => {
      try {
        track = info.videoTracks && info.videoTracks[0];
        if (!track) throw new Error('No video track found');

        const trak = mp4.getTrackById(track.id);
        const entry = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd && trak.mdia.minf.stbl.stsd.entries[0];
        const box = entry && (entry.avcC || entry.hvcC || entry.vpcC || entry.av1C);
        if (!box) throw new Error('Missing avcC box');

        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(stream);
        description = new Uint8Array(stream.buffer, 8, stream.position - 8);

        mp4.setExtractionOptions(track.id, null, { nbSamples: 100000 });
        mp4.start();
      } catch (err) {
        reject(err);
      }
    };
    mp4.onSamples = (_id, _user, samples) => {
      for (let i = 0; i < samples.length; i++) {
        allSamples.push(samples[i]);
      }
    };
    mp4.appendBuffer(buf);
    mp4.flush();
    resolve();
  });

  if (!track || !description || allSamples.length === 0) {
    throw new Error('Demux produced no video samples');
  }

  // Pool of OffscreenCanvas encoders so JPEG encoding runs concurrently across browser threads
  const freeCanvases = [];
  for (let p = 0; p < POOL_SIZE; p++) {
    const c = new OffscreenCanvas(OUT_W, OUT_H);
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('2D OffscreenCanvas unavailable');
    freeCanvases.push({ c, ctx });
  }

  const encodeQueue = [];
  let activeEncodes = 0;
  let encodeError = null;
  let drainResolvers = [];

  function notifyDrained() {
    if (activeEncodes === 0 && encodeQueue.length === 0) {
      const list = drainResolvers;
      drainResolvers = [];
      for (let i = 0; i < list.length; i++) list[i]();
    }
  }

  function pumpEncodes() {
    while (freeCanvases.length > 0 && encodeQueue.length > 0 && !encodeError) {
      const slot = freeCanvases.pop();
      const item = encodeQueue.shift();
      activeEncodes++;
      try {
        slot.ctx.drawImage(item.frame, 0, 0, OUT_W, OUT_H);
      } catch (err) {
        encodeError = err;
        try { item.frame.close(); } catch (_) {}
        freeCanvases.push(slot);
        activeEncodes--;
        notifyDrained();
        return;
      }
      item.frame.close();

      slot.c.convertToBlob({ type: 'image/jpeg', quality: 0.9 }).then(
        (blob) => {
          self.postMessage({ i: item.i, blob });
          freeCanvases.push(slot);
          activeEncodes--;
          pumpEncodes();
          notifyDrained();
        },
        (err) => {
          encodeError = err;
          freeCanvases.push(slot);
          activeEncodes--;
          while (encodeQueue.length > 0) {
            const leftover = encodeQueue.shift();
            try { leftover.frame.close(); } catch (_) {}
          }
          notifyDrained();
        }
      );
    }
  }

  let decodeError = null;
  const decoder = new VideoDecoder({
    output(frame) {
      const i = Math.round((frame.timestamp / 1e6) * FPS);
      encodeQueue.push({ i, frame });
      pumpEncodes();
    },
    error(err) {
      decodeError = err;
    },
  });

  const config = {
    codec: track.codec,
    codedWidth: track.video ? track.video.width : track.track_width,
    codedHeight: track.video ? track.video.height : track.track_height,
    description,
  };

  decoder.configure(config);

  for (let idx = 0; idx < allSamples.length; idx++) {
    if (decodeError) throw decodeError;
    if (encodeError) throw encodeError;

    // Backpressure so VideoFrame pool stays bounded while feeding all 4 parallel encoders
    while (decoder.decodeQueueSize >= 16 || encodeQueue.length >= 16) {
      await new Promise((r) => setTimeout(r, 1));
      if (decodeError) throw decodeError;
      if (encodeError) throw encodeError;
    }

    const s = allSamples[idx];
    decoder.decode(
      new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: Math.round((s.cts * 1e6) / s.timescale),
        duration: Math.round((s.duration * 1e6) / s.timescale),
        data: s.data,
      })
    );
  }

  await decoder.flush();
  if (decodeError) throw decodeError;
  decoder.close();

  if (activeEncodes > 0 || encodeQueue.length > 0) {
    await new Promise((resolve) => {
      drainResolvers.push(resolve);
    });
  }
  if (encodeError) throw encodeError;

  self.postMessage({ done: true });
}

run().catch((err) => {
  self.postMessage({ err: err && err.message ? err.message : String(err) });
});
`;

  const blob = new Blob([workerCode], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return worker;
}
