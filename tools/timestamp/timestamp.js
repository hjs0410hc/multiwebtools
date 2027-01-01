// 자동 판별에서는 절댓값이 1e11 이상이면 밀리초로 봅니다. (초로 보면 서기 5138년 이후)
function parseTimestamp(text, unit = 'auto') {
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  const isMillis = unit === 'ms' || (unit === 'auto' && Math.abs(value) >= 1e11);
  const date = new Date(isMillis ? value : Math.round(value * 1000));
  return Number.isNaN(date.getTime()) ? null : date;
}
