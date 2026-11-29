export const emotions = [
  { k: 'joy', name: '기쁨·생동', def: '즐거움이나 활력으로 마음이 밝고 힘차게 움직이는 상태다.', color: '#a75b16' },
  { k: 'calm', name: '평온·위안', def: '긴장이 누그러지고 안정감이나 위로를 느끼는 상태다.', color: '#39735b' },
  { k: 'love', name: '애정·헌신', def: '대상을 아끼고 돌보거나 자신을 내어 주려는 마음이다.', color: '#a64870' },
  { k: 'longing', name: '그리움·향수', def: '멀어진 사람이나 장소, 시간을 다시 만나고 싶은 마음이다.', color: '#826127' },
  { k: 'sad', name: '슬픔·상실', def: '이별이나 잃어버린 대상 때문에 느끼는 비애다.', color: '#306b9b' },
  { k: 'lonely', name: '외로움·소외', def: '관계나 공동체에서 떨어져 홀로 남았다고 느끼는 상태다.', color: '#6557a3' },
  { k: 'uneasy', name: '불안·갈등', def: '위협을 예상하거나 상충하는 생각 사이에서 마음이 흔들리는 상태다.', color: '#526574' },
  { k: 'anger', name: '분노·저항', def: '부당함이나 침해를 느끼고 이에 맞서려는 정서다.', color: '#ad4e45' },
  { k: 'hope', name: '희망·의지', def: '가능성을 기대하거나 어려움을 견디고 나아가려는 마음이다.', color: '#267582' },
];

