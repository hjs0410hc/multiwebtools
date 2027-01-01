function decodeJwt(token) {
  const parts = token.replace(/^Bearer\s+/i, '').split('.');
  if (parts.length !== 3) throw new Error('JWT는 점으로 구분한 세 부분이어야 합니다.');
  const [header, payload] = parts.slice(0, 2).map((part) => {
    const binary = atob(part.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  });
  return { header, payload };
}
