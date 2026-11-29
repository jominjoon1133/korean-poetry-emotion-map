import { poems } from './poems.js';
import { analyze, emotions, percentage, similarTo } from './analysis.js';

const viewNames = { read: '작품 읽기', compare: '15편 비교', input: '내 시 분석' };
const get = id => document.getElementById(id);
const all = (selector, within = document) => [...within.querySelectorAll(selector)];
const shelf = get('poem-shelf');
const reading = get('reading');
const inputResult = get('input-result');
const inputText = get('custom-poem');
const inputError = get('input-error');

const results = new Map(poems.map(poem => [poem.id, analyze(poem.text, poem.id)]));
const state = { view: 'read', poem: poems[0], activeLine: null };
const escapeCharacters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => escapeCharacters[character]);
}

function emotionStyle(index) {
  return '--emotion:' + emotions[index].color;
}

function highlightedLine(line, detailId) {
  let end = 0;
  let html = '';
  for (const hit of line.hits) {
    html += escapeHTML(line.text.slice(end, hit.start));
    html += '<button class="word-trigger" type="button" data-line="' + line.no + '" aria-controls="' + detailId +
      '" aria-expanded="false" aria-label="' + escapeHTML(hit.text + ' · ' + emotions[hit.index].name + ' 근거') + '">' +
      '<mark style="' + emotionStyle(hit.index) + '">' + escapeHTML(hit.text) + '</mark></button>';
    end = hit.end;
  }
  return html + escapeHTML(line.text.slice(end));
}

function lineCounts(line) {
  return line.counts.flatMap((count, index) => count > 0 ? [{ count, index }] : []);
}

function lineDescription(line) {
  return lineCounts(line).map(({ index, count }) => emotions[index].name + ' ' + count + '회').join(', ') || '감지 없음';
}

function verse(result, prefix) {
  return '<ol class="verse-list">' + result.lines.map((line, index) => {
    const firstInStanza = index > 0 && result.lines[index - 1].stanza !== line.stanza;
    const rowClasses = 'line-item' + (firstInStanza ? ' stanza-start' : '');
    const number = String(line.no).padStart(2, '0');
    const detailId = prefix + '-detail-' + line.no;
    const tags = lineCounts(line).map(({ index, count }) =>
      '<span class="line-tag" style="' + emotionStyle(index) + '">' + emotions[index].name + ' ' + count + '회</span>').join('');
    const words = line.hits.map(hit =>
      '‘' + escapeHTML(hit.text) + '’ ' + emotions[hit.index].name).join(' · ');
    return '<li class="' + rowClasses + '" data-row="' + line.no + '"><div class="line-row">' +
      '<button class="line-button" type="button" data-line="' + line.no + '" aria-controls="' + detailId +
      '" aria-expanded="false" aria-label="' + line.no + '행 근거 · ' + lineDescription(line) + '">' + number + '</button>' +
      '<span class="verse-text">' + highlightedLine(line, detailId) + '</span>' +
      '<div class="line-summary">' + (tags || '<span>감지 없음</span>') + '</div>' +
      '<p class="line-detail" id="' + detailId + '" hidden>' + (words || '이 행에서 사전과 일치한 시어가 없습니다.') +
      '</p></div></li>';
  }).join('') + '</ol>';
}