// 첫 항목은 표제어이며, 이후 항목은 같은 표제어의 실제 매칭 표기다.
export const lexicon = {
  joy: [
    ['기쁨', '기쁘다', '기쁘고', '기쁜', '기뻐', '기뻐서'], ['환희'], ['웃음', '웃다', '웃고', '웃는', '웃으며', '웃었다'],
    ['즐거움', '즐겁다', '즐거운', '즐거워'], ['황홀', '황홀한', '황홀하다', '황홀히'], ['생기'], ['유쾌', '유쾌한'],
    ['신나다', '신나는', '신나게'], ['반가움', '반갑다', '반가운', '반가워'], ['흥겨움', '흥겨운', '흥겹다'],
    ['싱그러움', '싱그러운', '싱그럽다'], ['뛰놀다', '뛰노는', '뛰놀며', '뛰놀아라'], ['미소', '미소를 짓다'],
  ],
  calm: [
    ['평온', '평온한'], ['고요', '고요한', '고요히'], ['평화', '평화로운'], ['포근함', '포근한', '포근히', '폭은한'],
    ['따뜻함', '따뜻한', '따뜻하게'], ['안온', '안온한'], ['편안함', '편안한', '편안히'], ['위로하다', '위로하며', '위로하는', '위로해', '慰勞', '위로를 받다', '위로가 되다', '위로의 말'],
    ['온기'], ['아늑함', '아늑한', '아늑하다'], ['잔잔함', '잔잔한', '잔잔히'], ['쉼', '쉬어'], ['잠잠함', '잠잠한'],
  ],
  love: [
    ['사랑', '사랑하다', '사랑하는', '사랑하던', '사랑하든', '사랑하고', '사랑하리라', '사랑하여', '사랑해서', '사랑해야지'],
    ['아끼다', '아끼는', '아껴'], ['보살피다', '보살피는', '보살펴'], ['헌신'], ['애정'], ['연모', '연모해', '戀慕해'],
    ['다정함', '다정한', '다정히'], ['정겨움', '정겨운'], ['어여쁨', '어여쁜', '어엿븐', '어여쁘다'],
    ['애틋함', '애틋한'], ['은혜', '恩惠'], ['돌봄', '돌보다', '돌보는'], ['보듬다', '보듬는'], ['가엾다', '가엾은', '가엾어집니다'],
  ],
  longing: [
    ['그리움', '그립다', '그리운', '그리워', '그리워서', '그리워하다', '그리워합니다', '그리우려나', '그립어', '그리워집니다'],
    ['향수', '鄕愁'], ['못 잊다', '못 잊는', '못 잊어', '못 니저', '못니저'],
    ['다시 보고 싶다', '보고 싶어', '보고 싶어서', '보고 싶은'], ['기다림', '기다린다', '기다리다', '기다리고', '기다리는', '기다려', '기둘리고'],
    ['추억', '追憶'], ['회상', '회상하다'], ['옛 생각', '옛생각'], ['그때가 그립다'],
    ['애타다', '애가 타다', '애탄다', '애타는'], ['잊힐 리야', '잊힐리야', '닛칠리야', '니칠리야'],
    ['사무치다', '사무치게', '사무치는'],
  ],
  sad: [
    ['슬픔', '슬프다', '슬픈', '슬푼', '슬퍼', '슬퍼서', '슬퍼하는', '슬퍼하고', '슬퍼할', '슬피', '섧게', '구슬픈'],
    ['설움', '서럽다', '서러운', '서러워', '서러움', '셜움', '셜워', '서름', '설음'], ['눈물', '눈믈'], ['상실'],
    ['이별', '離別'], ['통곡', '통곡하다', '통곡하며', '痛哭'], ['애도'], ['울다', '울고', '울며', '우는', '울던', '운다', '울음', '울었는지', '우름', '우러', '울었소이다', '울더랍니다', '우옵내다'],
    ['비애', '悲哀'], ['서글픔', '서글픈'], ['비통', '비통한'], ['침통', '침통한'], ['섭섭함', '섭섭해서', '섭섭해'],
    ['상복', '喪服'],
  ],
  lonely: [
    ['외로움', '외롭다', '외로운', '외로워', '외로워서', '외로히'], ['고독', '고독한', '孤獨'], ['쓸쓸함', '쓸쓸한', '쓸쓸히'],
    ['홀로', '혼자서', '혼자'], ['소외', '소외된'], ['적막', '적막한', '寂寞'], ['외톨이'], ['고립'], ['인적 없는', '인적이 없는'],
    ['아무도 없는'], ['동떨어져', '동떨어진'], ['을씨년스러운', '을씨년스럽다'], ['허전함', '허전한'],
  ],
  uneasy: [
    ['두려움', '두렵다', '두려운', '두려워'], ['괴로움', '괴롭다', '괴로와', '괴로워', '괴로워했다', '괴로와햇다', '괴로워하며', '괴로워하던'],
    ['부끄러움', '부끄러운', '부끄러워', '부끄럼', '붓그러움'], ['무서움', '무서운', '무서워'],
    ['떨다', '떨며', '떨리는', '떨었다'], ['초조', '초조한'], ['불안', '불안한'], ['고민'],
    ['의심', '의심스러운'], ['망설임', '망설이다', '망설이며'], ['걱정', '걱정스러운'], ['막막함', '막막한'],
    ['참기 어렵다', '참기 어려운'],
  ],
  anger: [
    ['분노', '분노한', '憤怒'], ['원망', '원망하다', '원망스러운'], ['항거'], ['저항'], ['증오'],
    ['미움', '미워', '미웠다', '미웁니다', '미워집니다', '미워하면', '미워할', '미워하는', '미우나', '미워라', '미워져'],
    ['격노'], ['울분'], ['억울함', '억울한', '억울하다'], ['역겨움', '역겹다', '역겨워', '역겨운', '역겨어'],
    ['빼앗기다', '빼앗긴', '빼앗겨'], ['의분', '義憤'], ['분개'],
  ],
  hope: [
    ['희망', '希望', '희망하다'], ['소망', '소망하다'], ['다짐', '다짐하다'], ['굳세다', '굳센', '굳세게'],
    ['결심', '결심한'], ['믿음', '믿는다', '믿어', '믿으며', '믿습니다'], ['기대', '기대하다'], ['일어서다', '일어서는'],
    ['견디다', '견디고', '견뎌'], ['버티다', '버티고'], ['살아내다', '살아내는'], ['다시 오리라', '다시 오리라고'],
    ['이룩하다', '이룩할'],
  ],
};

