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

export function showMap(container, poems, results, currentId) {
  const { axes, points } = principalComponents(poems.map(poem => results.get(poem.id).vec));
  const extent = Math.max(.05, ...points.flat().map(Math.abs));
  const plot = document.createElement('div');
  plot.className = 'pca-plot';
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-label', '감정 지도 산점도. 중심에서 오른쪽이 PC1 양의 방향, 위쪽이 PC2 양의 방향입니다.');
  plot.innerHTML = '<span class="pca-axis-x" aria-hidden="true">PC1</span><span class="pca-axis-y" aria-hidden="true">PC2</span>';
  const list = document.createElement('ol');
  list.className = 'pca-list';
  poems.forEach((poem, index) => {
    const point = document.createElement('button');
    point.type = 'button';
    point.dataset.openPoem = poem.id;
    point.className = 'pca-point';
    point.style.left = (50 + 39 * points[index][0] / extent) + '%';
    point.style.top = (50 - 39 * points[index][1] / extent) + '%';
    point.textContent = index + 1;
    point.title = poem.title + ' · ' + poem.poet;
    point.setAttribute('aria-label', point.title + ' 열기');
    if (poem.id === currentId) point.setAttribute('aria-current', 'true');
    plot.append(point);
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.openPoem = poem.id;
    const name = document.createElement('span');
    name.textContent = poem.title;
    button.textContent = (index + 1) + '. ';
    button.append(name);
    item.append(button);
    list.append(item);
  });
  const explanation = document.createElement('ul');
  explanation.className = 'pca-explanation';
  explanation.innerHTML = axes.map((axis, index) => axisDetails(axis, index + 1)).join('');
  const guidance = document.createElement('p');
  guidance.className = 'pca-guidance secondary';
  guidance.textContent = '가까운 점은 2차원에서 감정 구성이 비슷합니다. 가까이 겹친 점은 아래 작품명으로 열 수 있습니다.';
  const details = document.createElement('div');
  details.append(explanation, guidance, list);
  container.replaceChildren(plot, details);
}
