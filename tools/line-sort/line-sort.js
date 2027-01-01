function processLines(text, { order = 'none', dedupe, ignoreCase, trim, removeEmpty } = {}) {
  let lines = text ? text.split(/\r?\n/) : [];
  if (trim) lines = lines.map((line) => line.trim());
  if (removeEmpty) lines = lines.filter((line) => line.trim());
  if (dedupe) {
    const seen = new Set();
    lines = lines.filter((line) => {
      const key = ignoreCase ? line.toLowerCase() : line;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  if (order !== 'none') {
    const { compare } = new Intl.Collator('ko', { numeric: true });
    lines.sort(order === 'asc' ? compare : (a, b) => compare(b, a));
  }
  return lines;
}
