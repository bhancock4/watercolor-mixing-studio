import { useState } from 'react';
import { Header } from '@/components/Header';
import { MixingLab } from '@/components/tabs/MixingLab';
import { MyColors } from '@/components/tabs/MyColors';
import { Palettes } from '@/components/tabs/Palettes';
import { Analysis } from '@/components/tabs/Analysis';

const TABS = [
  { id: 'lab', label: 'Mixing Lab', icon: '◆' },
  { id: 'colors', label: 'My Colors', icon: '◇' },
  { id: 'palettes', label: 'Palettes', icon: '▦' },
  { id: 'analysis', label: 'Analysis', icon: '◎' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('lab');

  return (
    <div className="min-h-screen flex flex-col watercolor-bg">
      <Header />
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
