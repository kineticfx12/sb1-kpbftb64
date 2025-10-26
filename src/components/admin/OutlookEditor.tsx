import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Plus, 
  Type, 
  Image as ImageIcon, 
  Palette, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Minus,
  Trash2,
  Eye,
  Upload,
  X
} from 'lucide-react';
import { ResourceOutlook } from '../../lib/resourceService';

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
    fontSize?: 'small' | 'medium' | 'large';
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline';
    color?: string;
  };
}

interface OutlookEditorProps {
  outlook?: ResourceOutlook | null;
  category: 'weekly' | 'daily' | 'research' | 'modules';
  onSave: (title: string, contentJson: ContentBlock[], coverUrl?: string) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const OutlookEditor: React.FC<OutlookEditorProps> = ({
  outlook,
  category,
  onSave,
  onCancel,
  isLoading = false
}) => {
  const [title, setTitle] = useState(outlook?.title || '');
  const [coverUrl, setCoverUrl] = useState(outlook?.cover_url || '');
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');

  // Initialize content blocks
  useEffect(() => {
    if (outlook?.content_json && Array.isArray(outlook.content_json)) {
      setContentBlocks(outlook.content_json);
    } else {
      // Default content for new outlook
      setContentBlocks([
        {
          id: 'block1',
          type: 'heading',
          data: {
            text: 'Judul Outlook',
            level: 1,
            alignment: 'center',
            color: '#1e293b'
          }
        },
        {
          id: 'block2',
          type: 'paragraph',
          data: {
            text: 'Mulai menulis konten outlook Anda di sini...',
            alignment: 'left',
            color: '#475569'
          }
        }
      ]);
    }
  }, [outlook]);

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
        color: '#475569'
      }
    };

    setContentBlocks(prev => [...prev, newBlock]);
    setSelectedBlockId(newBlock.id);
  };

  // Update content block
  const updateBlock = (blockId: string, updates: Partial<ContentBlock['data']>) => {
    setContentBlocks(prev => 
      prev.map(block => 
        block.id === blockId 
          ? { ...block, data: { ...block.data, ...updates } }
          : block
      )
    );
  };

  // Delete content block
  const deleteBlock = (blockId: string) => {
    setContentBlocks(prev => prev.filter(block => block.id !== blockId));
    setSelectedBlockId(null);
  };

  // Move block up/down
  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    setContentBlocks(prev => {
      const index = prev.findIndex(block => block.id === blockId);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newBlocks = [...prev];
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
      return newBlocks;
    });
  };

  // Handle image upload
  const handleImageUpload = (blockId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      updateBlock(blockId, { url: imageUrl, alt: file.name });
    };
    reader.readAsDataURL(file);
  };

  // Save outlook
  const handleSave = async () => {
    if (!title.trim()) {
      alert('Judul wajib diisi!');
      return;
    }

    if (contentBlocks.length === 0) {
      alert('Konten tidak boleh kosong!');
      return;
    }

    await onSave(title, contentBlocks, coverUrl || undefined);
  };

  // Render content block in editor
  const renderEditableBlock = (block: ContentBlock) => {
    const isSelected = selectedBlockId === block.id;
    const alignmentClass = 
      block.data.alignment === 'center' ? 'text-center' :
      block.data.alignment === 'right' ? 'text-right' : 'text-left';

    return (
      <div
        key={block.id}
        className={`group relative border-2 rounded-xl p-4 mb-4 cursor-pointer transition-all duration-300 ${
          isSelected 
            ? 'border-cyan-400 bg-cyan-50/10' 
            : 'border-transparent hover:border-slate-400/50 hover:bg-slate-50/5'
        }`}
        onClick={() => setSelectedBlockId(block.id)}
      >
        {/* Block Controls */}
        {isSelected && (
          <div className="absolute -top-3 left-4 flex items-center gap-2 bg-slate-900 border border-slate-600 rounded-lg px-3 py-1">
            <span className="text-cyan-400 text-xs font-medium">{block.type}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                moveBlock(block.id, 'up');
              }}
              className="text-slate-400 hover:text-white text-xs"
            >
              ↑
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                moveBlock(block.id, 'down');
              }}
              className="text-slate-400 hover:text-white text-xs"
            >
              ↓
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteBlock(block.id);
              }}
              className="text-red-400 hover:text-red-300 text-xs"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Block Content */}
        {block.type === 'heading' && (
          <input
            type="text"
            value={block.data.text || ''}
            onChange={(e) => updateBlock(block.id, { text: e.target.value })}
            className={`w-full bg-transparent border-none outline-none text-slate-900 font-bold ${alignmentClass} ${
              block.data.level === 1 ? 'text-3xl' :
              block.data.level === 2 ? 'text-2xl' :
              block.data.level === 3 ? 'text-xl' : 'text-lg'
            }`}
            style={{ color: block.data.color }}
            placeholder="Masukkan heading..."
          />
        )}

        {block.type === 'paragraph' && (
          <textarea
            value={block.data.text || ''}
            onChange={(e) => updateBlock(block.id, { text: e.target.value })}
            className={`w-full bg-transparent border-none outline-none text-slate-700 resize-none ${alignmentClass}`}
            style={{ 
              color: block.data.color,
              fontSize: block.data.fontSize === 'small' ? '14px' : block.data.fontSize === 'large' ? '20px' : '16px',
              fontWeight: block.data.fontWeight,
              fontStyle: block.data.fontStyle,
              textDecoration: block.data.textDecoration
            }}
            rows={4}
            placeholder="Masukkan paragraph..."
          />
        )}

        {block.type === 'image' && (
          <div className={`${alignmentClass}`}>
            {block.data.url ? (
              <div className="relative inline-block">
                <img
                  src={block.data.url}
                  alt={block.data.alt || 'Content image'}
                  className="max-w-full h-auto rounded-lg shadow-lg border border-slate-300"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateBlock(block.id, { url: '', alt: '' });
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors duration-300"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-400 rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleImageUpload(block.id, file);
                    }
                  }}
                  className="hidden"
                  id={`image-upload-${block.id}`}
                />
                <label
                  htmlFor={`image-upload-${block.id}`}
                  className="cursor-pointer flex flex-col items-center gap-2 text-slate-600"
                >
                  <Upload className="w-8 h-8" />
                  <span>Klik untuk upload gambar</span>
                </label>
              </div>
            )}
          </div>
        )}

        {block.type === 'divider' && (
          <div className="py-4">
            <div className="w-full h-px bg-slate-400"></div>
          </div>
        )}

        {block.type === 'list' && (
          <div className={alignmentClass}>
            {block.data.items?.map((item, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <span className="text-slate-600">
                  {block.data.style === 'ordered' ? `${index + 1}.` : '•'}
                </span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newItems = [...(block.data.items || [])];
                    newItems[index] = e.target.value;
                    updateBlock(block.id, { items: newItems });
                  }}
                  className="flex-1 bg-transparent border-none outline-none text-slate-700"
                  style={{ color: block.data.color }}
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const newItems = block.data.items?.filter((_, i) => i !== index);
                    updateBlock(block.id, { items: newItems });
                  }}
                  className="text-red-400 hover:text-red-600 text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newItems = [...(block.data.items || []), 'Item baru'];
                updateBlock(block.id, { items: newItems });
              }}
              className="text-cyan-600 hover:text-cyan-700 text-sm font-medium"
            >
              + Tambah item
            </button>
          </div>
        )}
      </div>
    );
  };

  // Render preview block
  const renderPreviewBlock = (block: ContentBlock) => {
    const alignmentClass = 
      block.data.alignment === 'center' ? 'text-center' :
      block.data.alignment === 'right' ? 'text-right' : 'text-left';

    switch (block.type) {
      case 'heading':
        const HeadingTag = `h${block.data.level || 1}` as keyof JSX.IntrinsicElements;
        const headingSize = 
          block.data.level === 1 ? 'text-3xl md:text-4xl font-black' :
          block.data.level === 2 ? 'text-2xl md:text-3xl font-bold' :
          block.data.level === 3 ? 'text-xl md:text-2xl font-bold' :
          'text-lg md:text-xl font-semibold';
        
        return (
          <HeadingTag 
            key={block.id}
            className={`${headingSize} text-slate-900 mb-6 ${alignmentClass} leading-tight`}
            style={{ color: block.data.color }}
          >
            {block.data.text}
          </HeadingTag>
        );

      case 'paragraph':
        return (
          <p 
            key={block.id}
            className={`text-lg leading-relaxed mb-6 ${alignmentClass}`}
            style={{ 
              color: block.data.color,
              fontSize: block.data.fontSize === 'small' ? '14px' : block.data.fontSize === 'large' ? '20px' : '16px',
              fontWeight: block.data.fontWeight,
              fontStyle: block.data.fontStyle,
              textDecoration: block.data.textDecoration
            }}
          >
            {block.data.text}
          </p>
        );

      case 'image':
        return (
          <div key={block.id} className={`mb-8 ${alignmentClass}`}>
            {block.data.url && (
              <img
                src={block.data.url}
                alt={block.data.alt || 'Content image'}
                className="max-w-full h-auto rounded-xl shadow-lg border border-slate-300"
              />
            )}
          </div>
        );

      case 'divider':
        return (
          <div key={block.id} className="my-8">
            <div className="w-full h-px bg-slate-400"></div>
          </div>
        );

      case 'list':
        const ListTag = block.data.style === 'ordered' ? 'ol' : 'ul';
        return (
          <ListTag 
            key={block.id}
            className={`text-lg leading-relaxed mb-6 ${alignmentClass} ${
              block.data.style === 'ordered' ? 'list-decimal' : 'list-disc'
            } list-inside space-y-2`}
            style={{ color: block.data.color }}
          >
            {block.data.items?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ListTag>
        );

      default:
        return null;
    }
  };

  const selectedBlock = contentBlocks.find(block => block.id === selectedBlockId);

  if (isPreview) {
    return (
      <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black">
        {/* Preview Header */}
        <div className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIsPreview(false)}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-300"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali ke Editor
              </button>
              <span className="text-cyan-400 text-sm font-medium">Preview Mode</span>
            </div>
          </div>
        </div>

        {/* Preview Content */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 border border-slate-300/50 shadow-2xl" style={{ backgroundColor }}>
            {/* Cover Image */}
            {coverUrl && (
              <div className="mb-8 rounded-xl overflow-hidden shadow-lg">
                <img 
                  src={coverUrl} 
                  alt={title}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}
            
            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 leading-tight">
                {title}
              </h1>
            </div>

            {/* Content */}
            <div className="prose prose-slate max-w-none">
              {contentBlocks.map(renderPreviewBlock)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black">
      <div className="flex h-screen">
        {/* Editor Sidebar */}
        <div className="w-80 bg-slate-900/95 backdrop-blur-sm border-r border-slate-700/50 flex flex-col">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-slate-700/50">
            <h2 className="text-xl font-bold text-white mb-4">Outlook Editor</h2>
            
            {/* Title Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Judul Outlook
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="Masukkan judul..."
              />
            </div>

            {/* Cover URL Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Cover Image URL
              </label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-3 py-2 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          {/* Add Block Buttons */}
          <div className="p-6 border-b border-slate-700/50">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Tambah Elemen</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => addBlock('heading')}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 px-3 py-2 rounded-lg text-sm transition-all duration-300"
              >
                <Type className="w-4 h-4" />
                Heading
              </button>
              <button
                onClick={() => addBlock('paragraph')}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 px-3 py-2 rounded-lg text-sm transition-all duration-300"
              >
                <Type className="w-4 h-4" />
                Paragraph
              </button>
              <button
                onClick={() => addBlock('image')}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 px-3 py-2 rounded-lg text-sm transition-all duration-300"
              >
                <ImageIcon className="w-4 h-4" />
                Image
              </button>
              <button
                onClick={() => addBlock('list')}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 px-3 py-2 rounded-lg text-sm transition-all duration-300"
              >
                <List className="w-4 h-4" />
                List
              </button>
              <button
                onClick={() => addBlock('divider')}
                className="col-span-2 flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 px-3 py-2 rounded-lg text-sm transition-all duration-300"
              >
                <Minus className="w-4 h-4" />
                Divider
              </button>
            </div>
          </div>

          {/* Block Properties */}
          {selectedBlock && (
            <div className="p-6 border-b border-slate-700/50 flex-1 overflow-y-auto">
              <h3 className="text-sm font-medium text-slate-300 mb-4">Properties</h3>
              
              {/* Alignment */}
              <div className="mb-4">
                <label className="block text-xs font-medium text-slate-400 mb-2">Alignment</label>
                <div className="flex gap-1">
                  <button
                    onClick={() => updateBlock(selectedBlock.id, { alignment: 'left' })}
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      selectedBlock.data.alignment === 'left' 
                        ? 'bg-cyan-500/20 text-cyan-400' 
                        : 'bg-slate-800/50 text-slate-400 hover:text-white'
                    }`}
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updateBlock(selectedBlock.id, { alignment: 'center' })}
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      selectedBlock.data.alignment === 'center' 
                        ? 'bg-cyan-500/20 text-cyan-400' 
                        : 'bg-slate-800/50 text-slate-400 hover:text-white'
                    }`}
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updateBlock(selectedBlock.id, { alignment: 'right' })}
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      selectedBlock.data.alignment === 'right' 
                        ? 'bg-cyan-500/20 text-cyan-400' 
                        : 'bg-slate-800/50 text-slate-400 hover:text-white'
                    }`}
                  >
                    <AlignRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Heading Level */}
              {selectedBlock.type === 'heading' && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-400 mb-2">Heading Level</label>
                  <select
                    value={selectedBlock.data.level || 1}
                    onChange={(e) => updateBlock(selectedBlock.id, { level: parseInt(e.target.value) })}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white text-sm"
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
                  <div className="mb-4">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Text Color</label>
                    <input
                      type="color"
                      value={selectedBlock.data.color || '#475569'}
                      onChange={(e) => updateBlock(selectedBlock.id, { color: e.target.value })}
                      className="w-full h-10 bg-slate-800/50 border border-slate-600/50 rounded-lg"
                    />
                  </div>

                  {selectedBlock.type === 'paragraph' && (
                    <>
                      <div className="mb-4">
                        <label className="block text-xs font-medium text-slate-400 mb-2">Font Size</label>
                        <select
                          value={selectedBlock.data.fontSize || 'medium'}
                          onChange={(e) => updateBlock(selectedBlock.id, { fontSize: e.target.value as any })}
                          className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white text-sm"
                        >
                          <option value="small">Small (14px)</option>
                          <option value="medium">Medium (16px)</option>
                          <option value="large">Large (20px)</option>
                        </select>
                      </div>

                      <div className="mb-4">
                        <label className="block text-xs font-medium text-slate-400 mb-2">Text Style</label>
                        <div className="flex gap-1">
                          <button
                            onClick={() => updateBlock(selectedBlock.id, { 
                              fontWeight: selectedBlock.data.fontWeight === 'bold' ? 'normal' : 'bold' 
                            })}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              selectedBlock.data.fontWeight === 'bold' 
                                ? 'bg-cyan-500/20 text-cyan-400' 
                                : 'bg-slate-800/50 text-slate-400 hover:text-white'
                            }`}
                          >
                            <Bold className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateBlock(selectedBlock.id, { 
                              fontStyle: selectedBlock.data.fontStyle === 'italic' ? 'normal' : 'italic' 
                            })}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              selectedBlock.data.fontStyle === 'italic' 
                                ? 'bg-cyan-500/20 text-cyan-400' 
                                : 'bg-slate-800/50 text-slate-400 hover:text-white'
                            }`}
                          >
                            <Italic className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateBlock(selectedBlock.id, { 
                              textDecoration: selectedBlock.data.textDecoration === 'underline' ? 'none' : 'underline' 
                            })}
                            className={`p-2 rounded-lg transition-all duration-300 ${
                              selectedBlock.data.textDecoration === 'underline' 
                                ? 'bg-cyan-500/20 text-cyan-400' 
                                : 'bg-slate-800/50 text-slate-400 hover:text-white'
                            }`}
                          >
                            <Underline className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* List Style */}
              {selectedBlock.type === 'list' && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-400 mb-2">List Style</label>
                  <div className="flex gap-1">
                    <button
                      onClick={() => updateBlock(selectedBlock.id, { style: 'unordered' })}
                      className={`p-2 rounded-lg transition-all duration-300 ${
                        selectedBlock.data.style === 'unordered' 
                          ? 'bg-cyan-500/20 text-cyan-400' 
                          : 'bg-slate-800/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateBlock(selectedBlock.id, { style: 'ordered' })}
                      className={`p-2 rounded-lg transition-all duration-300 ${
                        selectedBlock.data.style === 'ordered' 
                          ? 'bg-cyan-500/20 text-cyan-400' 
                          : 'bg-slate-800/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      <ListOrdered className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="p-6 space-y-3">
            <button
              onClick={() => setIsPreview(true)}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-400 to-green-500 hover:from-green-300 hover:to-green-400 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isLoading ? 'Menyimpan...' : 'Simpan Outlook'}
            </button>
            
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300"
            >
              Batal
            </button>
          </div>
        </div>

        {/* Main Editor Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-8">
            {/* Document Canvas */}
            <div 
              className="bg-white rounded-2xl shadow-2xl border border-slate-300 min-h-[800px] p-8"
              style={{ backgroundColor }}
            >
              {/* Cover Image Preview */}
              {coverUrl && (
                <div className="mb-8 rounded-xl overflow-hidden shadow-lg">
                  <img 
                    src={coverUrl} 
                    alt={title}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}
              
              {/* Title Preview */}
              <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 leading-tight">
                  {title || 'Judul Outlook'}
                </h1>
              </div>

              {/* Content Blocks */}
              <div className="space-y-4">
                {contentBlocks.map(renderEditableBlock)}
              </div>

              {/* Add Block Button */}
              <div className="mt-8 text-center">
                <button
                  onClick={() => addBlock('paragraph')}
                  className="inline-flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-3 rounded-xl font-medium transition-all duration-300"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Konten
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutlookEditor;