// 서머타임의 영향을 받지 않도록 날짜를 UTC 기준 일수로 바꿔 계산합니다.
const DAY = 86400000;
const parseDay = (text) => Date.parse(`${text}T00:00:00Z`) / DAY;

function formatDday(gap) {
  if (gap === 0) return 'D-Day';
  return gap > 0 ? `D-${gap}` : `D+${-gap}`;
}

// 2월 29일생은 평년에 3월 1일에 한 살을 더합니다.
function calculateAge(birthText, onText) {
  const birth = parseDay(birthText);
  const on = parseDay(onText);
  if (Number.isNaN(birth) || Number.isNaN(on) || birth > on) return null;
  const [, month, date] = birthText.split('-').map(Number);
  const year = Number(onText.split('-')[0]);
  const birthdayIn = (y) => Date.UTC(y, month - 1, date) / DAY;
  const passed = birthdayIn(year) <= on;
  return {
    years: year - Number(birthText.split('-')[0]) - (passed ? 0 : 1),
    untilBirthday: birthdayIn(year) === on ? 0 : birthdayIn(passed ? year + 1 : year) - on,
  };
}
