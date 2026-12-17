import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight, ArrowDownUp, BookOpen, Bookmark, Boxes, ChevronDown, Compass, Database, FolderOpen,
  Globe, Grid2X2, LayoutDashboard, LayoutGrid, List, Menu, Monitor, MousePointer2, PanelTop, PenLine,
  Plus, Search, SlidersHorizontal, Sparkles, SwatchBook, Type, X, Bell,
  ChartNoAxesColumn, Blend, PanelLeft, SearchX, MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSaved, mergeSaved } from '../pro/saved.jsx';
import { categories, scenes, sources, platforms } from './taxonomy.js';
import { catalog, catalogById } from './catalog.js';
import { makeIndex, filterIndex } from './search.js';
import { mergeBackup, parseBackup, putNote, readLibrary, removeNote, setFavorite } from './storage.js';
import { Modal, DataManager, Detail, Editor, SaveButton } from './Dialogs.jsx';
import { Preview } from './Preview.jsx';
import './atlas.css';

const navigation = {
  all: ['探索灵感', Compass], saved: ['我的收藏', Bookmark],
  mine: ['我的记录', PenLine], guide: ['术语词典', BookOpen],
};
const icons = {
  style: SwatchBook, layout: LayoutDashboard, nav: PanelLeft, input: SlidersHorizontal, feedback: Bell,
  type: Type, motion: MousePointer2, background: Blend, data: ChartNoAxesColumn, page: PanelTop,
};
const searchBase = makeIndex(catalog);
const emptyLibrary = { notes: [], favorites: [] };
const batchSize = 36;

function savedEntry(e) {
  return { slug: e.id.slice(4), name: e.name, description: e.description, img: e.poster, to: e.to };
}

function Sidebar({ filters, go, counts, savedCount, noteCount, manage }) {
  const current = filters.scope || 'all';
  const nav = (key, label, Icon, total, onClick, active) =>
    <button key={key} className="ax-nav" onClick={onClick} aria-current={active ? 'page' : undefined}>
      <Icon/>{label}{total != null && <span>{total}</span>}
    </button>;
  return <>
    <nav aria-label="灵感库">
      {Object.entries(navigation).map(([key, [label, Icon]]) => nav(key, label, Icon,
        key === 'saved' ? savedCount : key === 'mine' ? noteCount : null,
        () => go({ scope: key === 'all' ? '' : key }), current === key && !filters.category))}
    </nav>
    <div className="ax-side-title">分类浏览</div>
    <nav aria-label="分类浏览">
      {Object.entries(categories).map(([key, name]) => nav(key, name, icons[key], counts[key] || 0,
        () => go({ category: key }), filters.category === key))}
    </nav>
    <div className="ax-side-title">原组件库</div>
    <nav aria-label="组件库">
      {[['React Bits','/c/text-animations'],['React Bits Pro','/pro/docs/components'],['React Suite','/rsuite']].map(([name,path]) =>
        <Link className="ax-lib" to={path} key={name}><Boxes/>{name}<ArrowUpRight/></Link>)}
    </nav>
    <div className="ax-mobile"><button className="ax-nav" onClick={manage}><Database/>数据管理</button></div>
  </>;
}

function FilterMenu({ filters, apply, all, close }) {
  const [query, setQuery] = useState('');
  const tags = useMemo(() => {
    const values = new Map();
    for (const e of all) {
      if (filters.scope === 'mine' && e.source !== 'mine' || filters.scope === 'guide' && e.source !== 'guide') continue;
      for (const tag of e.tags) values.set(tag, (values.get(tag) || 0) + 1);
    }
    return [...values].sort((a,b) => b[1]-a[1]).map(([tag]) => tag);
  }, [all, filters.scope]);
  const [draft, setDraft] = useState({ category: filters.category, tag: filters.tag, source: filters.source });
  const update = (k, v) => setDraft({ ...draft, [k]: draft[k] === v ? '' : v });
  const options = (k, list) => <div className="ax-tags">{Object.entries(list).map(([code, label]) =>
    <button key={code} aria-pressed={draft[k] === code} onClick={() => update(k,code)}>{label}</button>)}</div>;
  return <Modal title="筛选灵感" onClose={close} className="ax-manager ax-filters">
    <h2>筛选灵感</h2>
    <h3>分类</h3>{options('category', categories)}
    {!['mine','guide'].includes(filters.scope) && <><h3>来源</h3>{options('source', sources)}</>}
    <h3>标签</h3>
    <input className="ax-tag-search" placeholder="查找标签" value={query} onChange={e => setQuery(e.target.value)}/>
    <div className="ax-tags ax-tag-cloud">
      {tags.filter(tag => tag.toLowerCase().includes(query.trim().toLowerCase())).map(tag =>
        <button key={tag} onClick={() => update('tag', tag)} aria-pressed={draft.tag === tag}>{tag}</button>)}
    </div>
    <footer><button className="ax-secondary" onClick={() => setDraft({ category:'', source:'', tag:'' })}>重置</button>
    <button className="ax-primary" onClick={() => apply(draft)}>应用筛选</button></footer>
  </Modal>;
}

