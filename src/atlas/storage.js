import { categories, scenes } from './taxonomy.js';
import { guideById } from './glossary.js';

const FORMAT = 'inspiration-atlas/1';
export const maxImage = 6 * 1024 * 1024;
const supported = /^image\/(png|jpeg|gif|webp)$/;
const imagePattern = /^data:image\/(png|jpeg|gif|webp);base64,[a-zA-Z0-9+/]+=*$/;
export const safeLink = value => {
  try { return /^https?:$/.test(new URL(value).protocol); } catch { return false; }
};

export async function loadPicture(file) {
  if (!supported.test(file.type) || file.size > maxImage) throw Error('请选择 6 MB 以内的 PNG、JPG、WebP 或 GIF。');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('无法读取这张图片。'));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = data;
  try { await image.decode(); } catch { throw Error('无法识别图片，请换一张。'); }
  return data;
}

let database;
function openDB() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open('inspiration-atlas', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('notes', { keyPath: 'id' });
      request.result.createObjectStore('favorites');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

async function transaction(mode, run) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['notes', 'favorites'], mode);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || Error('存储操作已取消'));
    run(tx.objectStore('notes'), tx.objectStore('favorites'));
  });
}

export async function readLibrary() {
  let notes, favorites;
  await transaction('readonly', (n, f) => { notes = n.getAll(); favorites = f.getAllKeys(); });
  return { notes: notes.result.sort((a, b) => b.updated - a.updated), favorites: favorites.result };
}
export const putNote = entry => transaction('readwrite', n => n.put(entry));
export const removeNote = id => transaction('readwrite', (n, f) => { n.delete(id); f.delete(id); });
export const setFavorite = (id, on) => transaction('readwrite', (_, f) => { if (on) f.put(true, id); else f.delete(id); });

export function exportLibrary(notes, saved) {
  const json = JSON.stringify({ format: FORMAT, notes, favorites: [...saved] }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = '灵感图鉴.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const listOf = (value, check) => Array.isArray(value) && value.every(x => typeof x === 'string' && check(x));
const invalid = () => { throw Error('备份格式有误，请选择从灵感图鉴导出的 JSON 文件。'); };

function validateNote(record) {
  if (!record || typeof record !== 'object') invalid();
  const { id, title, name, url, description, category, tags, spots, image, term, updated } = record;
  if (![id, title, name, url, description, category, image, term].every(x => typeof x === 'string') ||
    !/^mine:[a-z0-9-]+$/i.test(id) || !title.trim() || !Object.hasOwn(categories, category) ||
    (term && !guideById.has(term)) || (url && !safeLink(url)) || !Number.isFinite(updated) ||
    !listOf(tags, x => x.trim()) || !listOf(spots, x => Object.hasOwn(scenes, x)) ||
    (image && (image.length > maxImage * 4 / 3 + 50 || !imagePattern.test(image)))) invalid();
  return { id, title, name, url, description, category, tags, spots, image, term, updated, source: 'mine' };
}

export function parseBackup(json, catalog) {
  let data;
  try { data = JSON.parse(json); } catch { invalid(); }
  if (data?.format !== FORMAT || !Array.isArray(data.notes)) invalid();
  const notes = data.notes.map(validateNote);
  const ids = new Set(notes.map(n => n.id));
  if (ids.size !== notes.length || !listOf(data.favorites, id => catalog.has(id) || ids.has(id))) invalid();
  return { notes, favorites: [...new Set(data.favorites)] };
}

// Skip existing IDs inside the transaction so importing twice cannot overwrite edits in another tab.
export async function mergeBackup({ notes, favorites }) {
  let added = 0;
  await transaction('readwrite', (n, f) => {
    for (const note of notes) {
      const check = n.getKey(note.id);
      check.onsuccess = () => { if (!check.result) { n.add(note); added++; } };
    }
    for (const id of favorites) if (!id.startsWith('pro:')) f.put(true, id);
  });
  return added;
}
