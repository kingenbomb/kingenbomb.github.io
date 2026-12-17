// Scene order is also the order in which the placement tips are shown.
export const categories = {
  style: '视觉风格', layout: '布局与卡片', nav: '导航与菜单', input: '表单与控件',
  feedback: '状态与反馈', type: '文字动效', motion: '交互动效', background: '背景特效',
  data: '数据展示', page: '页面与区块',
};

export const platforms = { web: '网站设计', os: '操作系统' };

export const scenes = {
  hero: ['web', '首页首屏', '用一个视觉焦点说明产品，标题和主按钮要始终清晰。', '官网 落地页 品牌页 hero landing page'],
  pricing: ['web', '定价与订阅', '先让用户选计费周期，再对齐每档价格、限制和购买入口。', '价格 套餐 收费 购买 支付 pricing VPS'],
  navigation: ['web', '导航与搜索', '固定常用入口，明确标出当前位置，为深层页面留出返回路径。', '菜单 导航栏 查找 search navigation'],
  content: ['web', '内容与作品集', '让图片和标题主导浏览，悬停效果只补充次要信息。', '相册 图片画廊 展示 博客 gallery portfolio'],
  forms: ['web', '登录与表单', '给输入项保留标签，在出错的字段附近说明修正方法。', '注册 登录 验证 输入 设置页 选择 认证 login form'],
  dashboard: ['web', '后台与仪表盘', '先展示关键指标，再提供筛选和明细，减少会干扰读数的动画。', '控制台 管理后台 图表 看板 dashboard admin SaaS'],
  feedback: ['web', '操作反馈', '让用户分清处理中、已完成和失败，重要错误应保留到用户处理。', '提示 通知 进度 加载 结果 feedback'],
  desktop: ['os', '桌面与锁屏', '让背景衬托时钟和图标，设备空闲或开启减少动态效果时切换为静态。', '桌面 壁纸 屏保 锁屏 开机 wallpaper desktop'],
  launcher: ['os', '任务栏与启动器', '为高频应用保留固定位置，让键盘和鼠标都能快速启动或切换。', '程序坞 启动台 快捷入口 全局搜索 快捷键 dock launcher'],
  settings: ['os', '系统设置', '把互斥选项并排呈现，独立开关即时生效，并明确标出当前值。', '偏好设置 控制中心 快捷设置 开关 选项 settings'],
  windows: ['os', '窗口与浮层', '浮层靠近触发位置，关闭后将焦点交还给原来的窗口。', '对话框 弹窗 窗口 面板 菜单 window popup'],
  files: ['os', '文件管理', '保留目录层级和选择状态，让用户能在预览与批量操作之间切换。', '资源管理器 访达 文件夹 目录 文件列表 Finder explorer'],
  notices: ['os', '通知中心', '把同类消息合并，保留来源和处理入口，避免打断当前任务。', '系统通知 提醒 通知栏 消息 notifications'],
};

export const sceneLabel = key => platforms[scenes[key][0]] + ' · ' + scenes[key][1];
// Lead with different patterns before showing variants of the same component.
export const scenePicks = {
  hero: ['block:hero-1', 'guide:gradient', 'guide:wave', 'guide:bento', 'guide:reveal'],
  pricing: ['guide:segment', 'guide:pricing', 'block:pricing-1', 'guide:radio', 'guide:accordion'],
  navigation: ['guide:sidebar', 'guide:command', 'guide:crumb', 'block:navigation-1', 'bits:pill-nav'],
  content: ['guide:cards', 'guide:masonry', 'guide:carousel', 'guide:reveal'],
  forms: ['app:authentication-1', 'suite:effects-forms', 'guide:checkbox', 'guide:radio', 'bits:code-slots'],
  dashboard: ['app:dashboard-1', 'guide:table', 'guide:sidebar', 'guide:drawer', 'guide:tooltip'],
  feedback: ['guide:toast', 'guide:skeleton', 'guide:progress', 'guide:modal'],
  desktop: ['guide:glass', 'guide:wave', 'guide:dock', 'guide:bento', 'bits:aurora'],
  launcher: ['guide:dock', 'guide:command', 'guide:badge', 'guide:tooltip', 'app:command-menu-1'],
  settings: ['guide:switch', 'guide:segment', 'guide:slider', 'guide:tabs', 'app:settings-form-1'],
  windows: ['guide:modal', 'guide:acrylic', 'guide:drawer', 'guide:glass'],
  files: ['guide:tree', 'guide:crumb', 'app:file-manager-1', 'guide:table', 'guide:checkbox'],
  notices: ['app:notifications-1', 'guide:toast', 'guide:badge', 'guide:progress'],
};
export const sources = { guide: '术语词典', bits: 'React Bits', pro: 'React Bits Pro', suite: 'React Suite', mine: '我的记录' };
export const splitWords = value => [...new Set(value.split(/[\s,，、;；#]+/).filter(Boolean))];
export const defaultScenes = {
  style: 'hero desktop', layout: 'content dashboard', nav: 'navigation launcher', input: 'forms settings',
  feedback: 'feedback notices', type: 'hero content', motion: 'content hero', background: 'hero desktop',
  data: 'dashboard', page: 'hero',
};

export const categoryAdvice = {
  style: '在同一组界面里统一颜色、圆角和层次。缩小窗口后也要能看清正文。',
  layout: '让相同层级的信息对齐。用留白分组，窄屏时按阅读顺序重新排布。',
  nav: '用位置和文字标明选中项，保留键盘访问和返回路径。',
  input: '给控件配上可见标签，让用户在操作前能判断选项是单选还是多选。',
  feedback: '及时反馈操作结果，同时用文字或图标传达状态，避免只靠颜色区分。',
  type: '适合短标题或关键数字。长正文保持静止，减少动态效果时直接显示最终文字。',
  motion: '让动效跟随一次明确的操作。触屏上提供点击方式，减少动态效果时保留结果。',
  background: '适合低信息密度的区域。检查前景文字对比度，低性能设备优先显示静态画面。',
  data: '保持单位和时间范围一致，列表支持快速扫描，大量数据按需加载。',
  page: '先明确主任务，再安排首要按钮与次要信息。窄屏按完成任务的顺序排列。',
};
