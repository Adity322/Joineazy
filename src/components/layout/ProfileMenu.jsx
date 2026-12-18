import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { Avatar } from '../common/Avatar.jsx';
import { IconChevronDown, IconX } from '../common/Icons.jsx';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const AVATAR_PX = 192;
function fileToAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file is not a valid image.'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_PX;
        canvas.height = AVATAR_PX;
        canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, AVATAR_PX, AVATAR_PX);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function IconLogOut({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function IconUser({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ProfileModal({ onClose }) {
  const { currentUser, avatars, updateAvatar, logout } = useDashboard();
  const fileRef = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isProf = currentUser.role === 'admin';
  const hasPhoto = Boolean(avatars[currentUser.id]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image is too large. Choose one under 5 MB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      updateAvatar(currentUser.id, dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    ['Role', isProf ? 'Professor (Admin)' : 'Student'],
    ['Email', currentUser.email],
    isProf ? ['Title', currentUser.title] : ['Roll Number', currentUser.rollNo],
    isProf ? ['Department', currentUser.department] : ['Semester', currentUser.semester],
  ];

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Your profile">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121214] text-zinc-900 dark:text-zinc-100 shadow-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-[#F1F1EE] dark:bg-[#18181B] flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
            Your Profile
          </span>
          <button type="button" onClick={onClose} aria-label="Close profile" className="p-1 rounded text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800">
            <IconX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex items-center gap-4">
            <Avatar user={currentUser} size="w-16 h-16" textSize="text-lg" rounded="rounded-xl" />
            <div className="min-w-0">
              <div className="text-base font-semibold tracking-tight truncate">{currentUser.name}</div>
              <div className="flex flex-wrap gap-2 mt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileRef.current?.click()}
                  className="h-7 px-2.5 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium disabled:opacity-60"
                >
                  {busy ? 'Uploading…' : hasPhoto ? 'Change photo' : 'Upload photo'}
                </button>
                {hasPhoto && (
                  <button
                    type="button"
                    onClick={() => updateAvatar(currentUser.id, null)}
                    className="h-7 px-2.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-md border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
            {rows.map(([label, value]) => (
              <div key={label} className="px-3.5 py-2.5 flex items-center justify-between gap-4">
                <span className="text-zinc-500 dark:text-zinc-400 shrink-0">{label}</span>
                <span className="font-mono text-zinc-900 dark:text-zinc-100 truncate">{value}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full h-9 rounded-md border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center justify-center gap-2"
          >
            <IconLogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ProfileMenu() {
  const { currentUser, logout, setMobileMenuOpen } = useDashboard();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const isProf = currentUser.role === 'admin';

  return (
    <div className="relative" ref={ref}>
      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 rounded-lg bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 shadow-lg p-1.5 space-y-0.5 animate-fade-in z-30">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setProfileOpen(true);
            }}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <IconUser className="w-3.5 h-3.5" />
            View profile & photo
          </button>
          <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setMobileMenuOpen(false);
              logout();
            }}
            className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <IconLogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar user={currentUser} size="w-8 h-8" />
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              {isProf ? 'Professor' : `Student · ${currentUser.rollNo}`}
            </div>
          </div>
        </div>
        <IconChevronDown className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${open ? '' : 'rotate-180'}`} />
      </button>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}