const CHARACTERS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/|~',
};

// 나머지 연산의 치우침이 없도록 범위를 벗어난 난수는 버립니다.
function randomIndex(size) {
  const limit = Math.floor(2 ** 32 / size) * size;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return buffer[0] % size;
}

// 고른 종류가 모두 한 글자 이상 들어갈 때까지 다시 뽑습니다. length는 sets의 개수 이상이어야 합니다.
function createPassword(length, sets, noAmbiguous = false) {
  const pools = sets.map((name) =>
    (noAmbiguous ? CHARACTERS[name].replace(/[0Oo1lI|]/g, '') : CHARACTERS[name]));
  const all = pools.join('');
  for (;;) {
    const password = Array.from({ length }, () => all[randomIndex(all.length)]).join('');
    if (pools.every((pool) => [...pool].some((char) => password.includes(char)))) return password;
  }
}
