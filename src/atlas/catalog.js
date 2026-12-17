import { allComponents } from '../registry.jsx';
import previews from '../data/free-previews.json';
import pro from '../pro/data/pro-detail.json';
import chinese from '../pro/data/search-zh.json';
import { categories as suite } from '../rsuite/lib/registry';
import names from './names.json';
import { glossary } from './glossary.js';
import { suiteTags, suiteTitles } from './suiteTags.js';
import { categories, defaultScenes, splitWords } from './taxonomy.js';

const effects = {
  'text-animations': 'type', animations: 'motion', components: 'layout', backgrounds: 'background', micro: 'motion',
  Backgrounds: 'background', Text: 'type', '3D & Shaders': 'motion', 'UI & Cards': 'layout', 'Cursor Effects': 'motion',
};

const overrides = [
  [/^(count-up|counter|simple-graph|slosh-gauge)$/, 'data', 'dashboard hero', '数值'],
  [/^dock$/, 'nav', 'launcher desktop navigation', '程序坞 任务栏 悬停放大'],
  [/^folder(-float)?$/, 'nav', 'files desktop', '文件夹'],
  [/^stepper$/, 'nav', 'forms settings', '步骤导航 分步表单'],
  [/menu|nav|sidebar/, 'nav', 'navigation dashboard windows', '菜单'],
  [/glass-(icons|surface)|fluid-glass/, 'style', 'windows desktop navigation', '玻璃拟态 毛玻璃 透明'],
  [/rubber-segment/, 'input', 'pricing settings files', '分段控件 单选 胶囊切换'],
  [/switch|radio|spring-check|bell-toggle/, 'input', 'settings forms', '选择 开关'],
  [/^code-slots$/, 'input', 'forms settings', '验证码 OTP'],
  [/input|slider|field|wheel|button|dial|select|prompt-bar|slide-commit|rating/, 'input', 'forms settings', '交互'],
  [/loader|toast|tooltip|status-mark|thought-line|call-chip|voice-pill|preloader/, 'feedback', 'feedback notices', '提示'],
  [/^magic-bento$/, 'layout', 'hero dashboard desktop', '卡片 网格 便当盒'],
  [/gallery|carousel|masonry|posters|drift-wall|reel/, 'layout', 'content files', '图片 画廊'],
  [/card|scroll-stack/, 'layout', 'content dashboard', '卡片'],
  [/cursor|trail|crosshair/, 'motion', 'hero content', '光标 鼠标 跟随'],
];

const features = [
  [/gradient|chroma|grainient/, '渐变'], [/particle|stardust|swarm/, '粒子'], [/hover|magnet|tilt|proximity/, '悬停'],
  [/glow|shine|shiny|glare|light|beam|rays|laser/, '发光'], [/glitch|faulty/, '故障风'], [/type$|text-type/, '文字'],
  [/scroll|parallax/, '滚动'], [/wave|ripple/, '波纹'], [/grid|dot/, '网格'], [/pixel|ascii|dither/, '像素'],
  [/liquid|fluid|blob/, '流体'], [/button/, '按钮'], [/rotate|spin|orbit/, '旋转'], [/blur/, '模糊'],
];

function effect(slug, group, source) {
  const match = overrides.find(([pattern]) => pattern.test(slug));
  const category = match?.[1] || effects[group];
  const terms = chinese[slug];
  const tags = [
    ...splitWords(match?.[3] || ''),
    ...features.filter(([re]) => re.test(slug)).map(([, label]) => label),
    ...(source === 'pro' ? [...terms.t, ...terms.k] : []),
    group === 'micro' ? '微交互' : group === '3D & Shaders' ? '3D' : '',
    categories[category], '动效',
  ];
  return {
    id: source + ':' + slug, title: names[slug] || slug, source, category,
    tags: [...new Set(tags.filter(Boolean))], spots: splitWords(match?.[2] || defaultScenes[category]),
  };
}

const free = allComponents.map(({ slug, name, categorySlug, categoryName }) => ({
  ...effect(slug, categorySlug, 'bits'), name, group: categoryName, ...previews[slug],
  to: '/' + categorySlug + '/' + slug,
}));

const components = pro.components.map(item => ({
  ...effect(item.slug, item.group, 'pro'), name: item.name, description: item.description,
  keywords: item.tags, group: item.group, poster: item.preview, to: '/pro/docs/components/' + item.slug,
}));

const suiteTypes = {
  layout: 'layout', buttons: 'input', status: 'feedback', typography: 'style', overlays: 'feedback',
  navigation: 'nav', 'media-and-icons': 'style', 'form-category': 'input', entry: 'input',
  'data-pickers': 'input', 'date-time': 'input', 'data-grid': 'data', display: 'data',
  disclosure: 'layout', misc: 'motion', hooks: 'layout', effects: 'page',
};

const suiteItems = suite.flatMap(group => group.pages.map(page => {
  // Flat Design also links to Card. Show the component's own card layout in the gallery.
  const guide = glossary.find(x => x.demo === 'suite:' + page.id && x.art !== 'flat');
  const category = guide?.category || suiteTypes[group.id];
  return {
    id: 'suite:' + page.id, source: 'suite', name: page.name, title: suiteTitles[page.id] || page.title || page.name, category, term: guide?.id,
    description: page.description, tags: [...(guide?.tags || splitWords(suiteTags[page.id])), '组件'],
    keywords: [group.title || group.name, ...page.demos.map(d => d.title)],
    spots: guide?.spots || splitWords(page.id.startsWith('effects-') ? 'forms dashboard feedback' : defaultScenes[category]),
    to: '/rsuite/components/' + page.id,
  };
}));

