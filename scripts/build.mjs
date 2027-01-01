// tools/ 안에서 index.html이 있는 폴더를 찾아 메인 화면용 목록(tools/list.js)을 만듭니다.
// '_' 또는 '.'으로 시작하는 폴더는 제외합니다.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// 메인 화면에 표시할 카테고리 순서. 여기에 없는 카테고리는 뒤에 이름순으로 붙습니다.
const categories = ['텍스트', '개발', '생활·이미지'];

const root = fileURLToPath(new URL('../tools', import.meta.url));
const entities = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' };
const decode = (text) => text.trim().replace(/&(?:lt|gt|quot|#39|amp);/g, (entity) => entities[entity]);

const rank = (category) => (categories.includes(category) ? categories.indexOf(category) : categories.length);

const tools = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !/^[._]/.test(entry.name))
  .filter((entry) => existsSync(join(root, entry.name, 'index.html')))
  .map(({ name: folder }) => {
    const html = readFileSync(join(root, folder, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
    const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
    const category = html.match(/<meta\s+name="category"\s+content="([^"]*)"/i)?.[1]?.trim() || '기타';
    if (!title?.trim() || !description?.trim()) {
      throw new Error(`tools/${folder}/index.html에 <title>과 <meta name="description" content="...">이 필요합니다.`);
    }
    return { folder, title: decode(title), description: decode(description), category: decode(category) };
  })
  .sort((a, b) => rank(a.category) - rank(b.category)
    || a.category.localeCompare(b.category, 'ko')
    || a.title.localeCompare(b.title, 'ko'));

writeFileSync(join(root, 'list.js'), `window.TOOLS = ${JSON.stringify(tools, null, 2)};\n`);
console.log(`도구 ${tools.length}개: ${tools.map((tool) => tool.folder).join(', ')}`);
