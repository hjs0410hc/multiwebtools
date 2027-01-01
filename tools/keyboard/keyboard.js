// 두벌식 자판
const KEYS = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
  Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ',
};
const COMPOUNDS = {
  ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ',
  ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ',
};
const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];

const invert = (object) => Object.fromEntries(Object.entries(object).map(([key, value]) => [value, key]));
const LETTERS = invert(KEYS);
const COMBINED = invert(COMPOUNDS);

function englishToKorean(text) {
  let output = '';
  let initial = '';
  let vowel = '';
  let final = '';

  const flush = () => {
    output += initial && vowel
      ? String.fromCharCode(0xac00 + (INITIALS.indexOf(initial) * 21 + VOWELS.indexOf(vowel)) * 28 + FINALS.indexOf(final))
      : initial + vowel;
    initial = vowel = final = '';
  };

  for (const char of text) {
    const jamo = KEYS[char] ?? KEYS[char.toLowerCase()];
    if (!jamo) {
      flush();
      output += char;
    } else if (VOWELS.includes(jamo)) {
      if (final) {
        // 받침의 마지막 자음은 다음 글자의 첫소리가 됩니다.
        const [first, second] = COMPOUNDS[final] ?? ['', final];
        final = first;
        flush();
        initial = second;
        vowel = jamo;
      } else if (vowel && COMBINED[vowel + jamo]) {
        vowel = COMBINED[vowel + jamo];
      } else {
        if (vowel) flush();
        vowel = jamo;
      }
    } else if (initial && vowel && !final && FINALS.includes(jamo)) {
      final = jamo;
    } else if (final && COMBINED[final + jamo]) {
      final = COMBINED[final + jamo];
    } else {
      flush();
      initial = jamo;
    }
  }
  flush();
  return output;
}

function koreanToEnglish(text) {
  const spell = (jamo) => [...(COMPOUNDS[jamo] ?? jamo)].map((part) => LETTERS[part] ?? part).join('');
  return [...text.normalize('NFC')].map((char) => {
    const code = char.charCodeAt(0) - 0xac00;
    if (code < 0 || code >= 11172) return spell(char);
    return spell(INITIALS[Math.floor(code / 588)])
      + spell(VOWELS[Math.floor((code % 588) / 28)])
      + spell(FINALS[code % 28]);
  }).join('');
}
