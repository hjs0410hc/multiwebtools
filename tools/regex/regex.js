// 워커 안에서 실행되므로 바깥 변수를 쓰지 않습니다.
function runRegex({ pattern, flags, text, replacement }) {
  const limit = 1000;
  const regex = new RegExp(pattern, flags);
  const found = [];
  let truncated = false;
  if (regex.global) {
    for (const match of text.matchAll(regex)) {
      if (found.length === limit) { truncated = true; break; }
      found.push(match);
    }
  } else {
    const match = regex.exec(text);
    if (match) found.push(match);
  }
  const matches = found.map((match) => {
    const names = Object.entries(match.groups ?? {});
    return {
      index: match.index,
      text: match[0],
      groups: [...match.slice(1).map((value, i) => [`$${i + 1}`, value]), ...names],
    };
  });
  return { matches, truncated, replaced: text.replace(new RegExp(pattern, flags), replacement) };
}