function emotionSummary(result, poem) {
  const hitLines = result.lines.filter(line => line.hits.length > 0).length;
  const leaderNames = result.leaders.map(key => {
    const index = emotions.findIndex(emotion => emotion.k === key);
    return '<span class="dominant-pair">' + emotions[index].name + ' ' + percentage(result.vec[index]) + '</span>';
  });
  const values = result.vec.map((value, index) =>
    '<li style="' + emotionStyle(index) + ';--ratio:' + (value * 100) + '%">' +
    '<span>' + emotions[index].name + '</span><span class="track" aria-hidden="true"><i></i></span>' +
    '<b>' + percentage(value) + '</b></li>').join('');
  const interpret = poem ? '<section class="interpretation"><h3>작품 해석</h3><p class="theme">' +
    escapeHTML(poem.theme) + '</p><p>' + escapeHTML(poem.interp) + '</p></section>' : '';
  const overview = result.total
    ? '<p class="dominant"><span class="dominant-label">' + (leaderNames.length > 1 ? '공동 지배 정서' : '지배 정서') +
      '</span>' + leaderNames.join('<span class="leader-separator" aria-hidden="true">·</span>') + '</p><ul class="ratios" aria-label="범주별 감정 비율">' + values + '</ul>'
    : '<p class="empty-note">사전에서 일치하는 시어를 찾지 못했습니다.</p>';
  return '<aside class="analysis-summary" aria-label="감정 비율과 근거"><div class="summary-heading"><h3>감정 분석</h3><p>감지 ' +
    result.total + '회 · ' + result.lines.length + '행 중 ' + hitLines + '행</p></div>' + overview + interpret + '</aside>';
}

function sourceLink(poem) {
  return '<a href="' + escapeHTML(poem.sourceUrl) + '" target="_blank" rel="noopener">' +
    escapeHTML(poem.source) + '</a>';
}

function sourceNote(poem) {
  const note = poem.note ? '<p>' + escapeHTML(poem.note) + '</p>' : '';
  return '<div class="source-note"><p>본문 출처　' + sourceLink(poem) + '</p>' +
    '<p>시인 사망　' + poem.poetDeath + '년' + (poem.deathNote ? ' ' + escapeHTML(poem.deathNote) : '') + '</p>' + note + '</div>';
}

function plot(result) {
  if (!result.lines.length) return '';
  const lineMax = Math.max(1, ...result.lines.map(line => line.hits.length));
  const step = Math.max(1, Math.ceil(lineMax / 4));
  const top = Math.ceil(lineMax / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, index) => top - index * step);
  const legend = emotions.map((emotion, index) => '<li><i style="' + emotionStyle(index) +
    '" aria-hidden="true"></i>' + emotion.name + '</li>').join('');
  const bars = result.lines.map(line => {
    const label = line.no + '행 · ' + lineDescription(line);
    const segments = lineCounts(line).map(({ index, count }) => '<i style="' + emotionStyle(index) +
      ';--share:' + (100 * count / top) + '%"></i>').join('');
    return '<button class="plot-button" type="button" data-chart-line="' + line.no + '" aria-label="' + label +
      '" aria-pressed="false" title="' + label + '"><span class="bar-column" aria-hidden="true">' + segments +
      '</span><span class="plot-number" aria-hidden="true">' + line.no + '</span></button>';
  }).join('');
  return '<ul class="legend" aria-label="감정 범례">' + legend + '</ul>' +
    '<div class="plot-scroll" role="region" aria-label="행별 감정 흐름 차트" tabindex="0"><div class="plot" style="--length:' +
    result.lines.length + ';--step:' + (100 * step / top) + '%"><div class="plot-inner">' +
    '<span class="plot-labels" aria-hidden="true">' + ticks.map(tick => '<span>' + tick + '</span>').join('') +
    '</span><div class="plot-bars">' + bars + '</div></div></div></div>' +
    '<p class="plot-axis">가로축 행 번호 · 세로축 감지 횟수</p>';
}

function recommendationCards(result) {
  const matches = similarTo(result, poems, results);
  if (!matches.length) return '<p class="empty-note">감지된 시어가 없어 비슷한 시를 비교할 수 없습니다.</p>';
  return '<ol class="recommend-list">' + matches.map(({ poem, score }) =>
    '<li><button type="button" data-open-poem="' + poem.id + '" aria-label="' +
    escapeHTML(poem.title + ', ' + poem.poet + ', 감성 유사도 ' + percentage(score)) + '"><span><strong>' +
    escapeHTML(poem.title) + '</strong><small>' + escapeHTML(poem.poet) +
    (score === 0 ? ' · 겹치는 감정 없음' : '') + '</small></span><span class="score">' + percentage(score) + '</span></button></li>').join('') + '</ol>';
}

