'use strict';

const viewer = document.querySelector('#gwen');
const modelStatus = document.querySelector('#model-status');
const stageLine = document.querySelector('#stage-line');
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const openedFromDisk = location.protocol === 'file:';
if (openedFromDisk) modelStatus.textContent = '请从本地服务器或网站链接打开此页，以加载 3D 模型。';
const modelTimeout = openedFromDisk ? null : setTimeout(() => {
  modelStatus.textContent = '模型仍在加载，聊天可以继续。';
}, 15_000);

viewer.addEventListener('load', () => {
  clearTimeout(modelTimeout);
  modelStatus.hidden = true;
  if (!prefersReducedMotion.matches) viewer.play();
});
viewer.addEventListener('error', () => {
  clearTimeout(modelTimeout);
  modelStatus.textContent = '模型加载失败，聊天可以继续。';
});
prefersReducedMotion.addEventListener('change', event => {
  if (viewer.loaded) event.matches ? viewer.pause() : viewer.play();
});

const form = document.querySelector('#chat-form');
const input = document.querySelector('#message');
const send = document.querySelector('#send');
const messages = document.querySelector('#messages');
const status = document.querySelector('#chat-status');
const reset = document.querySelector('#new-chat');
const deepSeekKey = window.GWEN_DEEPSEEK_API_KEY?.trim();
const history = [];
let sentAt = [];
let lastActivity = 0;
let pending = false;

function appendMessage(role, content) {
  const item = document.createElement('li');
  item.className = `message ${role}`;
  const name = document.createElement('span');
  name.className = 'message-name';
  name.textContent = role === 'assistant' ? '格温' : '你';
  const text = document.createElement('p');
  text.className = 'message-text';
  text.textContent = content;
  item.append(name, text);
  messages.append(item);
  messages.scrollTop = messages.scrollHeight;
}

function startConversation(greeting = gwenRules.greeting) {
  history.length = 0;
  lastActivity = 0;
  messages.replaceChildren();
  appendMessage('assistant', greeting);
  stageLine.textContent = '来了？';
  status.textContent = deepSeekKey ? '' : '聊天尚未配置 DeepSeek API Key。';
}

