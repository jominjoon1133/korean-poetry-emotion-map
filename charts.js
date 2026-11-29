import { emotions, percentage, principalComponents } from './analysis.js';

export function profileChart(result, comparison) {
  const legend = '<ul class="profile-legend"><li><i aria-hidden="true"></i>선택 작품</li>' +
    (comparison ? '<li><i aria-hidden="true"></i>추천 1위</li>' : '') + '</ul>';
  const ticks = [0, 25, 50, 75, 100].map(value => '<span>' + value + '%</span>').join('');
  const rows = emotions.map((emotion, index) => {
    const value = result.vec[index];
    const reference = comparison ? comparison.vec[index] : null;
    return '<li><span>' + emotion.name + '</span><span class="profile-tracks" aria-hidden="true" style="--emotion:' +
      emotion.color + ';--main:' + value * 100 + '%;--reference:' + (reference ?? 0) * 100 + '%"><i></i>' +
      (reference ? '<i></i>' : '') + '</span><strong>' + percentage(value) + '</strong>' +
      (comparison ? '<span class="profile-reference"><span class="visually-hidden">추천 1위 </span>' +
        percentage(reference) + '</span>' : '') + '</li>';
  }).join('');
  return legend + '<div class="profile-ruler" aria-label="가로축 0~100퍼센트">' + ticks + '</div>' +
    '<ul class="profile-rows" aria-label="감정별 비율">' + rows + '</ul>';
}

function axisDetails(axis, number) {
  const ordered = axis.loadings.map((value, index) => ({ value, name: emotions[index].name }))
    .sort((a, b) => b.value - a.value);
  const positive = ordered[0];
  const negative = ordered[ordered.length - 1];
  const from = number === 1 ? '오른쪽' : '위쪽';
  const to = number === 1 ? '왼쪽' : '아래쪽';
  const describe = item => item.name + ' ' + (item.value >= 0 ? '+' : '−') + Math.abs(item.value).toFixed(2);
  return '<li><strong>PC' + number + ' · 설명 분산 ' + percentage(axis.variance) + '</strong><span>' +
    from + ' ' + describe(positive) + ' / ' + to + ' ' + describe(negative) + '</span></li>';
}

function placePoint(element, point) {
  element.style.left = point.x + '%';
  element.style.top = point.y + '%';
}

function findOverlappingGroups(points, limit) {
  const groups = [];
  for (const point of points) {
    const combined = [point];
    for (let index = groups.length - 1; index >= 0; index--) {
      if (groups[index].some(other => Math.hypot(point.x - other.x, point.y - other.y) <= limit)) {
        combined.push(...groups[index]);
        groups.splice(index, 1);
      }
    }
    groups.push(combined.sort((a, b) => a.index - b.index));
  }
  return groups.sort((a, b) => a[0].index - b[0].index);
}

function poemOption(point, currentId) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.openPoem = point.poem.id;
  button.textContent = (point.index + 1) + '. ';
  const name = document.createElement('span');
  name.textContent = point.poem.title;
  button.append(name);
  if (point.poem.id === currentId) button.setAttribute('aria-current', 'true');
  item.append(button);
  return item;
}

export function showMap(container, poems, results, currentId) {
  const { axes, points } = principalComponents(poems.map(poem => results.get(poem.id).vec));
  const extent = Math.max(.05, ...points.flat().map(Math.abs));
  const positions = poems.map((poem, index) => ({
    poem, index, x: 50 + 39 * points[index][0] / extent, y: 50 - 39 * points[index][1] / extent,
  }));
  const visual = document.createElement('div');
  const plot = document.createElement('div');
  plot.className = 'pca-plot';
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-label', '감정 지도 산점도. 중심에서 오른쪽이 PC1 양의 방향, 위쪽이 PC2 양의 방향입니다.');
  plot.innerHTML = '<span class="pca-axis-x" aria-hidden="true">PC1</span><span class="pca-axis-y" aria-hidden="true">PC2</span>';
  for (const point of positions) {
    const dot = document.createElement('span');
    dot.className = 'pca-location';
    dot.dataset.pcaLocation = point.poem.id;
    dot.setAttribute('aria-hidden', 'true');
    placePoint(dot, point);
    plot.append(dot);
  }
  const controls = document.createElement('div');
  plot.append(controls);

  const picker = document.createElement('section');
  picker.id = 'pca-nearby';
  picker.className = 'pca-nearby';
  picker.hidden = true;
  picker.setAttribute('aria-labelledby', 'pca-nearby-title');
  picker.innerHTML = '<h3 id="pca-nearby-title">겹친 작품</h3><ul class="pca-list"></ul>';
  const choices = picker.querySelector('ul');
  visual.append(plot, picker);

  const details = document.createElement('div');
  const explanation = document.createElement('ul');
  explanation.className = 'pca-explanation';
  explanation.innerHTML = axes.map((axis, index) => axisDetails(axis, index + 1)).join('');
  const guidance = document.createElement('p');
  guidance.className = 'pca-guidance secondary';
  guidance.textContent = '가까운 점은 2차원에서 감정 구성이 비슷합니다. ‘2편’처럼 표시된 버튼을 누르면 겹친 작품을 고를 수 있습니다.';
  const list = document.createElement('ol');
  list.className = 'pca-list';
  list.setAttribute('aria-label', '지도에 표시된 전체 작품');
  list.append(...positions.map(point => poemOption(point, currentId)));
  details.append(explanation, guidance, list);
  container.replaceChildren(visual, details);

  let activeGroup;
  let lastGrouping;
  function closePicker() {
    const button = activeGroup;
    button?.setAttribute('aria-expanded', 'false');
    activeGroup = undefined;
    picker.hidden = true;
    return button;
  }

  function openPicker(button, group) {
    if (closePicker() === button) return;
    choices.replaceChildren(...group.map(point => poemOption(point, currentId)));
    activeGroup = button;
    activeGroup.setAttribute('aria-expanded', 'true');
    picker.hidden = false;
    choices.querySelector('button').focus({ preventScroll: true });
    picker.scrollIntoView({ block: 'nearest' });
  }

  visual.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeGroup) {
      event.preventDefault();
      closePicker().focus();
    }
  });

  function renderControls() {
    const width = plot.clientWidth;
    if (!width) return;
    const targetSize = parseFloat(getComputedStyle(plot).getPropertyValue('--pca-target-size'));
    const groups = findOverlappingGroups(positions, (targetSize + 2) * 100 / width);
    const grouping = groups.map(group => group.map(point => point.index).join(',')).join('|');
    if (grouping === lastGrouping) return;
    lastGrouping = grouping;
    closePicker();
    controls.replaceChildren(...groups.map(group => {
      const point = group[0];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pca-point';
      placePoint(button, point);
      if (group.some(item => item.poem.id === currentId)) button.setAttribute('aria-current', 'true');

      if (group.length === 1) {
        button.dataset.openPoem = point.poem.id;
        button.textContent = point.index + 1;
        button.title = point.poem.title + ' · ' + point.poem.poet;
        button.setAttribute('aria-label', button.title + ' 열기');
      } else {
        button.classList.add('pca-group');
        button.textContent = group.length + '편';
        button.title = group.map(item => item.poem.title).join(', ');
        button.setAttribute('aria-label', '겹친 작품 ' + group.length + '편 · ' + button.title);
        button.setAttribute('aria-controls', picker.id);
        button.setAttribute('aria-expanded', 'false');
        button.addEventListener('click', () => openPicker(button, group));
      }
      return button;
    }));
  }

  renderControls();
  const observer = new ResizeObserver(renderControls);
  observer.observe(plot);
  return () => observer.disconnect();
}
