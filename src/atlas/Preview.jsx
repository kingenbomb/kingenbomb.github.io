import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, Bell, Check, ChevronDown, ChevronRight, Command, Compass, CreditCard,
  File, Folder, Image, Layers, Mail, Music, MousePointer2, Search, Settings, Sparkles, Sun,
  Wifi, X, Zap, Box, Heart, Globe, MessageCircle, Maximize2, LayoutGrid, ClipboardCheck, Play, Download,
} from 'lucide-react';
import { categories } from './taxonomy.js';
import { guideById } from './glossary.js';
import { suitePreview } from './SuitePreview.jsx';
import { BlockPreview, hasBlockPreview } from './BlockPreview.jsx';
import GridPreview from './GridPreview.jsx';
import './preview.css';

function Wave({ active }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let frame;
    function draw(time) {
      ctx.clearRect(0, 0, 960, 520);
      const t = time / 1300;
      for (let row = 0; row < 39; row++) {
        const d = row / 38;
        for (let col = 0; col <= 116; col++) {
          const x = col / 116;
          const wave = Math.sin(6.2 * x + d * 3.8 + t);
          const y = 228 + 213 * (d - .42) + wave * (63 + 24 * d) + 51 * Math.cos(8.8 * x - 2.4 * d - .55 * t);
          const light = Math.pow(Math.cos(5 * x + d * 2 - t * .5), 6);
          ctx.fillStyle = 'hsla(' + (184 + 87 * x + d * 12) + ',100%,' + (59 + 25 * light) + '%,' + (.38 + .62 * d) + ')';
          ctx.beginPath();
          ctx.arc(x * 960 + 5 * Math.sin(row * .27), y, 1.1 + 1.55 * d + light * .9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (active) frame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return <canvas ref={ref} width="960" height="520" />;
}

function Artwork({ kind, active, interactive }) {
  const [selected, select] = useState(0);
  const [checked, setChecked] = useState([true, false]);
  const Pick = interactive ? 'button' : 'span';
  const press = i => interactive ? { type: 'button', onClick: () => select(i), 'aria-pressed': selected === i } : {};
  switch (kind) {
    case 'glass': return <div className="ax-bank">
      <div><span className="ax-coins" /><Wifi /></div>
      <b>••••　••••　••••　2849</b>
      <div><span>Alex Chen</span><span>08 / 29</span></div>
    </div>;
    case 'wave': return <Wave active={active} />;
    case 'segment': case 'tabs': return <div className="ax-track">
      {(kind === 'segment' ? ['按月', '按季', '按年'] : ['概览', '明细', '设置']).map((v, i) =>
        <Pick key={v} {...press(i)} className={selected === i ? 'chosen' : ''}>{v}</Pick>)}
      {!interactive && <MousePointer2 className="ax-pointer" />}
    </div>;
    case 'dock': return <>
      <svg className="ax-hills" viewBox="0 0 400 220" preserveAspectRatio="none">
        <path fill="#ffd3ae" d="M0 108L40 119 65 102 86 109 117 90 147 98 196 76 245 89 267 84 310 112 389 79 400 74V220H0Z"/>
        <path fill="#f2928c" d="M0 149L63 116 142 125 241 97 296 113 350 99 400 93V220H0Z"/>
        <path fill="#b47398" d="M0 127L71 146 118 133 196 150 322 110 356 119 400 111V220H0Z"/>
        <path fill="#785f91" d="M0 149L26 151 65 169 160 145 199 152 244 135 400 167V220H0Z"/>
        <path fill="#453c70" d="M0 190L67 175 127 182 190 169 246 167 310 146 370 139 400 122V220H0Z"/>
        <path fill="#252448" d="M0 166L80 190 136 184 240 210 334 185 400 168V220H0Z"/>
      </svg>
      <div className="ax-dockbar">{[Compass, MessageCircle, Image, Music, Mail, Settings].map((Icon, i) =>
        <i key={i}><Icon /></i>)}</div></>;
    case 'bento': return <div className="ax-bento">
      <div><span>Overview</span><b>12,840</b><svg viewBox="0 0 120 40"><path d="M0 35 Q10 32 16 27 T36 26 T57 20 T75 17 T95 11 T120 2V40H0Z" fill="#ebe7ff"/><path d="M0 35 Q10 32 16 27 T36 26 T57 20 T75 17 T95 11 T120 2" stroke="#7455ed" strokeWidth="2.5" fill="none"/></svg></div>
      <div><Zap fill="currentColor"/></div><div><i/></div><div><b>3.2k</b><ArrowUpRight/></div><div><div className="ax-bars">{[50,78,40,60,95,73,100].map(h=><i key={h} style={{height:h+'%'}}/>)}</div></div>
    </div>;
    case 'gradient': return <b className="ax-spectrum">Spectrum</b>;
    case 'flat': return <div className="ax-flat-panel">
      <div><span>1 个月</span><span>3 个月</span><span>按年</span></div>
      <div><b>DE</b><b>FR</b><b>US</b><b>HK</b></div>
      <div><span>Linux VPS</span><span>Windows VPS</span></div>
    </div>;
    case 'cards': return <div className="ax-mini-cards">
      {['day', 'night'].map(k => <div key={k}><img alt="" src={'/assets/demo/' + k + '-landscape.webp'}/><i/><i/></div>)}
    </div>;
    case 'pricing': return <div className="ax-prices">
      {['Entry','Bronze','Silver'].map((v,i) => <div key={v}><small>{v}</small><strong>${[9,16,28][i]}</strong>
        <span>{[2,4,8][i]} 核 / {[4,8,16][i]} GB</span><b>订购</b></div>)}</div>;
    case 'command': return <div className="ax-command">
      <div><Search/>搜索命令…<Command/></div><div><File/>新建文件<span>⌘ N</span></div><div><Folder/>打开文件夹<span>⌘ O</span></div><div><Settings/>偏好设置<span>⌘ ,</span></div>
    </div>;
    case 'switch': return <Pick {...press(1-selected)} aria-label="切换开关" className={'ax-switch ' + (selected ? 'off' : '')}><i/></Pick>;
    case 'toast': return <div className="ax-toast"><ClipboardCheck/>已复制到剪贴板<X/></div>;
    case 'acrylic': return <div className="ax-toast"><Sun/>显示与亮度<ChevronRight/></div>;
    case 'pill': return <span className="ax-pill">开始使用<ArrowUpRight/></span>;
    case 'dash': return <div className="ax-drop"><Image/>拖放图片到这里</div>;
    case 'tooltip': return <div className="ax-tip"><span>添加到收藏</span><Heart/></div>;
    case 'slider': case 'progress': return <div className="ax-progress"><i/></div>;
    case 'crumb': return <div className="ax-crumb"><Folder/>文档<ChevronRight/>项目<ChevronRight/><b>设计稿</b></div>;
    case 'accordion': return <div className="ax-command"><div>怎样切换套餐？<ChevronDown/></div><div>随时在订阅设置中更换方案。</div><div>支持哪些付款方式？<ChevronRight/></div></div>;
    case 'skeleton': return <div className="ax-skeleton"><i/><div><i/><i/></div></div>;
    case 'checkbox': return <div className="ax-checks">{['图片','文档'].map((v,i) =>
      <Pick key={v} {...(interactive && { type:'button', 'aria-pressed':checked[i], onClick:() => setChecked(checked.map((x,j) => i === j ? !x : x)) })}
        className={checked[i] ? 'chosen' : ''}><i>{checked[i] && <Check/>}</i>{v}</Pick>)}</div>;
    case 'radio': return <div className="ax-checks">{['标准','高性能'].map((v,i) =>
      <Pick key={v} {...press(i)} className={selected === i ? 'chosen' : ''}><i>{selected === i && <Check/>}</i>{v}</Pick>)}</div>;
    case 'tree': return <div className="ax-command"><div><ChevronDown/><Folder/>设计资源</div><div><Folder/>图标</div><div><File/>配色方案</div></div>;
    case 'drawer': return <div className="ax-drawer-sample">
      <div><b>筛选项目</b><X/></div><span>负责人</span><div>全部成员<ChevronDown/></div><strong>应用筛选</strong>
    </div>;
    case 'modal': return <div className="ax-command"><div><Settings/>显示设置<X/></div><div>外观<span>浅色</span></div><div>字号<span>标准</span></div></div>;
    case 'badge': return <div className="ax-badge"><Bell/><b>3</b></div>;
    default: return null;
  }
}

const illustrated = new Set('glass wave segment tabs dock bento gradient pricing flat cards command switch toast acrylic pill dash tooltip slider progress crumb accordion skeleton radio checkbox tree drawer modal badge'.split(' '));
const categoryIcons = { style: Sparkles, layout: LayoutGrid, nav: Compass, input: CreditCard, feedback: Bell, type: Layers, motion: Zap, background: Image, data: Box, page: Globe };

function Poster({ entry, active, interactive }) {
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const art = entry.art || (entry.source === 'suite' && guideById.get(entry.term)?.art);
  const source = entry.image || entry.poster;
  if (!entry.image && illustrated.has(art)) return <div className={'ax-art ax-art-' + art}>
    <Artwork kind={art} active={active} interactive={interactive} />
  </div>;
  if (source && !failed) return <>
    <img src={source} alt={entry.image ? entry.title : ''} loading={interactive ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
    {active && entry.webm && <video src={entry.webm} muted loop playsInline autoPlay onPlaying={() => setPlaying(true)}
      onError={() => setPlaying(false)} style={{ opacity: playing ? 1 : 0 }} />}
  </>;
  if (entry.source === 'suite') {
    const preview = suitePreview(entry.id.slice(6));
    if (preview) return preview;
  }
  if (entry.id === 'bits:shape-grid') return <GridPreview />;
  if (entry.id.startsWith('block:') && hasBlockPreview(entry.id.slice(6))) {
    return <BlockPreview slug={entry.id.slice(6)} />;
  }
  const Icon = categoryIcons[entry.category];
  return <div className={'ax-art ax-fallback ax-fallback-' + entry.category}>
    <Icon/><b>{entry.name || entry.title}</b><span>{entry.source === 'mine' && entry.url ? new URL(entry.url).hostname : categories[entry.category]}</span>
  </div>;
}

export function Preview({ entry, interactive = false, enlarge }) {
  const [hover, setHover] = useState(false);
  const active = (interactive || hover) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <div className={'ax-preview' + (interactive ? ' ax-interactive' : '')}
    onPointerEnter={e => e.pointerType !== 'touch' && setHover(true)} onPointerLeave={() => setHover(false)}>
    <Poster key={entry.id} entry={entry} active={active} interactive={interactive} />
    {entry.webm && !interactive && <span className="ax-play"><Play/></span>}
    {interactive && entry.image && <>
      <button className="ax-zoom" onClick={enlarge} aria-label="放大截图"><Maximize2/></button>
      <a className="ax-full" href={entry.image} download={entry.title + '.' + entry.image.slice(11,entry.image.indexOf(';'))} title="保存原图"><Download/>保存原图</a>
    </>}
  </div>;
}
