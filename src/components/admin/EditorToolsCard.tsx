import React from 'react';
import { Plus, Type, Image as ImageIcon, List, Minus, Eye, BarChart3, ExternalLink } from 'lucide-react';

interface ContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'image' | 'divider' | 'list' | 'link';
  data: any;
}

interface EditorToolsCardProps {
  onAddBlock: (type: ContentBlock['type']) => void;
  onPreview: () => void;
  contentBlocks: ContentBlock[];
}

const EditorToolsCard: React.FC<EditorToolsCardProps> = ({
  onAddBlock,
  onPreview,
  contentBlocks
}) => {
  const tools = [
    {
      type: 'heading' as const,
      label: 'Heading',
      icon: Type,
      color: 'text-cyan-400',
      bgColor: 'hover:bg-cyan-500/20',
      borderColor: 'hover:border-cyan-400/50'
    },
    {
      type: 'paragraph' as const,
      label: 'Paragraph',
      icon: Type,
      color: 'text-green-400',
      bgColor: 'hover:bg-green-500/20',
      borderColor: 'hover:border-green-400/50'
    },
    {
      type: 'image' as const,
      label: 'Image',
      icon: ImageIcon,
      color: 'text-purple-400',
      bgColor: 'hover:bg-purple-500/20',
      borderColor: 'hover:border-purple-400/50'
    },
    {
      type: 'list' as const,
      label: 'List',
      icon: List,
      color: 'text-yellow-400',
      bgColor: 'hover:bg-yellow-500/20',
      borderColor: 'hover:border-yellow-400/50'
    },
    {
      type: 'divider' as const,
      label: 'Divider',
      icon: Minus,
      color: 'text-blue-400',
      bgColor: 'hover:bg-blue-500/20',
      borderColor: 'hover:border-blue-400/50'
    },
    {
      type: 'link' as const,
      label: 'Link',
      icon: ExternalLink,
      color: 'text-indigo-400',
      bgColor: 'hover:bg-indigo-500/20',
      borderColor: 'hover:border-indigo-400/50'
    }
  ];

  // Count paragraphs for pagination info
  const paragraphCount = contentBlocks.filter(block => block.type === 'paragraph').length;
  const estimatedPages = Math.max(1, Math.ceil(paragraphCount / 3));

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Plus className="w-5 h-5 text-cyan-400" />
          Editor Tools
        </h3>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Add Elements */}
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            Tambah Elemen
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {tools.map((tool) => {
              const IconComponent = tool.icon;
              return (
                <button
                  key={tool.type}
                  onClick={() => onAddBlock(tool.type)}
                  className={`flex items-center gap-3 bg-slate-800/50 ${tool.bgColor} text-slate-300 hover:text-white px-4 py-3 rounded-lg text-sm transition-all duration-300 hover:scale-105 border border-slate-600/30 ${tool.borderColor}`}
                >
                  <IconComponent className={`w-5 h-5 ${tool.color}`} />
                  <span className="font-medium">{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Element Order Management */}
        {contentBlocks.length > 1 && (
          <div className="bg-slate-800/30 rounded-xl p-4">
            <h4 className="text-slate-300 font-medium mb-3 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Urutan Elemen
            </h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {contentBlocks.map((block, index) => (
                <div key={block.id} className="flex items-center gap-3 text-xs p-2 bg-slate-700/30 rounded-lg hover:bg-slate-600/40 transition-all duration-300">
                  <div className="w-6 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-300 font-medium capitalize">{block.type}</div>
                    <div className="text-slate-500 text-xs truncate">
                      {block.data.text?.substring(0, 25) || 'No content'}...
                    </div>
                  </div>
                  <div className="text-slate-400 text-xs">
                    #{index + 1}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-700/50">
              <p className="text-slate-500 text-xs">
                💡 Urutan elemen akan update real-time saat dipindah
              </p>
            </div>
          </div>
        )}

        {/* Content Statistics */}
        <div className="bg-slate-800/30 rounded-xl p-4">
          <h4 className="text-slate-300 font-medium mb-3 text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            Statistik Konten
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Elemen:</span>
              <span className="text-white font-medium">{contentBlocks.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Paragraf:</span>
              <span className="text-white font-medium">{paragraphCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Estimasi Halaman:</span>
              <span className="text-cyan-400 font-medium">{estimatedPages}</span>
            </div>
            </div>
          </div>

        {/* Pagination Info */}
        {paragraphCount > 4 && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 font-medium text-sm">Auto Pagination</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <p>Konten akan dibagi menjadi <span className="text-cyan-400 font-medium">{estimatedPages} halaman</span></p>
              <p>Maksimal <span className="text-yellow-400">3 paragraf per halaman</span></p>
              <p>Heading, Image, List tidak dihitung dalam limit paragraf</p>
            </div>
          </div>
        )}

        {/* Preview Button */}
        <div className="pt-4 border-t border-slate-700/50">
          <button
            onClick={() => {
              console.log('Preview button clicked');
              onPreview();
            }}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-green-400 to-green-500 hover:from-green-300 hover:to-green-400 text-white py-4 px-4 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg shadow-green-500/20"
          >
            <Eye className="w-5 h-5" />
            <span>Preview PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditorToolsCard;