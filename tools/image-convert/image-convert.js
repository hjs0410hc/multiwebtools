async function convertImage(file, type, quality, maxWidth) {
  const bitmap = await loadImage(file);
  const sourceWidth = bitmap.naturalWidth;
  const sourceHeight = bitmap.naturalHeight;
  const scale = maxWidth > 0 ? Math.min(1, maxWidth / sourceWidth) : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));
  const context = canvas.getContext('2d');
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) => { canvas.toBlob(resolve, type, quality); });
  if (!blob) throw new Error('변환 실패');
  // 지원하지 않는 형식을 요청하면 브라우저가 PNG를 돌려줍니다.
  if (blob.type !== type) {
    throw Object.assign(new Error('지원하지 않는 형식'), { userMessage: '이 브라우저는 선택한 형식으로 저장할 수 없습니다. 다른 형식을 고르세요.' });
  }
  return { blob, width: canvas.width, height: canvas.height };
}

// <img>로 읽으면 사진의 회전 정보가 적용되고 SVG도 처리할 수 있습니다.
async function loadImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