function normalizeForm(text) {
  return text.normalize('NFC').replace(/[ \t\u3000]+/g, ' ');
}

function escapePattern(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\t\\u3000]+');
}

const forms = new Map();
emotions.forEach((emotion, index) => {
  for (const family of lexicon[emotion.k]) {
    for (const form of family) {
      const key = normalizeForm(form);
      const previous = forms.get(key);
      if (previous && previous.index !== index) {
        throw new Error('감정 사전에서 범주가 겹치는 표기 ' + key);
      }
      forms.set(key, { index, term: family[0] });
    }
  }
});

const alternatives = [...forms.keys()].sort((a, b) => b.length - a.length).map(escapePattern).join('|');
const unit = '[\\p{L}\\p{M}\\p{N}]';
const particles = '으로부터|에게서|께서는|으로는|으로도|에서만|이라도|보다도|로야|로도|이라면|이라서|이었다|이더이다|입니다|이다|으로|에서|에게|까지|부터|마저|조차|께서|처럼|보다|한테|이야|이라|이랑|하고|이|가|을|를|은|는|에|의|로|와|과|도|만';
const matcher = new RegExp('(?<!' + unit + ')(?:' + alternatives + ')(?=(?:' + particles + ')?(?!' + unit + '))', 'gu');
const emptyCounts = () => emotions.map(() => 0);

export function analyze(text, id = 'custom', excludeHit = () => false) {
  const normalized = text.normalize('NFC').replace(/\r\n?/g, '\n');
  const totalCounts = emptyCounts();
  const lines = [];
  let stanza = 0;
  let newStanza = true;

  for (const text of normalized.split('\n')) {
    if (!text.trim()) {
      newStanza = true;
      continue;
    }
    if (newStanza) stanza += 1;
    newStanza = false;
    const counts = emptyCounts();
    const hits = [];
    for (const match of text.matchAll(matcher)) {
      const { index, term } = forms.get(normalizeForm(match[0]));
      const hit = { start: match.index, end: match.index + match[0].length, text: match[0], term, index };
      if (excludeHit(text, hit)) continue;
      hits.push(hit);
      counts[index] += 1;
      totalCounts[index] += 1;
    }
    lines.push({ no: lines.length + 1, stanza, text, counts, hits });
  }

  const total = totalCounts.reduce((sum, count) => sum + count, 0);
  const vec = totalCounts.map(count => total === 0 ? 0 : count / total);
  const max = Math.max(...totalCounts);
  const leaders = max ? emotions.filter((_, index) => totalCounts[index] === max).map(emotion => emotion.k) : [];
  return { id, vec, dominant: leaders[0] ?? null, leaders, lines, totalCounts, total, method: 'lexicon' };
}

const percentFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
export function percentage(value) {
  return percentFormat.format(value * 100) + '%';
}

