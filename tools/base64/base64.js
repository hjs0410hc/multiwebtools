function encodeBase64(text, urlSafe = false) {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  const encoded = btoa(binary);
  return urlSafe
    ? encoded.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
    : encoded;
}

// 일반 Base64와 URL-safe 형식을 모두 받습니다. 잘못된 입력이면 예외가 발생합니다.
function decodeBase64(text) {
  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}
