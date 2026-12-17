import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, Download, ExternalLink, ImagePlus, PencilLine, Plus, Trash2, Upload, X, Bookmark, Monitor, Globe, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { guideById } from './glossary.js';
import { categories, categoryAdvice, platforms, scenes, sources, splitWords } from './taxonomy.js';
import { buildPrompt, related, suggestTerms } from './search.js';
import { exportLibrary, loadPicture, safeLink } from './storage.js';
import { Preview } from './Preview.jsx';

export function Modal({ children, onClose, title, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { node.close(); document.body.style.overflow = before; };
  }, []);
  return <dialog ref={ref} aria-label={title} className={'ax-modal ' + className}
    onCancel={e => { e.stopPropagation(); e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === ref.current) onClose(); }}>
    <div className="ax-dialog-content">
      <button className="ax-icon ax-close" aria-label="关闭" onClick={onClose}><X /></button>
      {children}
    </div>
  </dialog>;
}

export function SaveButton({ entry, saved, toggle }) {
  const on = saved.has(entry.id);
  const label = (on ? '取消收藏' : '收藏') + entry.title;
  return <button className="ax-icon ax-save" aria-label={label} title={label} aria-pressed={on} onClick={() => toggle(entry)}>
    <Bookmark fill={on ? 'currentColor' : 'none'}/>
  </button>;
}

export function Detail({ entry, all, browse, show, edit, close, onDelete, saved, toggle, spot, platform }) {
  const [confirm, setConfirm] = useState(false);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(false);
  const term = guideById.get(entry.term);
  const mine = entry.source === 'mine';
  const guide = entry.source === 'guide';
  const current = entry.spots.includes(spot) ? spot : entry.spots.find(key => scenes[key][0] === platform);
  const picks = related(entry, all, current);
  const copy = async () => {
    const value = buildPrompt(entry, spot);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch { setText(value); }
  };
  return <Modal title={entry.title} onClose={close} className="ax-detail">
    <div className="ax-detail-head">
      <span>{categories[entry.category]}</span><ChevronRight/>{sources[entry.source]}
    </div>
    <div className="ax-columns">
      <section className="ax-showcase">
        <Preview entry={entry} interactive enlarge={() => setZoom(true)} />
        {entry.id.startsWith('block:') && !entry.poster && <p className="ax-note">根据区块描述绘制的示意图。打开演示可查看示例实现。</p>}
        {zoom && <Modal title="查看原图" className="ax-lightbox" onClose={() => setZoom(false)}>
          <img alt={entry.title} src={entry.image} />
        </Modal>}
        <div className="ax-actions">
          <button className="ax-primary" onClick={copy}>{copied ? <Check/> : <Copy/>}{copied ? '已复制需求' : '复制给 AI'}</button>
          {mine ? <button className="ax-secondary" onClick={() => edit(entry)}><PencilLine/>编辑记录</button> :
            <Link className="ax-secondary" to={entry.to} state={{ fromAtlas: true }}>打开演示<ArrowUpRight/></Link>}
          <SaveButton {...{ entry, saved, toggle }}/>
        </div>
        {text && <label className="ax-field">请手动复制这段需求<textarea readOnly value={text} onFocus={e => e.target.select()} /></label>}
        {copied && entry.image && <p className="ax-note">已复制文字。发送给 AI 时，请一并附上原图。</p>}
        {entry.url && <a className="ax-ext" href={entry.url} target="_blank" rel="noreferrer"><ExternalLink/>{entry.url}</a>}
        {mine && <div className="ax-actions">
          {confirm ? <><strong>确认删除这条记录？</strong><button className="ax-danger" onClick={() => onDelete(entry.id)}>确认删除</button><button onClick={() => setConfirm(false)}>取消</button></> :
            <button className="ax-quiet" onClick={() => setConfirm(true)}><Trash2/>删除记录</button>}
        </div>}
      </section>
      <section className="ax-info">
        <h2>{entry.title}</h2>
        {entry.name && <p className="ax-en" lang="en">{entry.name}</p>}
        <p className="ax-kind">{guide ? (entry.reference ? '设计指南用语' : '常用设计术语') : (mine ? '个人记录' : '组件库示例名')}</p>
        <div className="ax-tags">{entry.tags.map(tag => <button key={tag} onClick={() => browse({ tag })}>{tag}</button>)}</div>
        {entry.description && <p className="ax-description">{entry.description}</p>}
        {term && <button className="ax-term-link" onClick={() => show(term.id)}><BookOpen/>了解{term.title} · {term.name}<ChevronRight/></button>}
        <h3>适用场景</h3>
        <p>{entry.tip || term?.tip || categoryAdvice[entry.category]}</p>
        {entry.spots.length > 0 && <div className="ax-placements">{entry.spots.map(k =>
          <button key={k} aria-pressed={current === k} onClick={() => browse({ spot: k, platform: scenes[k][0] })}>
            {scenes[k][0] === 'os' ? <Monitor/> : <Globe/>}{scenes[k][1]}
          </button>)}</div>}
        {entry.reference && <a className="ax-ext" href={entry.reference[1]} target="_blank" rel="noreferrer"><BookOpen/>{entry.reference[0]}<ExternalLink/></a>}
        {!mine && <button className="ax-quiet" onClick={() => edit(null, entry)}><Plus/>以此为参考记录灵感</button>}
      </section>
    </div>
    <div className="ax-related">
      <h3>相关推荐</h3>
      <div>{picks.map(({ entry: e, reason }) =>
        <button key={e.id} onClick={() => show(e.id)}><Preview entry={e}/><span><b>{e.title}</b><small>{reason}</small></span></button>)}</div>
    </div>
  </Modal>;
}