export function similarTo(result, poems, results) {
  const norm = Math.hypot(...result.vec);
  if (!norm) return [];
  return poems
    .filter(poem => poem.id !== result.id && results.get(poem.id).leaders.length > 0)
    .map(poem => {
      const other = results.get(poem.id).vec;
      const dot = other.reduce((sum, value, index) => sum + value * result.vec[index], 0);
      return { poem, score: Math.min(1, dot / (norm * Math.hypot(...other))) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export function contextReview(text, id) {
  return analyze(text, id, (line, hit) => {
    if (hit.term !== '울다') return false;
    for (const phrase of line.matchAll(/(?<![\p{L}\p{M}\p{N}])닭[ \t\u3000]+(우는)[ \t\u3000]+소리(?![\p{L}\p{M}\p{N}])/gu)) {
      if (hit.start === phrase.index + phrase[0].indexOf(phrase[1])) return true;
    }
    return false;
  });
}

function normalizeVector(vector) {
  const sum = vector.reduce((total, value) => total + value, 0);
  return sum ? vector.map(value => value / sum) : vector;
}

export function interpretationVector(notes) {
  const strengths = emptyCounts();
  for (const [, key, strength] of notes) {
    const index = emotions.findIndex(emotion => emotion.k === key);
    strengths[index] = Math.max(strengths[index], strength);
  }
  return normalizeVector(strengths);
}

export function blendResult(lexical, profile, lexicalWeight) {
  if (!profile || lexicalWeight === 1) return lexical;
  const vec = normalizeVector(lexical.vec.map((value, index) =>
    value * lexicalWeight + profile[index] * (1 - lexicalWeight)));
  const max = Math.max(...vec);
  const leaders = max ? emotions.filter((_, index) => Math.abs(vec[index] - max) < 1e-10).map(emotion => emotion.k) : [];
  return { ...lexical, vec, leaders, dominant: leaders[0] ?? null, method: 'hybrid' };
}

// Jacobi 회전으로 대칭 공분산 행렬의 직교 고유벡터를 구합니다.
export function principalComponents(vectors) {
  const width = vectors[0].length;
  const center = Array.from({ length: width }, (_, index) =>
    vectors.reduce((sum, vector) => sum + vector[index], 0) / vectors.length);
  const samples = vectors.map(vector => vector.map((value, index) => value - center[index]));
  const covariance = center.map((_, i) => center.map((_, j) =>
    samples.reduce((sum, vector) => sum + vector[i] * vector[j], 0) / Math.max(1, samples.length - 1)));
  const basis = center.map((_, i) => center.map((_, j) => Number(i === j)));

  for (let step = 0; step < width * width * 12; step++) {
    let p = 0;
    let q = 1;
    let largest = 0;
    for (let i = 0; i < width; i++) {
      for (let j = i + 1; j < width; j++) {
        const magnitude = Math.abs(covariance[i][j]);
        if (magnitude > largest) {
          p = i;
          q = j;
          largest = magnitude;
        }
      }
    }
    if (largest < 1e-12) break;
    const pp = covariance[p][p];
    const qq = covariance[q][q];
    const pq = covariance[p][q];
    const angle = .5 * Math.atan2(2 * pq, qq - pp);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    for (let i = 0; i < width; i++) {
      if (i !== p && i !== q) {
        const ip = covariance[i][p];
        const iq = covariance[i][q];
        covariance[i][p] = covariance[p][i] = c * ip - s * iq;
        covariance[i][q] = covariance[q][i] = s * ip + c * iq;
      }
      const ip = basis[i][p];
      const iq = basis[i][q];
      basis[i][p] = c * ip - s * iq;
      basis[i][q] = s * ip + c * iq;
    }
    covariance[p][p] = c * c * pp - 2 * c * s * pq + s * s * qq;
    covariance[q][q] = s * s * pp + 2 * c * s * pq + c * c * qq;
    covariance[p][q] = covariance[q][p] = 0;
  }

  const ordered = center.map((_, i) => ({ index: i, variance: Math.max(0, covariance[i][i]) }))
    .sort((a, b) => b.variance - a.variance);
  const totalVariance = ordered.reduce((sum, item) => sum + item.variance, 0);
  const axes = ordered.slice(0, 2).map(({ index, variance }) => {
    const loadings = basis.map(row => row[index]);
    const strongest = loadings.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a);
    return { variance: totalVariance ? variance / totalVariance : 0, loadings: strongest < 0 ? loadings.map(value => -value) : loadings };
  });
  return { axes, points: samples.map(vector =>
    axes.map(axis => vector.reduce((sum, value, i) => sum + value * axis.loadings[i], 0))) };
}