function cleanReply(content) {
  const cleaned = content
    .replace(/```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)/gu, '')
    .replace(/`+[^`\r\n]*`+/gu, '')
    .replace(/!?\[([^\]\r\n]*)\]\(https?:\/\/[^\s)]+\)/gu, '$1')
    .replace(/https?:\/\/[^\s<>()\[\]，。！？；、」』）]+/gu, '')
    .replace(/\[\d+(?:[,，\s]+\d+)*\]|【\d+(?:†[^】]*)?】/gu, '')
    .replace(/^\s*(?:#{1,6}\s+|[-+*]\s+|\d+[.)、]\s*)/gmu, '')
    .replace(/(\*{1,3}|_{1,3}|~~)([^\r\n]*?)\1/gu, '$2')
    .replace(/[0-9#*]\uFE0F?\u20E3|[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Cf}\uFE0F]/gu, '')
    .replace(/(?:\([Tt^・｀´;_\-口ω益ಠ]+\)|（[Tt^・｀´;_\-口ω益ಠ]+）|[:;][-^]?[)DP(])/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(/^[“"「『]+|[”"」』]+$/gu, '')
    .replace(/^(?:小小格温|格温|鼠鼠|我|回复)\s*[:：]\s*/u, '')
    .trim();
  if (!cleaned || /^(?:我们被问|用户(?:说|问)|对方坚持|根据上下文)/u.test(cleaned)) return '?';
  const characters = Array.from(cleaned);
  if (characters.length <= gwenRules.replyChars) return cleaned;
  const prefix = characters.slice(0, gwenRules.replyChars).join('');
  const completeSentence = prefix.match(/^..*[。！？!?；;]/u)?.[0];
  return completeSentence || prefix;
}

async function requestReplyOnce(body) {
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${deepSeekKey}`,
    },
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(gwenRules.timeoutMs),
  });
  if (!response.ok) {
    if (response.status === 401) throw new Error('DeepSeek API Key 无效，请检查配置。');
    if (response.status === 402) throw new Error('DeepSeek 账户余额不足。');
    const error = new Error(response.status === 429 ? '消息发送太频繁，请稍后再试。' : 'DeepSeek 暂时无法回复，请稍后重试。');
    error.retryable = response.status === 429 || response.status >= 500;
    throw error;
  }
  const data = await response.json();
  if (data.error) {
    throw Object.assign(new Error('这次回复中断了，请重试。'), { retryable: data.error.type === 'api_error' });
  }
  return data.choices?.[0]?.message;
}

async function requestReply(messages) {
  const body = JSON.stringify({
    model: 'deepseek-flash',
    thinking: { type: 'disabled' },
    temperature: 1.0,
    max_tokens: 320,
    tools: [{ type: 'deepseek_web_search' }],
    messages: [{ role: 'system', content: gwenSystemPrompt() }, ...messages],
  });
  for (let attempt = 0; ; attempt++) {
    try {
      return await requestReplyOnce(body);
    } catch (error) {
      if (attempt >= gwenRules.retries || (!error.retryable && error.name !== 'TimeoutError')) throw error;
      await new Promise(resolve => setTimeout(resolve, 750 * 2 ** attempt));
    }
  }
}

reset.addEventListener('click', () => {
  startConversation(gwenRules.resetReply);
  input.value = '';
  input.focus();
});
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const question = Array.from(input.value.trim()).slice(0, gwenRules.messageChars).join('');
  if (pending || !deepSeekKey || !question) return;
  if (/^(?:[\/#]?重置|reset|清空)$/iu.test(question)) {
    reset.click();
    return;
  }
  const now = Date.now();
  sentAt = sentAt.filter(time => now - time < 60_000);
  if (sentAt.length >= gwenRules.requestsPerMinute) {
    status.textContent = '消息发太快了，等会儿再来。';
    return;
  }
  if (lastActivity && now - lastActivity >= gwenRules.idleMinutes * 60_000) startConversation();
  sentAt.push(now);
  lastActivity = now;
  const turn = { role: 'user', content: question };
  if (!history.length || history.at(-1).role !== 'user' || history.at(-1).content !== question) {
    if (history.at(-1)?.role === 'user') history.pop();
    history.push(turn);
    appendMessage(turn.role, turn.content);
  }
  pending = true;
  reset.disabled = send.disabled = true;
  input.value = '';
  status.textContent = '格温正在回消息…';
  stageLine.textContent = '让我想想…';

  try {
    const answer = await requestReply(history);
    const toolCalls = answer?.server_tool_calls;
    const calls = toolCalls?.flatMap(step => step.calls ?? []) ?? [];
    const searched = calls.some(call => call.status === 'completed' && call.sources?.length);
    const explicitSearch = /(?:联网|查|搜)(?:一下|一查|一搜|查|搜)|帮我(?:搜|查)|请(?:搜索|查询)|联网搜索/u.test(question);
    const noResults = (calls.length > 0 || explicitSearch) && !searched;
    if (!noResults && typeof answer?.content !== 'string') throw new Error('这次没有收到回复，请重试。');
    const reply = noResults ? '这次没找到靠谱的资料，这事我不知道。' : cleanReply(answer.content);
    history.push({
      role: 'assistant', content: noResults ? reply : answer.content,
      ...(toolCalls?.length ? { server_tool_calls: toolCalls } : {}),
    });
    if (history.length > gwenRules.contextTurns * 2) history.splice(0, 2);
    lastActivity = Date.now();
    appendMessage('assistant', reply);
    status.textContent = searched ? '这条回复使用了联网检索。' : '';
    stageLine.textContent = '接着聊吧！';
  } catch (error) {
    status.textContent = error.name === 'TimeoutError' ? '回复超时，请重试。' :
      error instanceof TypeError || error instanceof SyntaxError ? '连接聊天服务失败，请重试。' : error.message;
    stageLine.textContent = '再试一次？';
    if (!input.value) input.value = question;
  } finally {
    pending = false;
    reset.disabled = send.disabled = false;
  }
});

startConversation();
if (!deepSeekKey) {
  input.disabled = true;
  send.disabled = true;
}