function GalleryCard({ entry, show, saved, toggle, tag, isList }) {
  const chips = [...new Set([categories[entry.category], ...entry.tags])].slice(0, 3);
  return <article className="ax-card" data-category={entry.category}>
    <button className="ax-cover" onClick={() => show(entry.id)} aria-label={'查看' + entry.title}>
      <Preview entry={entry} />
    </button>
    <div className="ax-meta">
      <div className="ax-card-title">
        <button onClick={() => show(entry.id)} title={entry.title}>{entry.title}</button>
        <SaveButton {...{entry, saved, toggle}} />
      </div>
      <p lang={entry.name ? 'en' : 'zh'}>{entry.name || '个人记录'}</p>
      {isList && <p className="ax-summary">{entry.description || entry.spots.map(k => scenes[k][1]).join('、')}</p>}
      <div className="ax-tags">{chips.map((v, i) =>
        <button key={v} className={i === 0 ? 'ax-cat' : ''} onClick={() => tag(i ? { tag: v } : { category: entry.category })}>{v}</button>)}</div>
    </div>
  </article>;
}

export default function Atlas() {
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);
  const { scope, platform, spot, category, q, item, view, source, tag, sort } = filters;
  const navigate = useNavigate();
  const location = useLocation();
  const action = useNavigationType();
  const [library, setLibrary] = useState(emptyLibrary);
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState(null);
  const [editData, setEditData] = useState({});
  const [limit, setLimit] = useState(batchSize);
  const search = useRef(null);
  // The router may defer URL updates. Never replace a newer keystroke with an older query.
  useEffect(() => {
    if (action === 'POP') search.current.value = q || '';
  }, [location.key, action, q]);
  const pro = useSaved();
  const { notes, favorites } = library;
  const all = useMemo(() => [...notes, ...catalog], [notes]);
  const saved = useMemo(() => new Set([...favorites, ...pro.items.map(e => 'pro:' + e.slug).filter(id => catalogById.has(id))]), [favorites, pro.items]);
  const records = useMemo(() => [...makeIndex(notes), ...searchBase], [notes]);
  const selected = item ? catalogById.get(item) || notes.find(e => e.id === item) : null;
  const heading = categories[category] || navigation[scope]?.[0] || '探索灵感';
  const isList = view === 'list';
  const results = useMemo(() => filterIndex(records, filters, saved), [records, params, saved]);
  const counts = useMemo(() => {
    const totals = {};
    for (const e of all) totals[e.category] = (totals[e.category] || 0) + 1;
    return totals;
  }, [all]);
  const refresh = useCallback(async () => setLibrary(await readLibrary()), []);
  useEffect(() => {
    const sync = () => refresh().catch(() => toast.error('无法访问本地存储，个人记录和收藏暂不可用。')).finally(() => setReady(true));
    sync();
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, [refresh]);
  useEffect(() => {
    if (location.state?.scroll != null) {
      setLimit(location.state.limit || batchSize);
      requestAnimationFrame(() => window.scrollTo(0, location.state.scroll));
    }
  }, []);
  useEffect(() => {
    const keys = e => {
      if (item || modal || e.isComposing) return;
      const focused = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || !focused && e.key === '/') {
        e.preventDefault();
        search.current.focus();
        search.current.select();
      }
    };
    const paste = e => {
      if (!item && !modal && e.clipboardData?.files[0]?.type.startsWith('image/')) {
        e.preventDefault();
        edit(null, null, e.clipboardData.files[0]);
      }
    };
    window.addEventListener('keydown', keys);
    window.addEventListener('paste', paste);
    return () => {
      window.removeEventListener('keydown', keys);
      window.removeEventListener('paste', paste);
    };
  }, [item, modal]);

  function update(values, { reset = false, replace = true, keepScroll = false } = {}) {
    const next = { ...(reset ? { view } : filters), ...values };
    if (reset || values.q === '') search.current.value = next.q || '';
    const clean = Object.fromEntries(Object.entries(next).filter(([,v]) => v));
    setParams(clean, { replace, state: keepScroll ? { scroll: window.scrollY, limit } : null });
    if (!keepScroll) { setLimit(batchSize); window.scrollTo(0,0); }
    setModal(null);
  }
  const go = values => update(values, { reset: true, replace: false });
  const show = id => update({ item: id }, { keepScroll: true, replace: Boolean(item) });
  const close = () => setModal(null);
  const closeItem = () => location.state?.scroll != null ? navigate(-1) : update({ item: '' }, { keepScroll:true });
  const edit = (entry, seed, file) => { setEditData({ entry, seed, file }); setModal('edit'); };
  async function toggle(entry) {
    try {
      if (entry.id.startsWith('pro:')) pro.toggle(savedEntry(entry));
      else { await setFavorite(entry.id, !saved.has(entry.id)); await refresh(); }
      toast.success(saved.has(entry.id) ? '已取消收藏' : '已加入我的收藏', { duration: 1400 });
    } catch { toast.error('无法保存收藏，请检查存储空间和权限。'); }
  }
  async function save(entry) {
    await putNote(entry);
    await refresh();
    update({ scope: 'mine' }, { reset: true });
    toast.success('已保存到我的记录');
  }
  async function onDelete(id) {
    try {
      await removeNote(id);
      await refresh();
      update({ item: '' });
      toast.success('已删除记录');
    } catch { toast.error('删除失败，记录仍保留。'); }
  }
  async function restore(json) {
    const backup = parseBackup(json, catalogById);
    const added = await mergeBackup(backup);
    mergeSaved(backup.favorites.filter(id => id.startsWith('pro:')).map(id => savedEntry(catalogById.get(id))));
    await refresh();
    return added;
  }
  const sidebar = <Sidebar filters={filters} go={go} counts={counts} savedCount={saved.size} noteCount={notes.length} manage={() => setModal('data')}/>;
  const activeFilters = Object.entries({ category: categories[category], source: sources[source], tag }).filter(([,v]) => v);
  const isFiltered = Boolean(q || activeFilters.length || platform);
  return <div className="ax-root">
    <header className="ax-head">
      <button className="ax-icon ax-mobile" aria-label="打开导航" onClick={() => setModal('menu')}><Menu/></button>
      <button className="ax-brand" onClick={() => go({})}><img src="/atlas.svg" alt=""/>灵感图鉴</button>
      <div className="ax-bar">
        <div className="ax-search">
          <Search/><input type="search" placeholder="搜索效果、英文名、标签或使用场景…" aria-label="搜索灵感"
            ref={search} defaultValue={q || ''} onChange={e => update({ q: e.target.value })}
            onKeyDown={e => { if (e.key === 'Escape') { update({ q: '' }); e.target.blur(); } }}/>
          {q ? <button className="ax-icon" aria-label="清空搜索" onClick={() => update({ q: '' })}><X/></button> :
            <kbd>{navigator.platform.includes('Mac') ? '⌘ K' : 'Ctrl K'}</kbd>}
        </div>
        <div className="ax-head-actions">
          <button className="ax-quiet" onClick={() => setModal('data')}><Database/>数据管理</button>
          <button className="ax-primary" title="也可以直接粘贴一张截图" onClick={() => edit()}><Plus/>记录灵感</button>
        </div>
      </div>
    </header>
    <aside className="ax-side">{sidebar}</aside>
    <main className="ax-main">
      <div className="ax-title-row">
        <div><h1>{q ? '搜索结果' : heading}</h1><span aria-live="polite">{results.length.toLocaleString('en-US')}</span></div>
        <div className="ax-views">
          <label className="ax-select ax-sort"><ArrowDownUp/><select aria-label="排序" value={sort || ''} onChange={e=>update({sort:e.target.value})}>
            <option value="">{scope === 'mine' ? '最近更新' : '推荐排序'}</option>
            {scope !== 'mine' && <option value="recent">我的记录优先</option>}
            <option value="asc">名称 A–Z</option><option value="desc">名称 Z–A</option>
          </select><ChevronDown/></label>
          <div className="ax-toggle">
            <button className="ax-icon" aria-pressed={!isList} aria-label="网格视图" onClick={() => update({ view: '' })}><Grid2X2/></button>
            <button className="ax-icon" aria-pressed={isList} aria-label="列表视图" onClick={() => update({ view:'list' })}><List/></button>
          </div>
        </div>
      </div>
      <div className="ax-tools">
        <div className="ax-platforms">{[['','全部场景',LayoutGrid], ['web','网站设计',Globe], ['os','操作系统',Monitor]].map(([key, label, Icon]) =>
          <button key={key} aria-pressed={key === (platform || '')} onClick={() => update({ platform:key, spot:'' })}><Icon/>{label}</button>)}</div>
        <div className="ax-tools-end">
          <label className="ax-select"><MapPin/><select aria-label="使用位置" value={spot || ''} onChange={e => update({ spot:e.target.value, platform:scenes[e.target.value]?.[0] || platform })}>
            <option value="">使用位置</option>{Object.entries(platforms).filter(([k])=>!platform || k===platform).map(([code,name])=>
              <optgroup key={code} label={name}>{Object.entries(scenes).filter(([,s]) => s[0]===code).map(([key,s])=><option key={key} value={key}>{s[1]}</option>)}</optgroup>)}
          </select><ChevronDown/></label>
          <button className="ax-secondary ax-filter" onClick={() => setModal('filters')}><SlidersHorizontal/>筛选</button>
        </div>
      </div>
      {activeFilters.length > 0 && <div className="ax-active ax-tags">
        {activeFilters.map(([k,v]) => <button key={k} onClick={() => update({[k]:''})}>{v}<X/></button>)}
        <button className="ax-quiet" onClick={() => go({ scope })}>清空筛选</button>
      </div>}
      {platform && <section className="ax-recommend">
        <div><Sparkles/><b>{scenes[spot]?.[1] || platforms[platform]}推荐</b>
          <p>{scenes[spot]?.[2] || (platform === 'os' ? '从桌面、窗口和系统设置等位置开始，优先考虑高频操作。' : '先选页面位置，再对照合适的控件、布局和动效。')}</p></div>
        <div className="ax-tags">{Object.entries(scenes).filter(([,s]) => s[0]===platform).map(([k,s]) =>
          <button key={k} aria-pressed={spot===k} onClick={() => update({spot:spot===k?'':k})}>{s[1]}</button>)}</div>
      </section>}
      {scope === 'guide' && <p className="ax-intro">先认出界面特征，再学中英文名称。打开条目可以对照适用场景、设计指南和实际演示。</p>}
      {results.length ? <>
        <div className={'ax-grid' + (isList ? ' ax-list' : '')}>
          {results.slice(0,limit).map(entry => <GalleryCard key={entry.id} {...{entry,show,saved,toggle,isList}} tag={update}/>)}
        </div>
        {results.length > limit && <button className="ax-secondary ax-more" onClick={() => setLimit(n => n + batchSize)}>加载更多<ChevronDown/></button>}
      </> : <div className="ax-empty">
        {isFiltered ? <SearchX/> : <FolderOpen/>}
        <h2>{isFiltered ? '没有找到匹配的灵感' : scope === 'mine' ? '记下第一个喜欢的效果' : '还没有收藏'}</h2>
        <p>{isFiltered ? '换个关键词，或清除当前筛选条件。' : scope === 'mine' ? '直接粘贴截图，也可以只写下名称和想法。' : '点击卡片上的书签，就能在这里快速找到它。'}</p>
        <button className="ax-primary" onClick={() => isFiltered ? go({scope}) : scope === 'mine' ? edit() : go({})}>
          {isFiltered ? '清除条件' : scope==='mine' ? '记录灵感' : '探索灵感'}</button>
      </div>}
    </main>
    {modal === 'menu' && <Modal title="导航" onClose={close} className="ax-drawer">{sidebar}</Modal>}
    {modal === 'filters' && <FilterMenu {...{ filters, apply:update, all, close }}/>}
    {modal === 'edit' && <Editor data={editData} close={close} save={save}/>}
    {modal === 'data' && <DataManager {...{notes,saved,restore,close}}/>}
    {!modal && selected && <Detail key={item} entry={selected} {...{all,show,edit,saved,toggle,onDelete,spot,platform}} browse={go} close={closeItem}/>}
    {ready && item && !selected && <Modal title="找不到记录" onClose={closeItem} className="ax-manager"><h2>当前浏览器里没有这条记录</h2><p>个人记录仅保存在添加它的浏览器中，可从备份导入。</p></Modal>}
  </div>;
}
