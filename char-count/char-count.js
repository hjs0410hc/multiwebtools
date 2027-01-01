const segmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' });

// 조합형 한글이나 이모지도 눈에 보이는 대로 한 글자로 셉니다.
function countText(text) {
  const count = (value) => [...segmenter.segment(value)].length;
  return {
    chars: count(text),
    charsNoSpace: count(text.replace(/\s/g, '')),
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    lines: text ? text.split('\n').length : 0,
    bytes: new TextEncoder().encode(text).length,
  };
}
