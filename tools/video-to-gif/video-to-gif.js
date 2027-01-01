// vendor/gifenc.js: gifenc 1.0.3 (MIT, Matt DesLauriers)
const gifenc = exports;
const MAX_FRAMES = 1000;

// 동영상을 프레임 간격만큼 옮겨 가며 한 장씩 그려 GIF로 만듭니다.
async function videoToGif(url, { start, end, fps, maxWidth, colors, signal, onProgress }) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  try {
    await waitFor(video, 'loadeddata', signal, () => { video.src = url; });
    const scale = maxWidth ? Math.min(1, maxWidth / video.videoWidth) : 1;
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.imageSmoothingQuality = 'high';

    const gif = gifenc.GIFEncoder();
    const addFrame = createFrameWriter(gif, width, height, colors);
    const frames = Math.max(1, Math.round((end - start) * fps));
    for (let i = 0; i < frames; i += 1) {
      // 프레임 경계에서 앞뒤 장면이 섞이지 않게 간격의 가운데를 읽습니다.
      const time = Math.min(start + (i + 0.5) / fps, end);
      await waitFor(video, 'seeked', signal, () => { video.currentTime = time; });
      context.drawImage(video, 0, 0, width, height);
      // GIF의 시간 단위는 1/100초이므로 반올림 오차가 쌓이지 않게 누적 시각의 차이를 씁니다.
      const delay = Math.round((i + 1) * 100 / fps) - Math.round(i * 100 / fps);
      addFrame(context.getImageData(0, 0, width, height).data, delay * 10);
      onProgress(i + 1, frames);
    }
    gif.finish();
    return { blob: new Blob([gif.bytesView()], { type: 'image/gif' }), width, height, frames };
  } finally {
    video.removeAttribute('src');
    video.load();
  }
}

// 앞 프레임과 거의 같은 픽셀은 투명으로 남겨 파일 크기를 줄입니다.
function createFrameWriter(gif, width, height, colors) {
  const tolerance = 4;
  let drawn; // 각 픽셀을 마지막으로 실제 기록했을 때의 색

  return (pixels, delay) => {
    const palette = gifenc.quantize(pixels, colors - 1, { format: 'rgb565' });
    const indexes = gifenc.applyPalette(pixels, palette, 'rgb565');
    const transparentIndex = palette.length;
    palette.push([0, 0, 0]);

    if (drawn) {
      for (let i = 0, p = 0; i < indexes.length; i += 1, p += 4) {
        if (Math.abs(pixels[p] - drawn[p]) <= tolerance
          && Math.abs(pixels[p + 1] - drawn[p + 1]) <= tolerance
          && Math.abs(pixels[p + 2] - drawn[p + 2]) <= tolerance) {
          indexes[i] = transparentIndex;
        } else {
          drawn[p] = pixels[p];
          drawn[p + 1] = pixels[p + 1];
          drawn[p + 2] = pixels[p + 2];
        }
      }
    }
    gif.writeFrame(indexes, width, height, {
      palette, delay, transparent: Boolean(drawn), transparentIndex, dispose: 1,
    });
    drawn ??= pixels.slice();
  };
}

function waitFor(video, event, signal, action) {
  return new Promise((resolve, reject) => {
    const finish = (settle, value) => {
      clearTimeout(timer);
      video.removeEventListener(event, onEvent);
      video.removeEventListener('error', onError);
      signal.removeEventListener('abort', onAbort);
      settle(value);
    };
    const onEvent = () => finish(resolve);
    const onError = () => finish(reject, video.error ?? new Error('동영상 오류'));
    const onAbort = () => finish(reject, signal.reason);
    const timer = setTimeout(() => finish(reject, new Error('시간 초과')), 15000);
    if (signal.aborted) return onAbort();
    video.addEventListener(event, onEvent);
    video.addEventListener('error', onError);
    signal.addEventListener('abort', onAbort);
    action();
  });
}
