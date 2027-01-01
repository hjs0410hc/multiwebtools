// 도구 페이지에서 함께 쓰는 도우미
const $ = (id) => document.getElementById(id);

// <button data-copy="요소 id">를 누르면 그 요소의 내용을 복사합니다.
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const target = $(button.dataset.copy);
  button.dataset.label ??= button.textContent;
  try {
    await navigator.clipboard.writeText('value' in target ? target.value : target.textContent);
    button.textContent = '복사했습니다';
  } catch {
    getSelection().selectAllChildren(target);
    if (target.select) target.select();
    button.textContent = 'Ctrl+C로 복사하세요';
  }
  setTimeout(() => { button.textContent = button.dataset.label; }, 1500);
});
