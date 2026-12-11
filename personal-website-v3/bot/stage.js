'use strict';

const model = stageModels[document.documentElement.dataset.model];
const viewer = document.querySelector('#stage-model');
const stage = document.querySelector('#stage');
const modelStatus = document.querySelector('#model-status');
const rotateHint = document.querySelector('#rotate-hint');
const actionList = document.querySelector('#action-list');
const playbackStatus = document.querySelector('#playback-status');
const reset = document.querySelector('#reset-animation');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let active = null;
let selection = 0;

document.title = `${model.name}的舞台`;
document.querySelector('#model-name').textContent = model.name;
document.querySelector('#actions-title').textContent = `${model.name}的动作`;
stage.setAttribute('aria-label', document.title);
viewer.setAttribute('alt', `${model.name}三维模型`);

async function selectClip(name, repetitions = Infinity) {
  const currentSelection = ++selection;
  viewer.pause();
  viewer.animationName = name;
  // Wait for model-viewer to switch clips before setting the playback count.
  await viewer.updateComplete;
  if (currentSelection !== selection) return;
  viewer.currentTime = 0;
  if (name !== model.idle || !reducedMotion.matches) viewer.play({ repetitions });
}

function showIdle() {
  active?.button.setAttribute('aria-pressed', 'false');
  active = null;
  reset.disabled = true;
  selectClip(model.idle);
  playbackStatus.textContent = '待机';
}

function playAction(label, clips, repetitions, button) {
  active?.button.setAttribute('aria-pressed', 'false');
  active = { clips, index: 0, repetitions, button };
  button.setAttribute('aria-pressed', 'true');
  reset.disabled = false;
  playbackStatus.textContent = `正在播放 ${label}`;
  selectClip(clips[0], repetitions);
}

viewer.addEventListener('finished', () => {
  if (!active) return;
  active.index++;
  if (active.index === active.clips.length) {
    showIdle();
    return;
  }
  selectClip(active.clips[active.index], active.repetitions);
});

reset.addEventListener('click', showIdle);
reducedMotion.addEventListener('change', () => {
  if (viewer.loaded && !active) showIdle();
});

if (location.protocol === 'file:') {
  modelStatus.textContent = '请通过本地预览或已发布的网址加载 3D 模型。';
  playbackStatus.textContent = '打开网页预览后即可播放动作。';
} else {
  const loadTimeout = setTimeout(() => {
    modelStatus.textContent = '模型仍在加载…';
  }, 12_000);

  viewer.addEventListener('load', () => {
    clearTimeout(loadTimeout);
    modelStatus.hidden = true;
    rotateHint.hidden = false;
    const available = new Set(viewer.availableAnimations);
    for (const { title, actions } of model.groups) {
      const section = document.createElement('section');
      section.className = 'action-group';
      const heading = document.createElement('h2');
      heading.textContent = title;
      const buttons = document.createElement('div');
      buttons.className = 'action-grid';
      for (const [label, clips, repetitions = 1] of actions) {
        if (!clips.every(clip => available.has(clip))) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => playAction(label, clips, repetitions, button));
        buttons.append(button);
      }
      if (buttons.children.length) {
        section.append(heading, buttons);
        actionList.append(section);
      }
    }
    showIdle();
  }, { once: true });

  viewer.addEventListener('error', () => {
    clearTimeout(loadTimeout);
    modelStatus.textContent = '模型加载失败，请刷新页面后再试。';
    playbackStatus.textContent = '动作暂不可用';
  }, { once: true });

  viewer.setAttribute('animation-name', model.idle);
  viewer.setAttribute('src', model.source);
}
