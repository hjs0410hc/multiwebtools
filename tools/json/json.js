// 검사는 JSON.parse로 하되 결과는 원문의 토큰으로 만듭니다.
// 다시 직렬화하면 큰 정수의 자릿수, 1.0 같은 표기, 중복 키가 바뀌기 때문입니다.
function formatJson(text, indent) {
  JSON.parse(text);
  const tokens = text.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:"]+/g);
  if (!indent) return tokens.join('');

  let depth = 0;
  const newline = () => `\n${indent.repeat(depth)}`;
  const parts = [];
  tokens.forEach((token, i) => {
    if (token === '{' || token === '[') {
      depth += 1;
      parts.push(token);
      if (!'}]'.includes(tokens[i + 1])) parts.push(newline());
    } else if (token === '}' || token === ']') {
      depth -= 1;
      if (!'{['.includes(tokens[i - 1])) parts.push(newline());
      parts.push(token);
    } else if (token === ',') {
      parts.push(token, newline());
    } else if (token === ':') {
      parts.push(': ');
    } else {
      parts.push(token);
    }
  });
  return parts.join('');
}
