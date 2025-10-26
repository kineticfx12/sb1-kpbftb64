import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Plus, Eye, BookOpen, X, CreditCard as Edit } from 'lucide-react';
import { resourceService, MarketResearch } from '../../lib/supabase';
import OutlookSettingsCard from './OutlookSettingsCard';
import EditorToolsCard from './EditorToolsCard';
import CanvasPreview from './CanvasPreview';
import BlockPropertiesPanel from './BlockPropertiesPanel';

interface ContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'image' | 'divider' | 'list';
  data: {
    text?: string;
    level?: number;
    alignment?: 'left' | 'center' | 'right';
    url?: string;
    alt?: string;
    items?: string[];
    style?: 'ordered' | 'unordered';
  };
}

interface ResearchEditorProps {
  onBack: () => void;
}

const ResearchEditor: React.FC<ResearchEditorProps> = ({ onBack }) => {
  const [researches, setResearches] = useState<MarketResearch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingResearch, setEditingResearch] = useState<MarketResearch | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [lockFromPage, setLockFromPage] = useState(0);
  const [isPreview, setIsPreview] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([
    {
      id: 'block1',
      type: 'heading',
      data: { text: 'Market Research Report', level: 1, alignment: 'center' }
    },
    {
      id: 'block2',
      type: 'paragraph',
      data: { text: 'Riset mendalam tentang kondisi pasar dan analisis fundamental...', alignment: 'left' }
    }
  ]);

  // Add new content block
  const addBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: `block_${Date.now()}`,
      type,
      data: {
        text: type === 'heading' ? 'Heading Baru' : type === 'paragraph' ? 'Paragraph baru...' : '',
        level: type === 'heading' ? 2 : undefined,
        alignment: 'left',
        items: type === 'list' ? ['Item 1', 'Item 2'] : undefined,
        style: type === 'list' ? 'unordered' : undefined,
        color: '#475569',
        fontSize: 'medium',
        fontWeight: 'normal',
        fontStyle: 'normal',
        textDecoration: 'none'
      }
    };

    const newBlocks = [...contentBlocks, newBlock];
    setContentBlocks(newBlocks);
    setSelectedBlockId(newBlock.id);
  };

  // Update content block
  const updateBlock = (blockId: string, updates: Partial<ContentBlock['data']>) => {
    const newBlocks = contentBlocks.map(block => 
      block.id === blockId 
        ? { ...block, data: { ...block.data, ...updates } }
        : block
    );
    setContentBlocks(newBlocks);
  };

  useEffect(() => {
    loadResearches();
  }, []);

  const loadResearches = async () => {
    setIsLoading(true);
    const result = await resourceService.getAllMarketResearch();
    if (result.success) {
      setResearches(result.data);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Judul wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    try {
      const content = JSON.stringify(contentBlocks);
      
      let result;
      if (editingResearch) {
        result = await resourceService.updateMarketResearch(
          editingResearch.id,
          title,
          content,
          coverUrl || undefined,
          undefined,
          lockFromPage
        );
      } else {
        result = await resourceService.createMarketResearch(
          title,
          content,
          coverUrl || undefined,
          undefined,
          lockFromPage
        );
      }

      if (result.success) {
        await loadResearches();
        resetForm();
        alert(editingResearch ? 'Market Research berhasil diupdate!' : 'Market Research berhasil dibuat!');
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      alert('Terjadi kesalahan: ' + (error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (research: MarketResearch) => {
    setEditingResearch(research);
    setTitle(research.title);
    setCoverUrl(research.cover_url || '');
    setLockFromPage(research.lock_from_page || 0);
    
    try {
      const parsedContent = JSON.parse(research.content);
      setContentBlocks(Array.isArray(parsedContent) ? parsedContent : []);
    } catch {
      setContentBlocks([]);
    }
    
    setShowEditor(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus "${title}"?`)) return;

    setIsSubmitting(true);
    const result = await resourceService.deleteMarketResearch(id);
    if (result.success) {
      await loadResearches();
      alert('Market Research berhasil dihapus!');
    } else {
      alert('Error: ' + result.error);
    }
    setIsSubmitting(false);
  };

  const handleToggleVisibility = async (id: string, currentStatus: boolean) => {
    setIsSubmitting(true);
    const result = await resourceService.toggleMarketResearchVisibility(id, !currentStatus);
    if (result.success) {
      await loadResearches();
      alert(`Market Research berhasil ${!currentStatus ? 'dipublish' : 'disembunyikan'}!`);
    } else {
      alert('Error: ' + result.error);
    }
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setShowEditor(false);
    setEditingResearch(null);
    setTitle('');
    setDescription('');
    setCoverUrl('');
    setContentBlocks([
      {
        id: 'block1',
        type: 'heading',
        data: { text: 'Market Research Report', level: 1, alignment: 'center' }
      },
      {
        id: 'block2',
        type: 'paragraph',
        data: { text: 'Riset mendalam tentang kondisi pasar dan analisis fundamental...', alignment: 'left' }
      }
    ]);
  };

  if (showEditor) {
    return (
      <div className="space-y-8">
        {/* Editor Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowEditor(false)}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-300"
            >
              <ArrowLeft className="w-5 h-5" />
              Kembali ke List
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {editingResearch ? 'Edit Market Research' : 'Buat Market Research Baru'}
              </h1>
              <p className="text-slate-400">Editor visual untuk konten market research</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleSave}
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {isSubmitting ? 'Menyimpan...' : 'Simpan Research'}
            </button>
          </div>
        </div>

        {/* Editor Form */}
        <div className="space-y-8">
          {/* Top Section - Settings and Tools */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OutlookSettingsCard
              category="research"
              title={title}
              setTitle={setTitle}
              coverUrl={coverUrl}
              setCoverUrl={setCoverUrl}
              lockFromPage={lockFromPage}
              setLockFromPage={setLockFromPage}
              totalPages={Math.max(1, Math.ceil(contentBlocks.filter(b => b.type === 'paragraph').length / 3))}
            />
            
            <EditorToolsCard
              onAddBlock={addBlock}
              onPreview={() => {
                console.log('Preview triggered from ResearchEditor');
                setIsPreview(true);
              }}
              contentBlocks={contentBlocks}
            />
          </div>

          {/* Bottom Section - Canvas Preview */}
          <CanvasPreview
            contentBlocks={contentBlocks}
            onContentChange={setContentBlocks}
            title={title}
            coverUrl={coverUrl}
            lockFromPage={lockFromPage}
            selectedBlockId={selectedBlockId}
            onBlockSelect={setSelectedBlockId}
          />

          {/* Properties Panel */}
          {selectedBlockId && (
            <BlockPropertiesPanel
              selectedBlock={contentBlocks.find(block => block.id === selectedBlockId) || null}
              onUpdateBlock={updateBlock}
              contentBlocks={contentBlocks}
              onMoveBlock={(blockId, direction) => {
                const index = contentBlocks.findIndex(block => block.id === blockId);
                if (index === -1) return;
                
                const newIndex = direction === 'up' ? index - 1 : index + 1;
                if (newIndex < 0 || newIndex >= contentBlocks.length) return;
                
                const newBlocks = [...contentBlocks];
                [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
                setContentBlocks(newBlocks);
                
                // Force visual update
                setTimeout(() => {
                  const element = document.querySelector(`[data-block-id="${blockId}"]`);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }, 100);
              }}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-purple-400" />
              Market Research Manager
            </h1>
            <p className="text-slate-400">Kelola riset pasar untuk member</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowEditor(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          Buat Market Research
        </button>
      </div>

      {/* Research List */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">Daftar Market Research</h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Loading research...</p>
          </div>
        ) : researches.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">Belum ada market research</p>
            <p className="text-slate-500">Klik "Buat Market Research" untuk membuat konten pertama</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {researches.map((research) => (
              <div key={research.id} className="p-6 hover:bg-slate-800/30 transition-colors duration-300">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      {research.cover_url && (
                        <img 
                          src={research.cover_url} 
                          alt={research.title}
                          className="w-16 h-16 object-cover rounded-lg border border-slate-600/30"
                        />
                      )}
                      <div>
                        <h3 className="text-lg font-bold text-white">{research.title}</h3>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                          <span>Dibuat: {new Date(research.created_at).toLocaleDateString('id-ID')}</span>
                          <span>Update: {new Date(research.updated_at).toLocaleDateString('id-ID')}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            research.is_published 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {research.is_published ? 'Published' : 'Hidden'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleToggleVisibility(research.id, research.is_published)}
                      disabled={isSubmitting}
                      className={`p-2 rounded-lg transition-colors duration-300 ${
                        research.is_published
                          ? 'text-slate-400 hover:text-yellow-400 hover:bg-yellow-500/20'
                          : 'text-slate-400 hover:text-green-400 hover:bg-green-500/20'
                      }`}
                      title={research.is_published ? 'Hide from Member Area' : 'Show in Member Area'}
                    >
                      {research.is_published ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleEdit(research)}
                      disabled={isSubmitting}
                      className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors duration-300"
                      title="Edit Research"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(research.id, research.title)}
                      disabled={isSubmitting}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors duration-300"
                      title="Delete Research"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResearchEditor;