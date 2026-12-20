const field = (id) => document.getElementById(id);
const form = field('form');
const picker = field('picker');
const collection = field('collection');
let data,
  current,
  dirty = false;

function message(text, error = false) {
  field('message').textContent = text;
  field('message').classList.toggle('error', error);
}
function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
}
function categories(selected = []) {
  const group = data.collections.find((c) => c.id === collection.value);
  const tags = group.categories.map((name) => {
    const label = document.createElement('label');
    const item = document.createElement('input');
    item.type = 'checkbox';
    item.value = name;
    item.checked = selected.includes(name);
    label.append(item, name);
    return label;
  });
  field('tags').replaceChildren(...tags);
}
function load(item, group = 'life') {
  current = item;
  const sorted = [...data.articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  picker.replaceChildren(
    new Option('新增文章', ''),
    ...sorted.map((a) => new Option(a.publishedAt + ' · ' + a.title, a.slug)),
  );
  picker.value = item?.slug ?? '';
  collection.value = item?.collection ?? group;
  categories(item?.categories);
  field('title').value = item?.title ?? '';
  field('slug').value = item?.slug ?? '';
  field('slug').readOnly = !!item;
  field('date').value = item?.publishedAt ?? today();
  field('summary').value = item?.summary ?? '';
  field('links').value = (item?.links ?? []).map(({ label, url }) => label + ' | ' + url).join('\n');
  field('body').value =
    item?.sections
      .map((section) =>
        [section.heading ? '## ' + section.heading : '', ...section.paragraphs]
          .filter(Boolean)
          .join('\n\n'),
      )
      .join('\n\n') ?? '';
  field('view').hidden = !item;
  if (item) field('view').href = 'http://127.0.0.1:3000/#articles/' + item.slug;
  history.replaceState(null, '', item ? '/?slug=' + item.slug : '/?collection=' + group);
  dirty = false;
  message(item ? '正在編輯已儲存的文章' : '尚未儲存');
  setPreview(false);
}
function sections(text) {
  const result = [];
  let section = { heading: '', paragraphs: [] };
  let block = [];
  let code = false;
  function flush() {
    const p = block.join('\n').trim();
    if (p) section.paragraphs.push(p);
    block = [];
  }
  for (const line of text.split('\n')) {
    if (line.trim() === '```') {
      if (!code) flush();
      block.push(line.trim());
      if (code) flush();
      code = !code;
    } else if (code) block.push(line);
    else if (line.startsWith('## ')) {
      flush();
      if (section.heading || section.paragraphs.length) result.push(section);
      section = { heading: line.slice(3).trim(), paragraphs: [] };
    } else if (!line.trim()) flush();
    else block.push(line);
  }
  flush();
  if (section.heading || section.paragraphs.length) result.push(section);
  return result;
}
function read() {
  const publishedAt = field('date').value;
  let slug = field('slug').value.trim();
  if (!slug) {
    const base = 'post-' + publishedAt.replaceAll('-', '');
    slug = base;
    let n = 2;
    while (data.articles.some((item) => item.slug === slug)) slug = base + '-' + n++;
  }
  return {
    slug,
    publishedAt,
    collection: collection.value,
    title: field('title').value.trim(),
    summary: field('summary').value.trim(),
    links: field('links')
      .value.split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const [label, ...rest] = line.split('|');
        return { label: label.trim(), url: rest.join('|').trim() };
      }),
    categories: [...field('tags').querySelectorAll('input:checked')].map((i) => i.value),
    sections: sections(field('body').value),
  };
}
function setPreview(enabled) {
  const node = field('preview');
  node.hidden = !enabled;
  form.classList.toggle('reading', enabled);
  field('toggle').textContent = enabled ? '繼續編輯' : '預覽';
  if (!enabled) return;
  const article = read();
  node.replaceChildren();
  const add = (tag, text) => {
    const child = document.createElement(tag);
    child.textContent = text;
    node.append(child);
  };
  add('small', [article.publishedAt, ...article.categories].join(' · '));
  add('h2', article.title || '未命名文章');
  add('p', article.summary);
  for (const part of article.sections) {
    if (part.heading) add('h3', part.heading);
    for (const p of part.paragraphs) {
      if (p.startsWith('```\n') && p.endsWith('\n```')) add('pre', p.slice(4, -4));
      else add('p', p);
    }
  }
  for (const link of article.links) add('p', link.label + ' · ' + link.url);
}
const canLeave = () => !dirty || window.confirm('要放棄尚未儲存的修改嗎？');
picker.addEventListener('change', () => {
  if (!canLeave()) {
    picker.value = current?.slug ?? '';
    return;
  }
  load(
    data.articles.find((a) => a.slug === picker.value),
    collection.value,
  );
});
field('new').onclick = () => {
  if (canLeave()) {
    load(null, collection.value);
    field('title').focus();
  }
};
field('toggle').onclick = () => {
  if (field('preview').hidden && !form.reportValidity()) return;
  setPreview(field('preview').hidden);
  window.scrollTo(0, 0);
};
collection.onchange = () => categories();
form.oninput = () => {
  dirty = true;
  message('有尚未儲存的修改');
};
window.addEventListener('beforeunload', (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = '';
  }
});
form.onsubmit = async (event) => {
  event.preventDefault();
  const article = read();
  if (!article.categories.length) return message('請至少選擇一個分類。', true);
  if (!article.sections.length || article.sections.some((section) => !section.paragraphs.length))
    return message('請填寫每節的內文。', true);
  const editMode = !!current;
  const revision = data.revision;
  form.inert = true;
  picker.disabled = field('new').disabled = true;
  message('儲存中…');
  try {
    const response = await fetch('/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: editMode ? 'edit' : 'create', revision, article }),
    });
    const updated = await response.json();
    if (!response.ok) throw new Error(updated.error);
    data = updated;
    load(data.articles.find((item) => item.slug === article.slug));
    message('已儲存到本機，尚未部署。');
  } catch (error) {
    message(error.message, true);
  } finally {
    form.inert = false;
    picker.disabled = field('new').disabled = false;
  }
};
try {
  const response = await fetch('/articles');
  if (!response.ok) throw new Error('無法讀取文章。');
  data = await response.json();
  collection.replaceChildren(...data.collections.map((c) => new Option(c.name, c.id)));
  const params = new URLSearchParams(location.search);
  const group = data.collections.find((c) => c.id === params.get('collection'));
  const selected = params.has('slug')
    ? data.articles.find((a) => a.slug === params.get('slug'))
    : group
      ? null
      : data.articles[0];
  load(selected, group?.id);
  field('save').disabled = false;
} catch (error) {
  message(error.message, true);
}
