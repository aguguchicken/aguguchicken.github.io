'use strict';

const content = window.siteContent;
const notes = [...content.notes].sort((a, b) => b.date.localeCompare(a.date));
const studyNotes = document.querySelector('#study-notes');
const entertainmentNotes = document.querySelector('#entertainment-notes');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

for (const node of document.querySelectorAll('[data-text]')) {
  node.textContent = content[node.dataset.text];
}
document.title = `${content.name} · 个人主页`;
document.querySelector('meta[name="description"]').content = content.intro;
document.querySelector('#demo-label').hidden = !content.showDemoLabel;
const cover = document.querySelector('#cover');
cover.setAttribute('src', content.cover.src);
cover.alt = content.cover.alt;

for (const note of notes) {
  const details = element('details', 'note');
  details.id = note.id;

  const summary = element('summary', 'note-summary');
  const date = element('time', 'note-date', note.date.replaceAll('-', '.'));
  date.dateTime = note.date;
  const marker = element('span', 'note-toggle');
  marker.setAttribute('aria-hidden', 'true');
  summary.append(date, element('span', 'note-title', note.title), marker);

  const body = element('div', 'note-body');
  for (const paragraph of note.paragraphs) body.append(element('p', '', paragraph));
  details.append(summary, body);
  // 旧版内容里的「随笔」也归到娱乐。
  const list = ['娱乐', '随笔'].includes(note.category) ? entertainmentNotes : studyNotes;
  list.append(details);
}
for (const list of [studyNotes, entertainmentNotes]) {
  if (list.children.length === 0) list.append(element('p', 'empty', '暂时没有手记。'));
}

const projectList = document.querySelector('#project-list');
for (const project of content.projects) {
  const card = element('article', 'project');
  const mark = element('span', 'project-mark', project.mark);
  mark.setAttribute('aria-hidden', 'true');
  card.append(mark, element('h3', '', project.title), element('p', '', project.description));
  if (project.url) {
    const link = element('a', 'text-link', project.linkText || project.title);
    link.href = project.url;
    card.append(link);
  }
  projectList.append(card);
}
document.querySelector('#projects').hidden = content.projects.length === 0;
for (const link of document.querySelectorAll('a[href="#projects"]')) {
  link.hidden = content.projects.length === 0;
}

const profile = document.querySelector('#profile-links');
for (const [label, url] of [['GitHub', content.github], ['电子邮件', content.email && `mailto:${content.email}`]]) {
  if (!url) continue;
  const link = element('a', 'text-link', label);
  link.href = url;
  profile.append(link);
}
profile.hidden = profile.children.length === 0;

function openLinkedNote() {
  const id = location.hash.slice(1);
  const note = document.getElementById(id);
  if (!note?.matches('#notes details.note')) return;
  note.open = true;
  note.querySelector('summary').focus({ preventScroll: true });
  note.scrollIntoView({ block: 'start' });
}

window.addEventListener('hashchange', openLinkedNote);
projectList.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link?.getAttribute('href') === location.hash) openLinkedNote();
});
openLinkedNote();
