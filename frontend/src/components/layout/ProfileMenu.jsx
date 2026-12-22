import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { DEFAULT_AVATARS } from '../../data/defaultAvatars.js';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';

const KEY = 'joineazy.avatars';
const listeners = new Set();
const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const read = () => { try { return localStorage.getItem(KEY) || '{}'; } catch { return '{}'; } };
const setPhoto = (id, url) => {
  const all = JSON.parse(read());
  if (url) all[id] = url; else delete all[id];
  localStorage.setItem(KEY, JSON.stringify(all));
  listeners.forEach((fn) => fn());
};

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

// Centre-crop and shrink so the photo stays small in localStorage.
async function toDataUrl(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function Avatar({ user, src, size = 'w-9 h-9' }) {
  return src ? (
    <img src={src} alt="" className={`${size} rounded-md object-cover shrink-0`} />
  ) : (
    <span aria-hidden="true" className={`${size} rounded-md bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-xs font-semibold shrink-0`}>{initials(user.name)}</span>
  );
}

export function ProfileMenu({ user, onSignOut }) {
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);
  const fileRef = useRef(null);
  const photos = JSON.parse(useSyncExternalStore(subscribe, read));
  const src = photos[user.id] || DEFAULT_AVATARS[user.id];

  useEffect(() => {
    const outside = (e) => ref.current && !ref.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, []);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return setError('Choose an image under 5 MB.');
    try {
      setPhoto(user.id, await toDataUrl(file));
      setError('');
    } catch {
      setError('Could not save that image. Try another one.');
    }
  };

  const item = 'w-full text-left px-2.5 py-2 rounded text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800';
  return (
    <div className="relative" ref={ref}>
      {menu && (
        <div className="absolute bottom-full inset-x-0 mb-2 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] shadow-lg">
          <button type="button" className={item} onClick={() => { setMenu(false); setProfile(true); }}>View profile and photo</button>
          <button type="button" className={`${item} text-red-600 dark:text-red-400`} onClick={onSignOut}>Sign out</button>
        </div>
      )}
      <button type="button" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="w-full flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-left">
        <Avatar user={user} src={src} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[13px] font-medium truncate">{user.name}</span>
          <span className="block text-[11px] text-zinc-500 capitalize">{user.role}</span>
        </span>
        <span aria-hidden="true" className="text-zinc-400 text-xs">{menu ? '▾' : '▴'}</span>
      </button>
      {profile && (
        <Modal open onClose={() => setProfile(false)} title="Your profile" size="sm">
          <div className="flex items-center gap-4">
            <Avatar user={user} src={src} size="w-16 h-16" />
            <div className="min-w-0">
              <p className="font-semibold truncate">{user.name}</p>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
              <div className="mt-2 flex gap-2">
                <Button onClick={() => fileRef.current.click()}>{photos[user.id] ? 'Change photo' : 'Upload photo'}</Button>
                {photos[user.id] && <Button variant="secondary" onClick={() => setPhoto(user.id, null)}>Remove</Button>}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} />
            </div>
          </div>
          {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}
        </Modal>
      )}
    </div>
  );
}
