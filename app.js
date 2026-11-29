import { poems } from './poems.js';
import { analyze, blendResult, contextReview, emotions, interpretationVector, percentage, similarTo } from './analysis.js';
import { primaryLine, profiles } from './profiles.js';
import { profileChart, showMap } from './charts.js';
import { describeArt, drawArt } from './art.js';

const viewNames = { read: '작품 읽기', compare: '15편 비교', input: '내 시 분석', lab: '분석과 검증' };
const get = id => document.getElementById(id);
const all = (selector, within = document) => [...within.querySelectorAll(selector)];
const shelf = get('poem-shelf');
const reading = get('reading');
const inputResult = get('input-result');
const inputText = get('custom-poem');
const inputError = get('input-error');

const lexicalResults = new Map(poems.map(poem => [poem.id, analyze(poem.text, poem.id)]));
const personProfiles = new Map(poems.map(poem => [poem.id, interpretationVector(profiles[poem.id].notes)]));
let results = lexicalResults;
const state = { view: 'read', poem: poems[0], activeLine: null, weight: 100, comparison: 'map', context: 'gwangya' };
const artDialog = get('art-dialog');
const canvas = get('art-canvas');
let artKey;
let importedURL;
let mapDirty = true;
let stopObservingMap;
let readingDirty = false;
let labFrame = 0;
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