function renderShelf() {
  const position = poems.indexOf(state.poem);
  for (const button of all('[data-shelf-poem]', shelf)) {
    button.setAttribute('aria-pressed', String(button.dataset.shelfPoem === state.poem.id));
  }
  get('shelf-position').textContent = (position + 1) + ' / ' + poems.length;
  get('previous-poem').disabled = position === 0;
  get('next-poem').disabled = position === poems.length - 1;
}

function revealShelfSelection() {
  const button = shelf.querySelector('[aria-pressed="true"]');
  const right = button.offsetLeft - shelf.offsetLeft + button.offsetWidth;
  const left = right - button.offsetWidth;
  if (left < shelf.scrollLeft) shelf.scrollLeft = Math.max(0, left - 6);
  if (right > shelf.scrollLeft + shelf.clientWidth) shelf.scrollLeft = right - shelf.clientWidth + 6;
}

function renderReading() {
  const { poem } = state;
  const result = results.get(poem.id);
  reading.innerHTML = '<header class="poem-heading"><h2 id="current-poem-title" tabindex="-1">' + escapeHTML(poem.title) +
    '</h2><p class="poem-meta">' + escapeHTML(poem.poet) + ' · ' + escapeHTML(poem.year) + '년 발표</p></header>' +
    emotionSummary(result, poem) + '<article class="poem-body" aria-labelledby="current-poem-title">' +
    verse(result, 'reading') + sourceNote(poem) + '</article>';
  get('flow').innerHTML = plot(result);
  get('recommendations').innerHTML = recommendationCards(result);
  renderShelf();
}

