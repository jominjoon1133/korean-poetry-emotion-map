import { emotions, percentage } from './analysis.js';
import { motifs, primaryLine, profiles } from './profiles.js';

const motifKinds = {
  cat: 'whiskers', azalea: 'flower', chohon: 'hill', sanyuhwa: 'hill', seosi: 'stars',
  portrait: 'well', silence: 'hill', gwangya: 'hill', hyangsu: 'river', moran: 'flower',
  window: 'window', king: 'stars', boat: 'boat', comfort: 'river', nongae: 'flower',
};
const shapeNames = {
  whiskers: '휘어진 수염 선', flower: '꽃잎 형태', hill: '겹친 능선', stars: '달과 별',
  well: '물결이 이는 우물', window: '유리창의 틀', river: '굽은 물결', boat: '돛과 물결',
};

function sketch(ctx, kind) {
  ctx.beginPath();
  if (kind === 'whiskers') {
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(175 + i * 18, 330 + i * 14);
      ctx.bezierCurveTo(304, 312 + i * 26, 475, 275 + i * 33, 632 - i * 18, 332 + i * 26);
    }
  } else if (kind === 'flower') {
    for (let i = 0; i < 9; i++) {
      const angle = i * Math.PI * 2 / 9;
      const x = 492 + 70 * Math.cos(angle);
      const y = 345 + 70 * Math.sin(angle);
      ctx.moveTo(x + 69 * Math.cos(angle), y + 69 * Math.sin(angle));
      ctx.ellipse(x, y, 69, 33, angle, 0, Math.PI * 2);
    }
    ctx.moveTo(486, 416);
    ctx.quadraticCurveTo(473, 478, 398, 530);
  } else if (kind === 'hill') {
    ctx.moveTo(103, 455);
    ctx.quadraticCurveTo(203, 254, 365, 410);
    ctx.quadraticCurveTo(488, 201, 689, 449);
    ctx.moveTo(94, 478);
    ctx.quadraticCurveTo(229, 366, 379, 460);
    ctx.quadraticCurveTo(505, 360, 704, 492);
  } else if (kind === 'stars') {
    ctx.arc(486, 352, 60, .28, Math.PI * 1.78);
    for (const [x, y] of [[221, 341], [310, 447], [601, 413], [630, 309]]) {
      ctx.moveTo(x - 13, y);
      ctx.lineTo(x + 13, y);
      ctx.moveTo(x, y - 15);
      ctx.lineTo(x, y + 15);
    }
  } else if (kind === 'well') {
    for (const [rx, ry] of [[153, 69], [110, 47], [73, 29]]) {
      ctx.moveTo(434 + rx, 398);
      ctx.ellipse(434, 398, rx, ry, 0, 0, Math.PI * 2);
    }
  } else if (kind === 'window') {
    ctx.rect(298, 285, 216, 196);
    ctx.moveTo(406, 285);
    ctx.lineTo(406, 481);
    ctx.moveTo(298, 383);
    ctx.lineTo(514, 383);
    ctx.moveTo(474, 335);
    ctx.arc(458, 335, 16, 0, Math.PI * 2);
  } else {
    for (const y of [432, 457, 482]) {
      ctx.moveTo(116, y);
      ctx.bezierCurveTo(273, y - 83, 468, y + 60, 684, y - 24);
    }
    if (kind === 'boat') {
      ctx.moveTo(424, 407);
      ctx.lineTo(424, 294);
      ctx.lineTo(352, 392);
      ctx.lineTo(424, 392);
      ctx.moveTo(342, 412);
      ctx.lineTo(485, 404);
      ctx.quadraticCurveTo(445, 448, 375, 442);
      ctx.closePath();
    }
  }
  ctx.stroke();
}

export function describeArt(poem, result) {
  const kind = motifKinds[poem.id];
  const material = motifs[poem.id];
  const line = primaryLine(profiles[poem.id]);
  const verse = result.lines[line - 1].text.trim();
  const palette = emotions.map((emotion, index) => ({ ...emotion, value: result.vec[index] }))
    .filter(item => item.value > 0).sort((a, b) => b.value - a.value);
  const colorText = palette.map(item => item.name + ' ' + percentage(item.value)).join(', ');
  return { kind, material, verse, palette,
    rule: '원문의 소재는 ' + material.join(' · ') + '입니다. 시화에는 ' + shapeNames[kind] +
      ' 형태를 썼으며, 감정 비율에 따라 색 번짐의 크기와 농도가 달라집니다.',
    prompt: '한국 근대시 「' + poem.title + '」(' + poem.poet + ')를 읽고 가로형 시화 한 장을 그려 주세요.\n' +
      '시구: “' + verse + '”\n주제: ' + poem.theme + '\n소재: ' + material.join(', ') +
      '\n감정과 비율: ' + (colorText || '감지 없음') +
      '\n따뜻한 종이 위의 옅은 먹 번짐과 간결한 선으로 표현하고, 작품을 읽는 데 방해가 되는 글자와 장식은 생략해 주세요.',
  };
}

export function drawArt(canvas, poem, art) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.fillStyle = '#fcf7ef';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#d7c9b9';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(36, 35, 728, 590);
  for (const [index, item] of art.palette.entries()) {
    const x = 285 + (index % 3) * 115;
    const y = 366 + Math.floor(index / 3) * 37 + (index % 2) * 39;
    const radius = 60 + 172 * Math.sqrt(item.value);
    const wash = ctx.createRadialGradient(x, y, 8, x, y, radius);
    wash.addColorStop(0, item.color);
    wash.addColorStop(1, item.color + '00');
    ctx.globalAlpha = .13 + .65 * item.value;
    ctx.fillStyle = wash;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#563f47';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  sketch(ctx, art.kind);
  ctx.fillStyle = '#362a2a';
  ctx.font = '600 44px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText(poem.title, 70, 125, 655);
  ctx.font = '24px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText(poem.poet, 73, 166, 650);
  ctx.font = '26px Batang, AppleMyungjo, serif';
  ctx.fillText(art.verse, 72, 586, 650);
  return true;
}