function verse(result, prefix, notes = []) {
  return '<ol class="verse-list">' + result.lines.map((line, index) => {
    const firstInStanza = index > 0 && result.lines[index - 1].stanza !== line.stanza;
    const rowClasses = 'line-item' + (firstInStanza ? ' stanza-start' : '');
    const number = String(line.no).padStart(2, '0');
    const detailId = prefix + '-detail-' + line.no;
    const tags = lineCounts(line).map(({ index, count }) =>
      '<span class="line-tag" style="' + emotionStyle(index) + '">' + emotions[index].name + ' ' + count + '회</span>').join('');
    const words = line.hits.map(hit =>
      '‘' + escapeHTML(hit.text) + '’ → ' + emotions[hit.index].name + ' (표제어 ' + escapeHTML(hit.term) + ')').join(' · ');
    const annotations = notes.filter(note => note[0] === line.no).map(([, key, , reason]) =>
      '<p><strong>작품 해석</strong> ' + escapeHTML(reason) + ' <span class="annotation-emotion">' +
      emotions.find(emotion => emotion.k === key).name + '</span></p>').join('');
    return '<li class="' + rowClasses + '" data-row="' + line.no + '"><div class="line-row">' +
      '<button class="line-button" type="button" data-line="' + line.no + '" aria-controls="' + detailId +
      '" aria-expanded="false" aria-label="' + line.no + '행 근거 · ' + lineDescription(line) + '">' + number + '</button>' +
      '<span class="verse-text">' + highlightedLine(line, detailId) + '</span>' +
      '<div class="line-summary">' + (tags || '<span>감지 없음</span>') +
      (annotations ? '<button class="annotation-link" type="button" data-line="' + line.no +
      '" aria-controls="' + detailId + '" aria-expanded="false">해석 보기</button>' : '') + '</div>' +
      '<div class="line-detail" id="' + detailId + '" hidden><p><strong>사전 감지</strong> ' +
      (words || '이 행에서 사전과 일치한 시어가 없습니다.') + '</p>' + annotations + '</div></div></li>';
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
  const profile = poem && profiles[poem.id];
  const keyLine = profile && result.lines[primaryLine(profile) - 1];
  const keyQuote = keyLine?.text.trim() ?? '';
  const keyExcerpt = keyQuote.length > 56 ? keyQuote.slice(0, 55) + '…' : keyQuote;
  const firstSentence = poem && (poem.interp.match(/^.*?[.!?](?:\s|$)/u)?.[0] ?? poem.interp);
  const interpret = profile ? '<section class="interpretation"><h3>작품 해석</h3><p class="theme">' +
    escapeHTML(poem.theme) + '</p><p class="interpretation-preview">' + escapeHTML(firstSentence) + '</p>' +
    '<div class="interpretation-extra" id="interpretation-extra"><p>' + escapeHTML(poem.interp.slice(firstSentence.length)) + '</p>' +
    '<dl class="reading-facts"><div><dt>화자</dt><dd>' + escapeHTML(profile.speaker) +
    '</dd></div><div><dt>표현</dt><dd>' + escapeHTML(profile.device) + '</dd></div>' +
    '<div><dt>핵심 구절</dt><dd><button type="button" class="text-button key-verse" data-chart-line="' + keyLine.no +
    '">‘' + escapeHTML(keyExcerpt) + '’</button></dd></div></dl></div>' +
    '<div class="reading-links"><button type="button" class="text-button interpretation-toggle" data-interpretation ' +
    'aria-expanded="false" aria-controls="interpretation-extra">해석 펼치기</button>' +
    '<a href="#evidence-title">시어와 주제 보기</a>' +
    '<button type="button" class="text-button" data-show-art>감정 이미지 <span aria-hidden="true">↗</span></button></div></section>' : '';
  const overview = result.leaders.length
    ? '<p class="dominant"><span class="dominant-label">' + (leaderNames.length > 1 ? '공동 지배 정서' : '지배 정서') +
      '</span>' + leaderNames.join('<span class="leader-separator" aria-hidden="true">·</span>') + '</p><ul class="ratios" aria-label="범주별 감정 비율">' + values + '</ul>'
    : '<p class="empty-note">사전에서 일치하는 시어를 찾지 못했습니다.</p>';
  return '<aside class="analysis-summary" aria-label="감정 비율과 근거"><div class="summary-heading"><h3>감정 요약</h3><p>' +
    (poem ? modeName() + ' · ' : '') + '사전 감지 ' + result.total + '회 / ' + hitLines + '행</p></div>' +
    overview + interpret + '</aside>';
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
    const title = line.text.trim() + (line.hits.length ? ' · ' + line.hits.map(hit => hit.text).join(', ') : ' · 감지 없음');
    const segments = lineCounts(line).map(({ index, count }) => '<i style="' + emotionStyle(index) +
      ';--share:' + (100 * count / top) + '%"></i>').join('');
    return '<button class="plot-button" type="button" data-chart-line="' + line.no + '" aria-label="' + label +
      '" aria-pressed="false" title="' + escapeHTML(title) + '"><span class="bar-column" aria-hidden="true">' + segments +
      '</span><span class="plot-number" aria-hidden="true">' + line.no + '</span></button>';
  }).join('');
  return '<ul class="legend" aria-label="감정 범례">' + legend + '</ul>' +
    '<div class="plot-scroll" role="region" aria-label="행별 감정 흐름 차트" tabindex="0"><div class="plot" style="--length:' +
    result.lines.length + ';--step:' + (100 * step / top) + '%"><div class="plot-inner">' +
    '<span class="plot-labels" aria-hidden="true">' + ticks.map(tick => '<span>' + tick + '</span>').join('') +
    '</span><div class="plot-bars">' + bars + '</div></div></div></div>' +
    '<p class="plot-axis">가로축 행 번호 · 세로축 감지 횟수</p>';
}

function recommendationCards(result, matches = similarTo(result, poems, lexicalResults)) {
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
    const result = results.get(button.dataset.shelfPoem);
    const leaders = emotions.filter(emotion => result.leaders.includes(emotion.k));
    const dot = button.querySelector('.shelf-dot');
    dot.style.setProperty('--emotion', leaders[0]?.color ?? 'var(--line)');
    dot.title = leaders.map(emotion => emotion.name).join(', ') || '감지 없음';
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
  const profile = profiles[poem.id];
  const matches = similarTo(result, poems, results);
  const firstMatch = matches[0];
  reading.innerHTML = '<header class="poem-heading"><h2 id="current-poem-title" tabindex="-1">' + escapeHTML(poem.title) +
    '</h2><p class="poem-meta">' + escapeHTML(poem.poet) + ' · ' + escapeHTML(poem.year) +
    '년 발표</p></header>' + '<article class="poem-body" aria-labelledby="current-poem-title">' +
    '<p class="verse-guide">밑줄 친 시어와 행 번호를 누르면 근거가 열립니다.</p>' +
    verse(result, 'reading', profile.notes) + sourceNote(poem) + '</article>' + emotionSummary(result, poem);
  get('flow').innerHTML = plot(result);
  get('profile-caption').textContent = firstMatch ? '추천 1위 「' + firstMatch.poem.title + '」와 비교' : modeName();
  get('profile-chart').innerHTML = profileChart(result, firstMatch && results.get(firstMatch.poem.id));
  get('evidence-diagram').innerHTML = evidenceDiagram(result, poem, profile);
  get('recommendations').innerHTML = recommendationCards(result, matches);
  renderShelf();
  readingDirty = false;
  if (state.activeLine) setLine(reading, state.activeLine, false);
}