function renderHeatmap() {
  const labels = emotions.map(emotion => '<th scope="col">' + emotion.name + '</th>').join('');
  const rows = poems.map(poem => {
    const result = results.get(poem.id);
    const values = result.vec.map((value, index) => {
      const peak = result.leaders.includes(emotions[index].k);
      return '<td' + (peak ? ' class="is-max"' : '') + ' style="--shade:' + (value * 100) + '%">' +
        (result.total ? percentage(value) : '감지 없음') + '</td>';
    }).join('');
    return '<tr' + (poem.id === state.poem.id ? ' aria-current="true"' : '') + '><th scope="row">' +
      '<button type="button" data-open-poem="' + poem.id + '">' + escapeHTML(poem.title) + '<small>' +
      escapeHTML(poem.poet) + '</small></button></th>' + values + '</tr>';
  }).join('');
  get('heatmap').innerHTML = '<div class="heatmap-wrap" role="region" aria-label="수록 작품 감정 비율 비교 표" tabindex="0">' +
    '<table class="heatmap"><caption class="visually-hidden">작품 15편의 감정 범주별 비율</caption>' +
    '<thead><tr><th scope="col">작품 · 시인</th>' + labels + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function setView(view, focusHeading = true) {
  state.view = view;
  for (const [name] of Object.entries(viewNames)) {
    get(name + '-view').hidden = name !== view;
    const button = document.querySelector('[data-view="' + name + '"]');
    if (name === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (view === 'compare') renderHeatmap();
  if (view === 'read') revealShelfSelection();
  if (focusHeading) {
    window.scrollTo(0, 0);
    (view === 'read' ? get('current-poem-title') : get(view + '-title')).focus({ preventScroll: true });
  }
}

function selectPoem(id, focusHeading = false) {
  const poem = poems.find(item => item.id === id);
  if (!poem) return;
  if (state.poem !== poem) {
    state.poem = poem;
    state.activeLine = null;
    renderReading();
  }
  setView('read', focusHeading);
  get('announcement').textContent = poem.title + ' · ' + poem.poet + ' 작품을 열었습니다.';
}

function setLine(panel, no, forceOpen = false) {
  const row = panel.querySelector('[data-row="' + no + '"]');
  if (!row) return;
  const button = row.querySelector('.line-button');
  const open = forceOpen || button.getAttribute('aria-expanded') === 'false';
  for (const item of all('.line-item.is-open', panel)) {
    item.classList.remove('is-open');
    for (const trigger of all('[aria-expanded]', item)) trigger.setAttribute('aria-expanded', 'false');
    item.querySelector('.line-detail').hidden = true;
  }
  if (open) {
    row.classList.add('is-open');
    for (const trigger of all('[aria-expanded]', row)) trigger.setAttribute('aria-expanded', 'true');
    row.querySelector('.line-detail').hidden = false;
  }
  if (panel === reading) {
    state.activeLine = open ? no : null;
    for (const bar of all('[data-chart-line]', get('flow'))) {
      bar.setAttribute('aria-pressed', String(Number(bar.dataset.chartLine) === state.activeLine));
    }
  }
  if (forceOpen) {
    row.scrollIntoView({ block: 'nearest' });
    button.focus({ preventScroll: true });
  }
}

function renderInput(event) {
  event.preventDefault();
  const text = inputText.value;
  inputError.hidden = Boolean(text.trim());
  if (!text.trim()) {
    inputText.setAttribute('aria-invalid', 'true');
    inputError.textContent = '시 본문을 입력해 주세요.';
    inputResult.innerHTML = '<p class="empty-note">입력한 시의 감정 비율과 행별 근거를 여기에서 확인할 수 있습니다.</p>';
    inputText.focus();
    return;
  }
  inputError.textContent = '';
  inputText.removeAttribute('aria-invalid');
  const result = analyze(text);
  const title = get('custom-title').value.trim() || '입력한 시';
  inputResult.innerHTML = '<div class="input-result-panel"><h2 id="input-result-title" tabindex="-1">' +
    escapeHTML(title) + '</h2>' + emotionSummary(result) + '<h3>행별 감정 근거</h3>' + verse(result, 'input') +
    (result.total ? '<h3>비슷한 감성의 시</h3><p class="secondary">감정 비율이 비슷한 수록 작품입니다.</p>' +
      recommendationCards(result) : '') + '</div>';
  const heading = get('input-result-title');
  heading.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 768px)').matches) heading.scrollIntoView({ block: 'start' });
}

shelf.innerHTML = poems.map(poem =>
  '<button class="shelf-item" type="button" data-shelf-poem="' + poem.id + '" aria-pressed="false"><strong>' +
  escapeHTML(poem.title) + '</strong><small>' + escapeHTML(poem.poet) + '</small></button>').join('');
get('emotion-definitions').innerHTML = emotions.map(emotion => '<dt>' + emotion.name + '</dt><dd>' + emotion.def + '</dd>').join('');
get('all-sources').innerHTML = poems.map(poem => '<li>' + escapeHTML(poem.poet + ' 「' + poem.title + '」') +
  ' — ' + sourceLink(poem) + '</li>').join('');

get('previous-poem').addEventListener('click', () => {
  const previous = poems[poems.indexOf(state.poem) - 1];
  if (previous) selectPoem(previous.id);
});
get('next-poem').addEventListener('click', () => {
  const next = poems[poems.indexOf(state.poem) + 1];
  if (next) selectPoem(next.id);
});
get('input-form').addEventListener('submit', renderInput);
inputText.addEventListener('input', () => {
  if (inputText.value.trim() && !inputError.hidden) {
    inputError.hidden = true;
    inputText.removeAttribute('aria-invalid');
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { view, shelfPoem, openPoem, chartLine, line } = button.dataset;
  if (view) setView(view);
  if (shelfPoem) selectPoem(shelfPoem);
  if (openPoem) selectPoem(openPoem, true);
  if (chartLine) setLine(reading, Number(chartLine), true);
  if (line) setLine(reading.contains(button) ? reading : inputResult, Number(line));
});

renderReading();