// Match every Pro variant to its parent pattern. Keep variant URLs and images from the original registry.
const patterns = {
  'hero-section': '首屏主视觉 page hero', features: '产品功能 page hero content', bento: '便当盒布局 layout hero dashboard desktop',
  'social-proof': '客户评价 page hero pricing', contact: '联系我们 input forms', footer: '页脚导航 nav navigation',
  comparison: '方案对比 data pricing', navigation: '网站导航 nav navigation', auth: '登录注册 input forms',
  cta: '行动号召 page hero pricing', faq: '常见问题 layout pricing content', pricing: '套餐定价 layout pricing',
  stats: '统计指标 data dashboard hero', 404: '页面未找到 feedback feedback', profile: '个人资料 layout settings dashboard',
  about: '关于我们 page content', waitlist: '预约登记 input forms hero', showcase: '作品展示 page content',
  'how-it-works': '使用步骤 page content forms', download: '应用下载 page hero', blog: '博客文章 page content',
  ecommerce: '商品展示 page content pricing', 'ai-chat': '智能对话 page dashboard windows', 'prompt-input': '提示词输入 input forms launcher',
  'agent-activity': '任务动态 feedback feedback notices', 'tool-calls': '工具调用 feedback feedback dashboard',
  'agent-approval': '操作授权 feedback windows feedback', 'agent-plan': '任务计划 data dashboard',
  'ai-usage': '用量统计 data dashboard pricing', 'app-shell': '应用框架 layout dashboard windows',
  card: '信息卡片 layout content dashboard desktop', onboarding: '新手引导 page forms settings',
  kanban: '任务看板 data dashboard', wizard: '分步向导 input forms settings', comments: '评论区 page content',
  scheduling: '日程安排 input dashboard desktop', 'app-sidebar': '应用侧栏 nav dashboard files settings',
  'command-menu': '命令面板 nav launcher navigation dashboard', 'data-table': '数据表格 data dashboard files',
  dashboard: '仪表盘 data dashboard', 'app-dialog': '应用对话框 feedback windows feedback',
  notifications: '通知中心 feedback notices feedback', integrations: '集成管理 page settings dashboard',
  editor: '编辑器 input forms windows', 'settings-form': '设置表单 input settings forms',
  analytics: '分析图表 data dashboard', list: '信息列表 data files dashboard', forms: '表单输入 input forms',
  filtering: '筛选器 input dashboard files', feedback: '意见反馈 input feedback forms', support: '帮助支持 page content',
  billing: '账单管理 data pricing dashboard', chat: '聊天窗口 page windows dashboard', 'file-manager': '文件管理 data files dashboard',
  monitoring: '监控面板 data dashboard', navbar: '顶部导航 nav navigation', mobile: '移动界面 page navigation',
  'empty-state': '空状态反馈 feedback feedback files', paywall: '付费订阅 layout pricing', authentication: '身份验证 input forms settings',
};

function variants(groups, kind, path) {
  return groups.flatMap(group => {
    const [title, category, ...spots] = patterns[group.slug].split(' ');
    return group.variants.map((v, i) => ({
      id: kind + ':' + v.slug, source: 'pro', name: v.name, title: title + ' ' + (i + 1), category, spots,
      description: v.description, group: group.name, poster: v.img,
      tags: [...new Set([title, kind === 'app' ? '应用界面' : '网页区块', ...(chinese[v.slug]?.k || [])])],
      to: '/pro/docs/' + path + '/' + group.slug + '/' + v.slug,
    }));
  });
}

const templates = pro.templates.map(t => ({
  id: 'template:' + t.slug, source: 'pro', category: 'page', name: t.name, title: t.name + ' 模板',
  spots: ['hero', 'content'], description: t.description, tags: ['整站模板', ...t.tags],
  poster: t.poster, webm: t.video, to: '/pro/docs/templates/' + t.slug,
}));

const demos = [...free, ...components, ...suiteItems, ...variants(pro.blocks, 'block', 'blocks'), ...variants(pro.appUi, 'app', 'app-ui'), ...templates];
const byId = new Map(demos.map(e => [e.id, e]));
for (const term of glossary) {
  const demo = byId.get(term.demo);
  byId.set(term.id, { ...term, to: demo.to, poster: demo.poster, webm: demo.webm });
  demo.term ||= term.id;
}

// Interleave practical examples between definitions, independent of upstream catalogue ordering.
const front = [
  'guide:glass', 'guide:wave', 'guide:segment', 'guide:dock', 'guide:bento', 'guide:gradient',
  'guide:pricing', 'guide:command', 'bits:gradient-waves', 'guide:switch', 'bits:glass-surface', 'guide:toast',
  'bits:grainient', 'guide:flat', 'pro:horizon-bloom', 'guide:pill', 'app:dashboard-1', 'bits:card-swap',
  'bits:split-text', 'bits:silk', 'guide:tabs', 'bits:aurora', 'guide:skeleton', 'pro:chroma-current',
];

export const catalog = [...new Set([...front, ...byId.keys()])].map(id => byId.get(id));
export const catalogById = byId;
