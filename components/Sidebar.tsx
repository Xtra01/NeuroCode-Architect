import React from 'react';
import { Box, Code2, Cpu, FileJson, Layers, Settings, Zap, Trash2 } from 'lucide-react';
import { ModelTier } from '../types';
import { MODEL_CONFIGS } from '../constants';

interface SidebarProps {
  currentModel: ModelTier;
  setModel: (model: ModelTier) => void;
  isOpen: boolean;
  onClearHistory: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentModel, setModel, isOpen, onClearHistory }) => {
  return (
    <aside className={`
      fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] transform transition-transform duration-300 ease-in-out
      bg-[#0B0C10] border-r border-gray-800 flex flex-col shadow-2xl md:shadow-none
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0
    `}>
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-2 text-neon-cyan">
            <Cpu size={28} />
            <h1 className="text-xl font-bold tracking-tight">NeuroCode</h1>
        </div>
        <p className="text-xs text-gray-500 mt-1">v8.0.0 • Holographic Engine</p>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        
        {/* Model Selection */}
        <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Engine Selection</h3>
            <div className="space-y-2">
                {(Object.keys(MODEL_CONFIGS) as ModelTier[]).map((tier) => {
                    const config = MODEL_CONFIGS[tier];
                    const isActive = currentModel === tier;
                    return (
                        <button
                            key={tier}
                            onClick={() => setModel(tier)}
                            className={`w-full text-left p-3 rounded-xl transition-all duration-200 border ${
                                isActive 
                                ? 'bg-gray-800 border-neon-cyan/50 shadow-[0_0_15px_rgba(102,252,241,0.1)]' 
                                : 'bg-transparent border-transparent hover:bg-gray-900 text-gray-400'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`${isActive ? 'text-neon-cyan' : 'text-gray-500'}`}>
                                    {config.icon === 'Zap' ? <Zap size={18} /> : <Box size={18} />}
                                </div>
                                <div>
                                    <div className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-300'}`}>
                                        {config.label}
                                    </div>
                                    <div className="text-[10px] opacity-70 leading-tight mt-1">
                                        {config.description}
                                    </div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Mock Project Context */}
        <div>
            <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Context</h3>
                <span className="text-[10px] bg-gray-800 text-neon-blue px-2 py-0.5 rounded-full">3 Files</span>
            </div>
            <div className="space-y-1">
                {['App.tsx', 'services/api.ts', 'utils/helpers.ts'].map((file) => (
                    <div key={file} className="flex items-center gap-2 p-2 rounded-lg text-sm text-gray-400 hover:bg-gray-900 hover:text-white cursor-pointer transition-colors group">
                        <FileJson size={14} className="text-gray-600 group-hover:text-neon-purple" />
                        {file}
                    </div>
                ))}
            </div>
        </div>

      </div>

      <div className="p-4 border-t border-gray-800 space-y-2">
        <button 
            onClick={onClearHistory}
            className="flex items-center gap-3 w-full p-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
        >
            <Trash2 size={18} />
            <span>Clear Memory</span>
        </button>
        <button className="flex items-center gap-3 w-full p-2 text-sm text-gray-400 hover:text-white transition-colors">
            <Settings size={18} />
            <span>Global Settings</span>
        </button>
      </div>
    </aside>
  );
};