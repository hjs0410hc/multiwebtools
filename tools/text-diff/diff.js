// 가장 긴 공통 부분 수열(LCS)로 줄 단위 차이를 구합니다.
function diffLines(before, after, { ignoreSpace = false, ignoreCase = false } = {}) {
  const split = (text) => (text ? text.split(/\r?\n/) : []);
  const key = (line) => {
    if (ignoreSpace) line = line.replace(/\s+/g, '');
    return ignoreCase ? line.toLowerCase() : line;
  };
  const a = split(before);
  const b = split(after);
  const keyA = a.map(key);
  const keyB = b.map(key);

  let start = 0;
  while (start < a.length && start < b.length && keyA[start] === keyB[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && keyA[endA - 1] === keyB[endB - 1]) { endA -= 1; endB -= 1; }

  const rows = endA - start;
  const cols = endB - start;
  if (rows * cols > 25_000_000) throw new Error('서로 다른 부분이 너무 길어 비교할 수 없습니다. 글을 나누어 비교하세요.');

  // table[i][j]: a의 i번째, b의 j번째 줄부터 끝까지의 LCS 길이
  const width = cols + 1;
  const table = new Uint32Array((rows + 1) * width);
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      table[i * width + j] = keyA[start + i] === keyB[start + j]
        ? table[(i + 1) * width + j + 1] + 1
        : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }

  const same = (line) => ({ type: 'same', text: line });
  const result = b.slice(0, start).map(same);
  let i = 0;
  let j = 0;
  while (i < rows || j < cols) {
    if (i < rows && j < cols && keyA[start + i] === keyB[start + j]) {
      result.push(same(b[start + j]));
      i += 1;
      j += 1;
    } else if (i < rows && (j === cols || table[(i + 1) * width + j] >= table[i * width + j + 1])) {
      result.push({ type: 'del', text: a[start + i] });
      i += 1;
    } else {
      result.push({ type: 'add', text: b[start + j] });
      j += 1;
    }
  }
  return result.concat(b.slice(endB).map(same));
}