function renderHeatmap() {
  const labels = emotions.map(emotion => '<th scope="col">' + emotion.name + '</th>').join('');
  const rows = poems.map(poem => {
    const result = results.get(poem.id);
    const values = result.vec.map((value, index) => {
      const peak = result.leaders.includes(emotions[index].k);
      return '<td' + (peak ? ' class="is-max"' : '') + ' style="--shade:' + (value * 100) + '%">' +
        (result.leaders.length ? percentage(value) : '감지 없음') + '</td>';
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
  for (const name of Object.keys(viewNames)) {
    get(name + '-view').hidden = name !== view;
    const button = document.querySelector('[data-view="' + name + '"]');
    if (name === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (view === 'compare') renderComparison();
  if (view === 'read') {
    if (readingDirty) renderReading();
    revealShelfSelection();
  }
  if (view === 'lab') renderLab();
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
    mapDirty = true;
    readingDirty = true;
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
  '<button class="shelf-item" type="button" data-shelf-poem="' + poem.id + '" aria-pressed="false">' +
  '<span class="shelf-dot" aria-hidden="true"></span><span><strong>' + escapeHTML(poem.title) +
  '</strong><small>' + escapeHTML(poem.poet) + '</small></span></button>').join('');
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
get('lex-weight').addEventListener('input', event => setWeight(Number(event.target.value)));
get('art-save').addEventListener('click', saveArt);
get('art-copy').addEventListener('click', copyPrompt);
get('art-upload').addEventListener('change', importArt);
inputText.addEventListener('input', () => {
  if (inputText.value.trim() && !inputError.hidden) {
    inputError.hidden = true;
    inputText.removeAttribute('aria-invalid');
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { view, shelfPoem, openPoem, chartLine, line, weight, context, comparison, showArt, art, interpretation } = button.dataset;
  if (interpretation !== undefined) {
    const open = button.getAttribute('aria-expanded') === 'false';
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '해석 접기' : '해석 펼치기';
    get('interpretation-extra').classList.toggle('is-open', open);
  }
  if (weight !== undefined) setWeight(Number(weight));
  if (context) {
    state.context = context;
    renderContext();
  }
  if (comparison) {
    state.comparison = comparison;
    renderComparison();
  }
  if (showArt !== undefined) openArt();
  if (art) setArtPane(art);
  if (view) setView(view);
  if (shelfPoem) selectPoem(shelfPoem);
  if (openPoem) selectPoem(openPoem, true);
  if (chartLine) setLine(reading, Number(chartLine), true);
  if (line) setLine(reading.contains(button) ? reading : inputResult, Number(line));
});

renderReading();

function modeName() {
  if (state.weight === 100) return '사전 100%';
  if (state.weight === 0) return '해석 100%';
  return '사전 ' + state.weight + '% / 해석 ' + (100 - state.weight) + '%';
}

function syncChoices(key, value) {
  for (const button of all('[data-' + key + ']')) {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
  }
}

function renderComparison() {
  get('compare-mode').textContent = '비교 기준 · ' + modeName();
  syncChoices('comparison', state.comparison);
  get('pca-map').hidden = state.comparison !== 'map';
  get('heatmap').hidden = state.comparison !== 'heatmap';
  if (state.comparison === 'heatmap') renderHeatmap();
  else if (mapDirty) {
    stopObservingMap?.();
    stopObservingMap = showMap(get('pca-map'), poems, results, state.poem.id);
    mapDirty = false;
  }
}

function evidenceDiagram(result, poem, profile) {
  const groups = emotions.map((emotion, index) => {
    const terms = new Map();
    for (const line of result.lines) {
      for (const hit of line.hits) {
        if (hit.index !== index) continue;
        const group = terms.get(hit.text);
        if (group) group.count += 1;
        else terms.set(hit.text, { word: hit.text, line: line.no, count: 1 });
      }
    }
    const notes = profile.notes.filter(note => note[1] === emotion.k);
    if (!terms.size && !notes.length) return '';
    const buttons = [...terms.values()].sort((a, b) => b.count - a.count).map(({ word, line, count }) =>
      '<button type="button" class="text-button" data-chart-line="' + line + '">' + escapeHTML(word) + ' <span>' +
      count + '회</span></button>').join('');
    const evidence = notes.map(([line]) => '<button type="button" class="text-button note-link" data-chart-line="' +
      line + '">' + line + '행 해석</button>').join('');
    return '<li style="' + emotionStyle(index) + ';--ratio:' + result.vec[index] * 100 + '%">' +
      '<div class="evidence-words">' + (buttons || '<span>사전 감지 없음</span>') + evidence + '</div>' +
      '<span class="diagram-arrow" aria-hidden="true">→</span><div class="evidence-emotion"><strong>' + emotion.name +
      '</strong><b>' + percentage(result.vec[index]) + '</b><span class="track" aria-hidden="true"><i></i></span></div></li>';
  }).join('');
  return '<div class="evidence-diagram"><div><div class="diagram-head"><h3>시어와 근거 행</h3><h3>감정 · ' +
    modeName() + '</h3></div><ol class="evidence-rows">' + groups +
    '</ol></div><span class="theme-arrow" aria-hidden="true">→</span><div class="evidence-theme"><h3>작품 주제</h3><p>' +
    escapeHTML(poem.theme) + '</p></div></div>';
}

function vectorTable(labels, vectors) {
  const headers = labels.map(label => '<th scope="col">' + label + '</th>').join('');
  const rows = emotions.map((emotion, index) => '<tr><th scope="row">' + emotion.name + '</th>' +
    vectors.map(vector => '<td>' + percentage(vector[index]) + '</td>').join('') + '</tr>').join('');
  return '<table class="vector-table"><thead><tr><th scope="col">감정</th>' + headers +
    '</tr></thead><tbody>' + rows + '</tbody></table>';
}

function setWeight(weight) {
  state.weight = weight;
  results = weight === 100 ? lexicalResults : new Map(poems.map(poem => [
    poem.id, blendResult(lexicalResults.get(poem.id), personProfiles.get(poem.id), weight / 100),
  ]));
  mapDirty = true;
  readingDirty = true;
  get('lex-weight').value = weight;
  get('weight-output').textContent = modeName();
  get('lex-weight').setAttribute('aria-valuetext', modeName());
  syncChoices('weight', weight);
  if (!labFrame) labFrame = requestAnimationFrame(() => {
    labFrame = 0;
    renderWeightResults();
  });
}

function renderWeightResults() {
  const id = state.poem.id;
  const result = results.get(id);
  get('weight-results').innerHTML = vectorTable(['사전', '해석', '현재'], [
    lexicalResults.get(id).vec, personProfiles.get(id), result.vec,
  ]) + '<p class="secondary">같은 가중치가 수록 시 읽기와 15편 비교에 적용됩니다. 직접 입력한 시는 사전 100%로 분석합니다.</p>';
}

function renderLab() {
  get('weight-poem').textContent = '「' + state.poem.title + '」';
  get('weight-output').textContent = modeName();
  get('lex-weight').setAttribute('aria-valuetext', modeName());
  get('lex-weight').value = state.weight;
  syncChoices('weight', state.weight);
  renderWeightResults();
  renderContext();
}

const contextCases = {
  gwangya: { line: 3, description: '닭의 소리를 나타내는 ‘우는’ 1건을 제외했습니다. 이 규칙은 작품의 희망이나 의지를 추가하지 않습니다.' },
  comfort: { line: 1, description: '‘우는 이여’는 벗을 부르는 말입니다. 이 행의 ‘우는’은 사전 감지로 유지됩니다.' },
};
const reviewedResults = new Map(Object.keys(contextCases).map(id => {
  const poem = poems.find(item => item.id === id);
  return [id, contextReview(poem.text, id)];
}));

function renderContext() {
  const id = state.context;
  const before = lexicalResults.get(id);
  const after = reviewedResults.get(id);
  const sample = contextCases[id];
  const sad = emotions.findIndex(emotion => emotion.k === 'sad');
  syncChoices('context', id);
  get('context-results').innerHTML = '<blockquote><span>' + sample.line + '행</span> ' +
    escapeHTML(before.lines[sample.line - 1].text.trim()) + '</blockquote>' + '<p class="context-signal">슬픔·상실 <b>' +
    percentage(before.vec[sad]) + ' → ' + percentage(after.vec[sad]) + '</b> <span>감지 ' + before.total + ' → ' + after.total +
    '회</span></p><p class="secondary">' + sample.description + '</p>' +
    vectorTable(['사전 감지', '문맥 보정'], [before.vec, after.vec]);
}

function setArtPane(pane) {
  syncChoices('art', pane);
  get('art-canvas-view').hidden = pane !== 'canvas';
  get('art-prompt-view').hidden = pane !== 'prompt';
  get('art-status').textContent = '';
}

function openArt() {
  const poem = state.poem;
  const art = describeArt(poem, results.get(poem.id));
  const key = poem.id + '-' + state.weight;
  if (artKey !== key) {
    clearImport();
    get('art-upload').value = '';
    artKey = key;
  }
  get('art-mode').textContent = '「' + poem.title + '」 · ' + modeName();
  get('art-prompt').value = art.prompt;
  get('art-rule').textContent = art.rule;
  get('art-legend').innerHTML = art.palette.map(item =>
    '<li><i aria-hidden="true" style="--emotion:' + item.color + '"></i>' + item.name + ' ' + percentage(item.value) + '</li>').join('');
  canvas.setAttribute('aria-label', poem.title + '의 감정 시화. ' + art.rule);
  get('art-save').disabled = !drawArt(canvas, poem, art);
  setArtPane('canvas');
  artDialog.showModal();
}

function saveArt() {
  const filename = state.poem.title + ' 감정 시화.png';
  canvas.toBlob(blob => {
    if (!blob) {
      get('art-status').textContent = 'PNG를 만들지 못했습니다.';
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    artDialog.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, 'image/png');
}

async function copyPrompt() {
  const field = get('art-prompt');
  try {
    await navigator.clipboard.writeText(field.value);
    get('art-status').textContent = '프롬프트를 복사했습니다.';
  } catch {
    field.focus();
    field.select();
    get('art-status').textContent = '선택된 프롬프트를 복사해 주세요.';
  }
}

function clearImport() {
  const image = get('art-import');
  image.hidden = true;
  image.removeAttribute('src');
  if (importedURL) URL.revokeObjectURL(importedURL);
  importedURL = undefined;
}

function importArt(event) {
  const file = event.target.files[0];
  if (!file) return;
  clearImport();
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    get('art-status').textContent = 'PNG, JPEG, WebP 이미지 중 하나를 골라 주세요.';
    event.target.value = '';
    return;
  }
  const image = get('art-import');
  const url = URL.createObjectURL(file);
  importedURL = url;
  image.onload = () => {
    if (importedURL !== url) return;
    image.hidden = false;
    get('art-status').textContent = '가져온 이미지는 이 브라우저에만 표시됩니다.';
  };
  image.onerror = () => {
    if (importedURL !== url) return;
    clearImport();
    event.target.value = '';
    get('art-status').textContent = '이미지를 열 수 없습니다.';
  };
  image.src = url;
}
