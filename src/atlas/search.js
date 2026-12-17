import { categories, categoryAdvice, platforms, scenes, sceneLabel, scenePicks, sources } from './taxonomy.js';
import { guideById, glossary } from './glossary.js';

const compact = text => text.normalize('NFKC').toLowerCase().replace(/[\s_\-./]+/g, '');
const suffix = /(效果|风格|样式|动画|按钮|控件|组件|设计|布局|文字|卡片|动效|式)$/;
const words = value => value.toLowerCase().normalize('NFKC').split(/[\s,，、#]+/).filter(Boolean);

function index(entry) {
  const term = guideById.get(entry.term);
  const titles = [entry.title, entry.name].filter(Boolean).map(compact);
  const labels = [categories[entry.category], ...entry.tags, term?.name, term?.title, ...(term?.tags || []), entry.group,
    ...entry.spots.flatMap(k => [platforms[scenes[k][0]], scenes[k][1], scenes[k][3]])];
  const details = [entry.id, entry.description, entry.tip, entry.url, sources[entry.source], ...(entry.keywords || [])];
  return { entry, titles, labels: compact(labels.join('|')), details: compact(details.join('|')) };
}

export const makeIndex = entries => entries.map(index);
const terms = makeIndex(glossary);

function score(record, part) {
  if (record.titles.includes(part)) return 120;
  if (record.titles.some(name => name.startsWith(part))) return 95;
  if (record.titles.some(name => name.includes(part))) return 75;
  if (record.labels.includes(part)) return 54;
  if (record.details.includes(part)) return 20;
  return 0;
}

function matches(record, query) {
  let sum = 0;
  for (const part of query) {
    let n = score(record, part);
    if (!n) {
      const short = part.replace(suffix, '');
      if (short && short !== part) n = score(record, short) * 0.4;
    }
    if (!n) return 0;
    sum += n;
  }
  return sum;
}

export function suggestTerms(value) {
  const query = words(value).map(compact).filter(Boolean);
  if (!query.length) return glossary.slice(0, 6);
  return terms.map(record => {
    const tokens = [record.entry.title, record.entry.name, ...record.entry.tags].map(compact);
    return { entry: record.entry, score: Math.max(...query.map(q =>
      Math.max(score(record, q), ...tokens.map(t => t.length >= 2 && q.includes(t) ? 50 + t.length : 0)))) };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 6).map(x => x.entry);
}

export function filterIndex(records, filters, saved) {
  const { q = '', scope, category, platform, spot, tag, source, sort } = filters;
  const tokens = words(q).map(compact).filter(Boolean);
  const hits = [];
  for (const record of records) {
    const e = record.entry;
    if (scope === 'saved' && !saved.has(e.id)) continue;
    if ((scope === 'mine' || scope === 'guide') && e.source !== scope) continue;
    if (category && category !== e.category || source && source !== e.source) continue;
    if (platform && !e.spots.some(k => scenes[k][0] === platform)) continue;
    if (spot && !e.spots.includes(spot) || tag && !e.tags.includes(tag)) continue;
    const relevance = tokens.length ? matches(record, tokens) : 1;
    if (!relevance) continue;
    let rank = relevance * 10;
    if (spot) {
      const pick = scenePicks[spot].indexOf(e.id);
      rank += pick >= 0 ? 30 - pick * 2 : e.spots[0] === spot ? 8 : 2;
    }
    else if (platform && scenes[e.spots[0]]?.[0] === platform) rank += 6;
    if (!spot && (platform || tokens.length)) rank += e.source === 'guide' ? 4 : 0;
    hits.push({ entry: e, rank });
  }
  hits.sort((a, b) => {
    if (sort === 'asc' || sort === 'desc') return (sort === 'asc' ? 1 : -1) * (a.entry.name || a.entry.title).localeCompare(b.entry.name || b.entry.title, 'zh-CN');
    if (sort === 'recent') return (b.entry.updated || 0) - (a.entry.updated || 0) || b.rank - a.rank;
    return b.rank - a.rank;
  });
  return hits.map(hit => hit.entry);
}

export function related(entry, all, spot) {
  const tags = new Set(entry.tags);
  const candidates = [];
  for (const other of all) {
    if (entry.id === other.id) continue;
    const tied = entry.demo === other.id || other.demo === entry.id || entry.term === other.id || other.term === entry.id;
    const shared = entry.spots.filter(s => other.spots.includes(s));
    const match = other.tags.filter(t => tags.has(t));
    const same = entry.category === other.category;
    if (!tied && !same && !shared.length && !match.length) continue;
    const rank = (tied ? 100 : 0) + (same ? 5 : 0) + match.length * 2 + shared.length * 3 +
      (shared.includes(spot) ? 6 : 0) + (other.source === 'guide' ? 2 : 0);
    const reason = tied ? (other.source === 'guide' ? '对应术语' : '相关示例') :
      shared.length ? scenes[shared.includes(spot) ? spot : shared[0]][1] : match[0] || categories[entry.category];
    candidates.push({ entry: other, rank, reason });
  }
  const result = [];
  for (const item of candidates.sort((a, b) => b.rank - a.rank)) {
    if (!result.some(x => x.entry.group && item.entry.group === x.entry.group && item.entry.id.split(':')[0] === x.entry.id.split(':')[0])) result.push(item);
    if (result.length === 3) break;
  }
  return result;
}

export function buildPrompt(entry, spot) {
  const term = guideById.get(entry.term);
  const placements = spot && entry.spots.includes(spot) ? [spot] : entry.spots;
  return [
    '请在当前项目中实现「' + entry.title + '」' + (entry.name ? '（' + entry.name + '）' : '') + '。',
    term && '关联术语为 ' + term.title + '（' + term.name + '）。' + term.description,
    entry.description, entry.tags.length && '视觉和交互关键词包括 ' + entry.tags.join('、') + '。',
    placements.length && '适用位置为 ' + placements.map(sceneLabel).join('、') + '。',
    placements.length === 1 && scenes[placements[0]][2],
    entry.tip || term?.tip || categoryAdvice[entry.category],
    entry.to && '参考示例 https://kingenbomb.github.io/#' + entry.to,
    entry.url && '参考来源 ' + entry.url,
    entry.image && '参考我另附的截图，保留其中的层次和交互重点。',
    '沿用项目现有组件和配色，适配窄屏、键盘操作与减少动态效果偏好。',
  ].filter(Boolean).join('\n');
}
