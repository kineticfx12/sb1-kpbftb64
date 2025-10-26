import React from 'react';
import { 
  Settings,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered
} from 'lucide-react';

interface ContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'image' | 'divider' | 'list' | 'link';
  data: {
    text?: string;
    level?: number;
    alignment?: 'left' | 'center' | 'right';
    url?: string;
    alt?: string;
    items?: string[];
    style?: 'ordered' | 'unordered';
    fontSize?: 'small' | 'medium' | 'large';
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline';
    color?: string;
    linkText?: string;
    linkUrl?: string;
  };
}

interface BlockPropertiesPanelProps {
  selectedBlock: ContentBlock | null;
  onUpdateBlock: (blockId: string, updates: Partial<ContentBlock['data']>) => void;
  contentBlocks?: ContentBlock[];
  onMoveBlock?: (blockId: string, direction: 'up' | 'down') => void;
}

const BlockPropertiesPanel: React.FC<BlockPropertiesPanelProps> = ({
  selectedBlock,
  onUpdateBlock,
  contentBlocks = [],
  onMoveBlock
}) => {
  if (!selectedBlock) {
    return (
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700/50">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            Properties
          </h3>
        </div>
        <div className="p-6 text-center">
          <Settings className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Pilih elemen untuk edit properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          Properties
        </h3>
        <p className="text-slate-400 text-sm mt-1">
          Editing: <span className="text-cyan-400 font-medium">{selectedBlock.type}</span>
        </p>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Element Position Controls */}
        <div className="bg-slate-800/30 rounded-xl p-4">
          <h4 className="text-slate-300 font-medium mb-3 text-sm flex items-center gap-2">
            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
            Posisi Elemen
          </h4>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (onMoveBlock) {
                  onMoveBlock(selectedBlock.id, 'up');
                }
              }}
              disabled={contentBlocks.findIndex(b => b.id === selectedBlock.id) === 0}
              className="flex items-center gap-2 bg-slate-700/50 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-400 px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
              </svg>
              <span className="text-sm">Move Up</span>
            </button>
            
            <div className="flex-1 text-center">
              <div className="bg-gradient-to-r from-cyan-400/20 to-blue-500/20 rounded-lg px-3 py-2 border border-cyan-400/30">
                <span className="text-cyan-400 font-bold text-sm">
                  #{contentBlocks.findIndex(b => b.id === selectedBlock.id) + 1} of {contentBlocks.length}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Position • Page {Math.ceil((contentBlocks.findIndex(b => b.id === selectedBlock.id) + 1) / 8)}
              </div>
            </div>
            
            <button
              onClick={() => {
                if (onMoveBlock) {
                  onMoveBlock(selectedBlock.id, 'down');
                }
              }}
              disabled={contentBlocks.findIndex(b => b.id === selectedBlock.id) === contentBlocks.length - 1}
              className="flex items-center gap-2 bg-slate-700/50 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-400 px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105"
            >
              <span className="text-sm">Move Down</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          
          {/* Quick Jump Controls */}
          <div className="mt-3 pt-3 border-t border-slate-700/50">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  // Quick move to top will be handled by parent component
                  const currentIndex = contentBlocks.findIndex(b => b.id === selectedBlock.id);
                  if (currentIndex > 0 && onMoveBlock) {
                    // Signal parent to move to top
                    for (let i = 0; i < currentIndex; i++) {
                      setTimeout(() => onMoveBlock(selectedBlock.id, 'up'), i * 100);
                    }
                  }
                }}
                disabled={contentBlocks.findIndex(b => b.id === selectedBlock.id) === 0}
                className="flex-1 bg-slate-700/50 hover:bg-green-500/20 text-slate-400 hover:text-green-400 px-3 py-2 rounded-lg text-xs transition-all duration-300 disabled:opacity-30 hover:scale-105"
              >
                ⬆️ To Top
              </button>
              
              <button
                onClick={() => {
                  // Quick move to bottom will be handled by parent component
                  const currentIndex = contentBlocks.findIndex(b => b.id === selectedBlock.id);
                  const totalMoves = contentBlocks.length - 1 - currentIndex;
                  if (totalMoves > 0 && onMoveBlock) {
                    // Signal parent to move to bottom
                    for (let i = 0; i < totalMoves; i++) {
                      setTimeout(() => onMoveBlock(selectedBlock.id, 'down'), i * 100);
                    }
                  }
                }}
                disabled={contentBlocks.findIndex(b => b.id === selectedBlock.id) === contentBlocks.length - 1}
                className="flex-1 bg-slate-700/50 hover:bg-red-500/20 text-slate-400 hover:text-red-400 px-3 py-2 rounded-lg text-xs transition-all duration-300 disabled:opacity-30 hover:scale-105"
              >
                ⬇️ To Bottom
              </button>
            </div>
          </div>
        </div>

        {/* Alignment */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-3">Text Alignment</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onUpdateBlock(selectedBlock.id, { alignment: 'left' })}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                selectedBlock.data.alignment === 'left' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
              }`}
            >
              <AlignLeft className="w-4 h-4" />
              <span className="text-xs font-medium">Left</span>
            </button>
            <button
              onClick={() => onUpdateBlock(selectedBlock.id, { alignment: 'center' })}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                selectedBlock.data.alignment === 'center' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
              }`}
            >
              <AlignCenter className="w-4 h-4" />
              <span className="text-xs font-medium">Center</span>
            </button>
            <button
              onClick={() => onUpdateBlock(selectedBlock.id, { alignment: 'right' })}
              className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                selectedBlock.data.alignment === 'right' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
              }`}
            >
              <AlignRight className="w-4 h-4" />
              <span className="text-xs font-medium">Right</span>
            </button>
          </div>
        </div>

        {/* Heading Level */}
        {selectedBlock.type === 'heading' && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Heading Level</label>
            <select
              value={selectedBlock.data.level || 1}
              onChange={(e) => onUpdateBlock(selectedBlock.id, { level: parseInt(e.target.value) })}
              className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white text-sm focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
            >
              <option value={1}>H1 - Judul Utama</option>
              <option value={2}>H2 - Sub Judul</option>
              <option value={3}>H3 - Sub Sub Judul</option>
              <option value={4}>H4 - Heading Kecil</option>
            </select>
          </div>
        )}

        {/* Text Formatting */}
        {(selectedBlock.type === 'paragraph' || selectedBlock.type === 'heading') && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Text Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={selectedBlock.data.color || '#475569'}
                  onChange={(e) => onUpdateBlock(selectedBlock.id, { color: e.target.value })}
                  className="w-12 h-10 bg-slate-800/50 border border-slate-600/50 rounded-lg cursor-pointer"
                />
                <span className="text-slate-300 text-sm font-medium">
                  {selectedBlock.data.color || '#475569'}
                </span>
              </div>
            </div>

            {selectedBlock.type === 'paragraph' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Font Size</label>
                  <select
                    value={selectedBlock.data.fontSize || 'medium'}
                    onChange={(e) => onUpdateBlock(selectedBlock.id, { fontSize: e.target.value as any })}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white text-sm focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  >
                    <option value="small">Small (14px)</option>
                    <option value="medium">Medium (16px)</option>
                    <option value="large">Large (20px)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Text Style</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onUpdateBlock(selectedBlock.id, { 
                        fontWeight: selectedBlock.data.fontWeight === 'bold' ? 'normal' : 'bold' 
                      })}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                        selectedBlock.data.fontWeight === 'bold' 
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                          : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
                      }`}
                    >
                      <Bold className="w-4 h-4" />
                      <span className="text-xs">Bold</span>
                    </button>
                    <button
                      onClick={() => onUpdateBlock(selectedBlock.id, { 
                        fontStyle: selectedBlock.data.fontStyle === 'italic' ? 'normal' : 'italic' 
                      })}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                        selectedBlock.data.fontStyle === 'italic' 
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                          : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
                      }`}
                    >
                      <Italic className="w-4 h-4" />
                      <span className="text-xs">Italic</span>
                    </button>
                    <button
                      onClick={() => onUpdateBlock(selectedBlock.id, { 
                        textDecoration: selectedBlock.data.textDecoration === 'underline' ? 'none' : 'underline' 
                      })}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                        selectedBlock.data.textDecoration === 'underline' 
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                          : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
                      }`}
                    >
                      <Underline className="w-4 h-4" />
                      <span className="text-xs">Under</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* List Style */}
        {selectedBlock.type === 'list' && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">List Style</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateBlock(selectedBlock.id, { style: 'unordered' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                  selectedBlock.data.style === 'unordered' 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="text-xs">Bullet</span>
              </button>
              <button
                onClick={() => onUpdateBlock(selectedBlock.id, { style: 'ordered' })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all duration-300 ${
                  selectedBlock.data.style === 'ordered' 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-600/30'
                }`}
              >
                <ListOrdered className="w-4 h-4" />
                <span className="text-xs">Number</span>
              </button>
            </div>
          </div>
        )}

        {/* Link Properties */}
        {selectedBlock.type === 'link' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Link Text</label>
              <input
                type="text"
                value={selectedBlock.data.linkText || ''}
                onChange={(e) => onUpdateBlock(selectedBlock.id, { linkText: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="Enter link text"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Link URL</label>
              <input
                type="url"
                value={selectedBlock.data.linkUrl || ''}
                onChange={(e) => onUpdateBlock(selectedBlock.id, { linkUrl: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="https://example.com"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockPropertiesPanel;