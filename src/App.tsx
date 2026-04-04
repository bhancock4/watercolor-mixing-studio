import { useState, useEffect, useRef } from 'react';
import { Header } from '@/components/Header';
import { AuthModal } from '@/components/auth/AuthModal';
import { MixingLab } from '@/components/tabs/MixingLab';
import { MyColors } from '@/components/tabs/MyColors';
import { Palettes } from '@/components/tabs/Palettes';
import { Analysis } from '@/components/tabs/Analysis';
import { useAuth, initAuth } from '@/hooks/useAuth';
import { useWatercolorStore } from '@/hooks/usePaintStore';
import { useColorLibrary } from '@/hooks/useColorLibrary';
import { SaveColorModal } from '@/components/library/SaveColorModal';
import { UploadPaintingModal } from '@/components/library/UploadPaintingModal';
import { syncDown, debouncedSyncUp } from '@/lib/supabase/sync';
import { ALL_PAINTS } from '@/data/paints';

const TABS = [
  { id: 'lab', label: 'Mixing Lab', icon: '◆' },
  { id: 'colors', label: 'My Colors', icon: '◇' },
  { id: 'palettes', label: 'Palettes', icon: '▦' },
  { id: 'analysis', label: 'Analysis', icon: '◎' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lab');
  const user = useAuth((s) => s.user);
  const prevUserRef = useRef<string | null>(null);

  // Initialize auth listener on mount
  useEffect(() => {
    const unsub = initAuth();
    return unsub;
  }, []);

  // Sync on sign-in / sign-out
  useEffect(() => {
    const userId = user?.id ?? null;
    if (userId === prevUserRef.current) return;
    prevUserRef.current = userId;

    if (userId) {
      // Pull from Supabase (or push localStorage if first time)
      const store = useWatercolorStore.getState();
      syncDown(userId, store.paintState).then(({ paintEnabledMap, mixData }) => {
        if (paintEnabledMap) {
          const paints = ALL_PAINTS.map((p) => ({
            ...p,
            enabled: paintEnabledMap[p.name] ?? p.owned,
          }));
          useWatercolorStore.setState({ paintState: paints });
        }
        if (mixData) {
          useWatercolorStore.setState({ mixData });
        }
      });
      // Load color library
      useColorLibrary.getState().loadLibrary(userId);
    } else {
      useColorLibrary.getState().clearLibrary();
    }
  }, [user]);

  // Auto-sync store changes to Supabase while authenticated
  useEffect(() => {
    if (!user) return;
    const unsub = useWatercolorStore.subscribe((state) => {
      debouncedSyncUp(user.id, state.paintState, state.mixData);
    });
    return unsub;
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col watercolor-bg">
      <Header />
      <AuthModal />
      <SaveColorModal />
      <UploadPaintingModal />
      <nav className="bg-warm-white/80 backdrop-blur-sm border-b border-border px-6 flex gap-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`group px-5 py-3 text-[13px] font-sans cursor-pointer transition-all duration-200 border-b-2 flex items-center gap-2 ${
              activeTab === tab.id
                ? 'border-gold text-purple-deep font-semibold'
                : 'border-transparent text-text-muted hover:text-purple hover:border-purple-mist'
            }`}
          >
            <span className={`text-[10px] transition-colors ${
              activeTab === tab.id ? 'text-gold' : 'text-purple-mist group-hover:text-purple-mist'
            }`}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="flex-1 overflow-hidden">
        {activeTab === 'lab' && <MixingLab />}
        {activeTab === 'colors' && <MyColors />}
        {activeTab === 'palettes' && <Palettes />}
        {activeTab === 'analysis' && <Analysis />}
      </div>
    </div>
  );
}