export function Editor({ data, close, save }) {
  const { entry, seed, file } = data;
  const initial = entry || seed;
  const [title, setTitle] = useState(initial?.title || '');
  const [name, setName] = useState(initial?.name || '');
  const [url, setUrl] = useState(entry?.url || (seed?.to ? 'https://kingenbomb.github.io/#' + seed.to : ''));
  const [description, setDescription] = useState(initial?.description || '');
  const [category, setCategory] = useState(initial?.category || 'style');
  const [tags, setTags] = useState(initial?.tags.join('，') || '');
  const [spots, setSpots] = useState(initial?.spots || []);
  const [term, setTerm] = useState(initial?.source === 'guide' ? initial.id : initial?.term || '');
  const [image, setImage] = useState(entry?.image || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const attempt = useRef(0);
  async function attach(blob) {
    if (!blob) return;
    const request = ++attempt.current;
    setBusy(true);
    setError('');
    try {
      const data = await loadPicture(blob);
      if (request === attempt.current) setImage(data);
    } catch (err) { setError(err.message); }
    finally { if (request === attempt.current) setBusy(false); }
  }
  useEffect(() => {
    if (file) attach(file);
    const paste = e => {
      const blob = e.clipboardData?.files[0];
      if (blob) { e.preventDefault(); attach(blob); }
    };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, [file]);
  const suggest = suggestTerms([title, name, tags].join(' '));
  const linkTerm = value => {
    setTerm(value);
    const match = guideById.get(value);
    if (!match) return;
    if (!title.trim()) setTitle(match.title);
    if (!name.trim() || name === guideById.get(term)?.name) setName(match.name);
    setCategory(match.category);
    if (!spots.length) setSpots(match.spots);
    if (!tags.trim()) setTags(match.tags.slice(0,3).join('，'));
  };
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (!title.trim()) return setError('给这条灵感起一个便于回忆的名字。');
    if (url.trim() && !safeLink(url.trim())) return setError('来源链接需要以 https:// 或 http:// 开头。');
    setBusy(true);
    try {
      await save({
        id: entry?.id || 'mine:' + crypto.randomUUID(), source: 'mine', title: title.trim(), name: name.trim(),
        url: url.trim(), description: description.trim(), category, tags: splitWords(tags), spots, term, image, updated: Date.now(),
      });
    } catch { setError('未能保存。请检查浏览器存储空间和权限，或换一张更小的图片。'); setBusy(false); }
  }
  return <Modal title={entry ? '编辑记录' : '记录灵感'} onClose={close} className="ax-editor">
    <h2>{entry ? '编辑记录' : '记录灵感'}</h2>
    <form onSubmit={submit}>
      <div className="ax-form-grid">
        <div>
          <button type="button" className="ax-upload" onClick={() => fileRef.current.click()}
            onDrop={e => { e.preventDefault(); attach(e.dataTransfer.files[0]); }} onDragOver={e => e.preventDefault()}>
            {image ? <img src={image} alt="已添加的参考图"/> : <><ImagePlus/><b>粘贴、拖入或选择截图</b><small>PNG / JPG / WebP / GIF，最大 6 MB</small></>}
          </button>
          <input hidden type="file" accept="image/png,image/jpeg,image/webp,image/gif" ref={fileRef}
            onChange={e => { attach(e.target.files[0]); e.target.value = ''; }}/>
          {image && <button type="button" className="ax-quiet" onClick={() => setImage('')}><X/>移除图片</button>}
          <label className="ax-field">来源链接<input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://" inputMode="url"/></label>
          <label className="ax-field">灵感笔记<textarea value={description} rows={4} onChange={e => setDescription(e.target.value)} placeholder="喜欢哪里？触发时有什么变化？想用在哪里？"/></label>
        </div>
        <div>
          <label className="ax-field">名称 *<input required autoFocus value={title} maxLength={100} onChange={e => setTitle(e.target.value)} placeholder="还不知道术语？先用自己的话描述"/></label>
          <div className="ax-suggestions">
            <span><Sparkles/>{term ? '已关联术语' : '按名称和标签匹配术语'}</span>
            <div className="ax-tags">
              {term ? <button type="button" aria-pressed="true" onClick={() => linkTerm('')}>{guideById.get(term).title} <X/></button> :
                suggest.map(t => <button type="button" key={t.id} title={t.description} onClick={() => linkTerm(t.id)}>{t.title}</button>)}
              {!term && !suggest.length && <small>可以先保存，以后再补充。</small>}
            </div>
          </div>
          <label className="ax-field">英文名<input value={name} onChange={e => setName(e.target.value)} placeholder="如 Segmented Control"/></label>
          <label className="ax-field">分类<select value={category} onChange={e => setCategory(e.target.value)}>{Object.entries(categories).map(([k,v]) => <option value={k} key={k}>{v}</option>)}</select></label>
          <label className="ax-field">标签<input value={tags} onChange={e => setTags(e.target.value)} placeholder="用逗号或空格分开"/></label>
        </div>
      </div>
      <fieldset className="ax-choose-spots"><legend>适用位置（可多选）</legend>
        {Object.entries(platforms).map(([code, label]) => <div key={code}>
          <span>{label}</span><div className="ax-tags">{Object.entries(scenes).filter(([, s]) => s[0] === code).map(([key, s]) =>
            <button type="button" key={key} aria-pressed={spots.includes(key)} onClick={() => setSpots(spots.includes(key) ? spots.filter(v => v !== key) : [...spots, key])}>{s[1]}</button>)}</div>
        </div>)}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <footer><small>保存在当前浏览器，可导出备份</small><button type="button" className="ax-secondary" onClick={close}>取消</button><button className="ax-primary" disabled={busy}>{busy ? '处理中…' : '保存记录'}</button></footer>
    </form>
  </Modal>;
}

export function DataManager({ notes, saved, restore, close }) {
  const input = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setBusy(true);
    try {
      const count = await restore(await file.text());
      toast.success('已合并收藏，新增 ' + count + ' 条记录');
      close();
    } catch (err) {
      setError(err instanceof DOMException ? '无法导入，请检查文件和存储空间。' : err.message);
      setBusy(false);
    }
  };
  return <Modal title="数据管理" onClose={close} className="ax-manager">
    <h2>数据管理</h2>
    <p>当前浏览器有 {notes.length} 条个人记录和 {saved.size} 项收藏。数据仅保存在本机的当前站点，清除站点数据前请先导出。</p>
    <button disabled={busy} onClick={() => exportLibrary(notes, saved)}><Download/><span><b>导出 JSON 备份</b><small>包含截图、链接、笔记、标签和收藏</small></span></button>
    <button disabled={busy} onClick={() => input.current.click()}><Upload/><span><b>导入并合并</b><small>相同编号保留本地版本，收藏取并集</small></span></button>
    <input type="file" ref={input} hidden accept=".json,application/json" onChange={load}/>
    {error && <p role="alert">{error}</p>}
  </Modal>;
}
