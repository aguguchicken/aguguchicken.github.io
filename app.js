'use strict';

const content = window.siteContent;
const notes = [...content.notes].sort((a, b) => b.date.localeCompare(a.date));
const noteList = document.querySelector('#note-list');
const filters = document.querySelector('#note-filters');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function selectCategory(category) {
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  }
  for (const note of noteList.children) {
    note.hidden = Boolean(category && note.dataset.category !== category);
  }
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

for (const category of ['', ...new Set(notes.map(note => note.category))]) {
  const button = element('button', 'filter', category || '全部');
  button.type = 'button';
  button.dataset.category = category;
  button.addEventListener('click', () => selectCategory(category));
  filters.append(button);
}

for (const note of notes) {
  const details = element('details', 'note');
  details.id = note.id;
  details.dataset.category = note.category;

  const summary = element('summary', 'note-summary');
  const date = element('time', 'note-date', note.date.replaceAll('-', '.'));
  date.dateTime = note.date;
  const marker = element('span', 'note-toggle');
  marker.setAttribute('aria-hidden', 'true');
  summary.append(date, element('span', 'note-title', note.title), element('span', 'note-category', note.category), marker);

  const body = element('div', 'note-body');
  for (const paragraph of note.paragraphs) body.append(element('p', '', paragraph));
  details.append(summary, body);
  noteList.append(details);
}
if (notes.length === 0) {
  filters.hidden = true;
  noteList.append(element('p', 'empty', '手记写好后会出现在这里。'));
}
selectCategory('');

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
  if (note?.parentElement !== noteList) return;
  if (note.hidden) selectCategory('');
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

const modeButtons = document.querySelectorAll('[data-focus-minutes]');
const focusTime = document.querySelector('#focus-time');
const focusStatus = document.querySelector('#focus-status');
const focusStart = document.querySelector('#focus-start');
const focusReset = document.querySelector('#focus-reset');
let duration = Number(modeButtons[0].dataset.focusMinutes) * 60_000;
let remaining = duration;
let deadline = 0;
let tick;

function showRemainingTime() {
  const seconds = Math.ceil(remaining / 1_000);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');
  focusTime.value = `${minutesText}:${secondsText}`;
}

function stopClock(label, status) {
  window.clearInterval(tick);
  deadline = 0;
  focusStart.textContent = label;
  focusStatus.textContent = status;
  showRemainingTime();
}

function updateClock() {
  remaining = Math.max(0, deadline - Date.now());
  if (remaining === 0) {
    stopClock('重新开始', '时间到');
    return;
  }
  showRemainingTime();
}

focusStart.addEventListener('click', () => {
  if (deadline) {
    updateClock();
    if (deadline) stopClock('继续', '已暂停');
    return;
  }
  if (remaining === 0) remaining = duration;
  deadline = Date.now() + remaining;
  focusStart.textContent = '暂停';
  focusStatus.textContent = '计时中';
  showRemainingTime();
  tick = window.setInterval(updateClock, 250);
});

focusReset.addEventListener('click', () => {
  remaining = duration;
  stopClock('开始', '已重置');
});

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    for (const option of modeButtons) option.setAttribute('aria-pressed', String(option === button));
    duration = Number(button.dataset.focusMinutes) * 60_000;
    remaining = duration;
    stopClock('开始', '准备就绪');
  });
}
