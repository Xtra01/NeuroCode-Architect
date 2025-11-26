import React, { useState } from 'react';
import { Check, Copy, Terminal, Play, Code2, Maximize2, Minimize2, RefreshCw, Smartphone, Tablet, Monitor, Activity } from 'lucide-react';

interface CodeBlockProps {
  language: string;
  code: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('preview');
  const [isExpanded, setIsExpanded] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deviceSize, setDeviceSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  // Determine if the code is previewable
  const isPreviewable = language === 'html' || language === 'xml';

  // Force code view if not previewable
  React.useEffect(() => {
    if (!isPreviewable) setActiveTab('code');
  }, [isPreviewable]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const getWidthClass = () => {
    switch(deviceSize) {
        case 'mobile': return 'w-[375px]';
        case 'tablet': return 'w-[768px]';
        default: return 'w-full';
    }
  };

  return (
    <div className={`my-6 rounded-xl overflow-hidden border border-neon-cyan/20 bg-[#0d1117] shadow-[0_0_30px_rgba(0,0,0,0.3)] transition-all duration-500 ${isExpanded ? 'fixed inset-4 z-50 shadow-2xl border-neon-cyan/40' : 'hover:shadow-[0_0_20px_rgba(102,252,241,0.1)]'}`}>
      
      {/* Holographic Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-4 py-3 bg-[#161b22]/90 backdrop-blur-md border-b border-gray-700/50 gap-3">
        
        {/* Left: Mode Switcher */}
        <div className="flex items-center gap-4 w-full md:w-auto">
            {isPreviewable ? (
                <div className="flex bg-[#0d1117] rounded-lg p-1 border border-gray-700/50 shadow-inner">
                    <button 
                        onClick={() => setActiveTab('code')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'code' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Code2 size={14} />
                        Source
                    </button>
                    <button 
                        onClick={() => setActiveTab('preview')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'preview' ? 'bg-neon-blue/20 text-neon-blue shadow-[0_0_10px_rgba(69,162,158,0.2)]' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        <Play size={14} />
                        Workbench
                    </button>
                </div>
            ) : (
                <div className="flex items-center gap-2 px-2">
                    <Terminal size={16} className="text-neon-cyan" />
                    <span className="text-xs font-mono text-neon-cyan/70 uppercase tracking-widest">{language || 'plaintext'}</span>
                </div>
            )}
        </div>

        {/* Center: Device Simulation (Only in Preview) */}
        {isPreviewable && activeTab === 'preview' && (
            <div className="flex items-center justify-center gap-1 bg-[#0d1117] rounded-lg p-1 border border-gray-700/50 mx-auto">
                <button 
                    onClick={() => setDeviceSize('mobile')}
                    className={`p-1.5 rounded-md transition-all ${deviceSize === 'mobile' ? 'bg-gray-800 text-neon-cyan' : 'text-gray-600 hover:text-gray-400'}`}
                    title="Mobile View (375px)"
                >
                    <Smartphone size={16} />
                </button>
                <button 
                    onClick={() => setDeviceSize('tablet')}
                    className={`p-1.5 rounded-md transition-all ${deviceSize === 'tablet' ? 'bg-gray-800 text-neon-cyan' : 'text-gray-600 hover:text-gray-400'}`}
                    title="Tablet View (768px)"
                >
                    <Tablet size={16} />
                </button>
                <button 
                    onClick={() => setDeviceSize('desktop')}
                    className={`p-1.5 rounded-md transition-all ${deviceSize === 'desktop' ? 'bg-gray-800 text-neon-cyan' : 'text-gray-600 hover:text-gray-400'}`}
                    title="Desktop View (100%)"
                >
                    <Monitor size={16} />
                </button>
            </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-3 ml-auto">
             {isPreviewable && activeTab === 'preview' && (
                <div className="flex items-center gap-2 mr-2">
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-[10px] text-green-500 font-mono uppercase">Live</span>
                    </div>
                    <button 
                        onClick={handleRefresh}
                        className="text-gray-500 hover:text-neon-cyan transition-colors"
                        title="Reboot Environment"
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
             )}

             <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500 hover:text-white transition-colors"
                title={isExpanded ? "Collapse Workbench" : "Expand Workbench"}
             >
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
             </button>

            <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors border-l border-gray-700 pl-3 ml-1"
            >
            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
            </button>
        </div>
      </div>

      {/* Content Area */}
      <div className={`relative bg-[#050608] ${isExpanded ? 'h-[calc(100%-3.5rem)]' : 'min-h-[400px]'}`}>
        
        {/* CODE VIEW */}
        <div className={`${activeTab === 'code' ? 'block' : 'hidden'} ${isExpanded ? 'h-full overflow-auto' : 'overflow-x-auto max-h-[500px]'} p-4`}>
            <pre className="font-mono text-xs md:text-sm leading-relaxed text-gray-300">
            <code>{code}</code>
            </pre>
        </div>

        {/* PREVIEW VIEW (WORKBENCH) */}
        {isPreviewable && (
            <div className={`${activeTab === 'preview' ? 'flex' : 'hidden'} w-full h-full items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-[#111] ${isExpanded ? 'h-full' : 'h-[500px]'} overflow-hidden relative`}>
                
                {/* Viewport Frame */}
                <div className={`preview-viewport bg-white h-full md:h-[95%] border-x-4 border-y-8 border-gray-800 rounded-sm shadow-2xl overflow-hidden relative ${getWidthClass()}`}>
                    <iframe
                        key={refreshKey}
                        title="Holographic Preview"
                        srcDoc={code}
                        className="w-full h-full border-0 bg-white"
                        sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
                    />
                </div>
                
                {/* Background Grid Lines (Cosmetic) */}
                <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(rgba(102,252,241,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(102,252,241,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
            </div>
        )}
      </div>
    </div>
  );
};