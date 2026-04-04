import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase/client';

export function UserMenu() {
  const { user, loading, signOut, openAuthModal } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Don't render anything if Supabase isn't configured
  if (!supabase) return null;

  if (loading) return null;

  if (!user) {
    return (
      <button
        onClick={openAuthModal}
        className="px-3 py-1.5 rounded-lg border border-gold-light/40 text-[11px] font-sans text-gold-light/80 hover:text-gold-light hover:border-gold-light/70 hover:bg-white/5 transition-all cursor-pointer"
      >
        Sign In
      </button>
    );
  }

  const initial = (user.email?.[0] ?? '?').toUpperCase();
  const displayEmail = user.email ?? '';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 cursor-pointer group"
      >
        <div className="w-6 h-6 rounded-full bg-purple-mist/30 border border-purple-mist/50 flex items-center justify-center text-[10px] font-sans font-semibold text-white/80 group-hover:bg-purple-mist/50 transition-colors">
          {initial}
        </div>
        <span className="text-[11px] text-white/50 font-sans max-w-[120px] truncate group-hover:text-white/70 transition-colors">
          {displayEmail}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-warm-white border border-border rounded-xl shadow-[0_4px_16px_rgba(61,34,88,0.15)] py-1 z-50">
          <div className="px-3 py-2 text-[11px] text-text-muted font-sans border-b border-border truncate">
            {displayEmail}
          </div>
          <button
            onClick={() => { signOut(); setOpen(false); }}
            className="w-full text-left px-3 py-2 text-[12px] font-sans text-text-light hover:bg-purple-wash hover:text-purple cursor-pointer transition-colors"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
