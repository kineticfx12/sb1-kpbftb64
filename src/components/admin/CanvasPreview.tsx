import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, FileText, Shield } from 'lucide-react';
import { paginationUtils } from '../../utils/paginationUtils';
import LockOverlay from '../resources/LockOverlay';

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

interface CanvasPreviewProps {
  contentBlocks: ContentBlock[];
  onContentChange: (blocks: ContentBlock[]) => void;
  title: string;
  coverUrl?: string;
  lockFromPage: number;
  selectedBlockId: string | null;
  onBlockSelect: (blockId: string | null) => void;
}

const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  contentBlocks,
  onContentChange,
  title,
  coverUrl,
  lockFromPage,
  selectedBlockId,
  onBlockSelect
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationData, setPaginationData] = useState({ pages: [], totalPages: 0 });

  // State for text selection
  const [textSelections, setTextSelections] = useState<Record<string, {
    start: number;
    end: number;
    selectedText: string;
    hasSelection: boolean;
  }>>({});

  // Calculate total paragraphs from content blocks
  const totalParagraphs = contentBlocks.filter(block => block.type === 'paragraph').length;

  // Update pagination when content changes
  useEffect(() => {
    const pagination = paginationUtils.paginateContent(contentBlocks, lockFromPage);
    setPaginationData(pagination);
    
    // Reset to page 1 if current page exceeds total pages
    if (currentPage > pagination.totalPages && pagination.totalPages > 0) {
      setCurrentPage(1);
    }
  }, [contentBlocks, lockFromPage]);

  // Update block content
  const updateBlock = (blockId: string, updates: Partial<ContentBlock['data']>) => {
    const newBlocks = contentBlocks.map(block => 
      block.id === blockId 
        ? { ...block, data: { ...block.data, ...updates } }
        : block
    );
    onContentChange(newBlocks);
  };

  // Delete block
  const deleteBlock = (blockId: string) => {
    const newBlocks = contentBlocks.filter(block => block.id !== blockId);
    onContentChange(newBlocks);
    onBlockSelect(null);
  };

  // Move block up/down
  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const newBlocks = [...contentBlocks];
    const currentIndex = newBlocks.findIndex(block => block.id === blockId);
    
    if (currentIndex === -1) return;
    
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    // Check bounds
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;
    
    // Swap elements
    [newBlocks[currentIndex], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[currentIndex]];
    
    // Update content immediately
    onContentChange(newBlocks);
    
    // Force re-render and scroll to moved element
    setTimeout(() => {
      // Find which page the element is now on
      const elementPosition = targetIndex + 1;
      const blocksPerPage = 8;
      const newPageNumber = Math.ceil(elementPosition / blocksPerPage);
      
      // Update current page if element moved to different page
      if (newPageNumber !== currentPage) {
        setCurrentPage(newPageNumber);
      }
      
      // Scroll to element and highlight it
      setTimeout(() => {
        const element = document.querySelector(`[data-block-id="${blockId}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Add visual feedback
          element.classList.add('animate-pulse');
          setTimeout(() => {
            element.classList.remove('animate-pulse');
          }, 1500);
        }
      }, 200);
    }, 100);
  };

  // Quick move to top/bottom
  const quickMoveBlock = (blockId: string, position: 'top' | 'bottom') => {
    const newBlocks = [...contentBlocks];
    const index = newBlocks.findIndex(block => block.id === blockId);
    if (index === -1) return;
    
    // Remove element from current position
    const [elementToMove] = newBlocks.splice(index, 1);
    
    // Insert at new position
    if (position === 'top') {
      newBlocks.unshift(elementToMove);
    } else {
      newBlocks.push(elementToMove);
    }
    
    // Update content
    onContentChange(newBlocks);
    
    // Navigate to appropriate page and highlight
    setTimeout(() => {
      const blocksPerPage = 8;
      const newPageNumber = position === 'top' ? 1 : Math.ceil(newBlocks.length / blocksPerPage);
      
      if (newPageNumber !== currentPage) {
        setCurrentPage(newPageNumber);
      }
      
      setTimeout(() => {
        const element = document.querySelector(`[data-block-id="${blockId}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('animate-pulse');
          setTimeout(() => element.classList.remove('animate-pulse'), 2000);
        }
      }, 300);
    }, 100);
    onContentChange(newBlocks);
    
    // Force re-render to show position change
    setTimeout(() => {
      // Trigger a small visual update to ensure position is visible
      const element = document.querySelector(`[data-block-id="${blockId}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Handle text selection in paragraph
  const handleTextSelection = (blockId: string, e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const selectedText = target.value.substring(start, end);
    const hasSelection = start !== end;

    setTextSelections(prev => ({
      ...prev,
      [blockId]: {
        start,
        end,
        selectedText,
        hasSelection
      }
    }));
  };

  // Apply formatting to selected text or entire paragraph
  const applyFormattingToSelection = (blockId: string, formatType: 'bold' | 'italic' | 'underline' | 'fontSize', value?: string) => {
    const selection = textSelections[blockId];
    const block = contentBlocks.find(b => b.id === blockId);
    
    if (!block || block.type !== 'paragraph') return;

    // If there's a text selection, apply formatting to selected text only
    if (selection?.hasSelection && selection.selectedText.length > 0) {
      // For now, we'll apply to entire paragraph since rich text requires more complex implementation
      // In a full implementation, you'd need to store formatted text segments
      console.log(`Applying ${formatType} to selected text: "${selection.selectedText}"`);
      
      // Apply to entire paragraph for now
      applyFormattingToEntireParagraph(blockId, formatType, value);
    } else {
      // No selection, apply to entire paragraph
      applyFormattingToEntireParagraph(blockId, formatType, value);
    }
  };

  // Apply formatting to entire paragraph
  const applyFormattingToEntireParagraph = (blockId: string, formatType: 'bold' | 'italic' | 'underline' | 'fontSize', value?: string) => {
    const block = contentBlocks.find(b => b.id === blockId);
    if (!block) return;

    let updates: any = {};

    switch (formatType) {
      case 'bold':
        const currentWeight = block.data.fontWeight || 'normal';
        updates.fontWeight = currentWeight === 'bold' ? 'normal' : 'bold';
        break;
      case 'italic':
        const currentStyle = block.data.fontStyle || 'normal';
        updates.fontStyle = currentStyle === 'italic' ? 'normal' : 'italic';
        break;
      case 'underline':
        const currentDecoration = block.data.textDecoration || 'none';
        updates.textDecoration = currentDecoration === 'underline' ? 'none' : 'underline';
        break;
      case 'fontSize':
        updates.fontSize = value || 'medium';
        break;
    }

    updateBlock(blockId, updates);
  };

  // Check if selection has specific formatting
  const hasSelectionFormatting = (blockId: string, formatType: 'bold' | 'italic' | 'underline'): boolean => {
    const block = contentBlocks.find(b => b.id === blockId);
    if (!block) return false;

    // For now, check entire paragraph formatting
    // In full implementation, would check selected text formatting
    switch (formatType) {
      case 'bold':
        return block.data.fontWeight === 'bold';
      case 'italic':
        return block.data.fontStyle === 'italic';
      case 'underline':
        return block.data.textDecoration === 'underline';
      default:
        return false;
    }
  };

  // Get font size for selection
  const getSelectionFontSize = (blockId: string): string => {
    const block = contentBlocks.find(b => b.id === blockId);
    return block?.data.fontSize || 'medium';
  };

  // Render editable block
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
        onClick={() => onBlockSelect(block.id)}
      >
        {/* Block Controls */}
        {isSelected && (
          <div className="absolute -top-12 left-4 flex items-center gap-2 bg-slate-900/95 backdrop-blur-sm border border-cyan-400/50 rounded-lg px-3 py-1 z-50 shadow-lg shadow-cyan-500/20">
            <span className="text-cyan-400 text-xs font-medium">{block.type}</span>
            
            {/* Enhanced Move Controls */}
            <div className="flex items-center gap-1 border-l border-slate-600 pl-2 ml-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlock(block.id, 'up');
                }}
                disabled={contentBlocks.findIndex(b => b.id === block.id) === 0}
                className="p-1 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20 rounded transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110"
                title="Move Up"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" />
                </svg>
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlock(block.id, 'down');
                }}
                disabled={contentBlocks.findIndex(b => b.id === block.id) === contentBlocks.length - 1}
                className="p-1 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20 rounded transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:scale-110"
                title="Move Down"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Quick Move Controls */}
              <div className="border-l border-slate-600 pl-2 ml-2 flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    quickMoveBlock(block.id, 'top');
                  }}
                  disabled={contentBlocks.findIndex(b => b.id === block.id) === 0}
                  className="p-1 text-slate-400 hover:text-green-400 hover:bg-green-500/20 rounded transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Move to Top"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4" />
                  </svg>
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    quickMoveBlock(block.id, 'bottom');
                  }}
                  disabled={contentBlocks.findIndex(b => b.id === block.id) === contentBlocks.length - 1}
                  className="p-1 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Move to Bottom"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Position Indicator */}
            <div className="border-l border-slate-600 pl-2 ml-2">
              <span className="text-cyan-400 text-xs font-bold">
                {contentBlocks.findIndex(b => b.id === block.id) + 1}/{contentBlocks.length}
              </span>
            </div>
            
            {/* Delete Button */}
            <div className="border-l border-slate-600 pl-2 ml-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Hapus elemen ini?')) {
                    deleteBlock(block.id);
                  }
                }}
                className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all duration-300"
                title="Delete Element"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Text Formatting Toolbar for Paragraph */}
        {isSelected && block.type === 'paragraph' && (
          <div className="absolute -top-20 left-4 flex items-center gap-2 bg-slate-800/95 backdrop-blur-sm border border-blue-400/50 rounded-lg px-3 py-1 z-40 shadow-lg shadow-blue-500/20">
            <span className="text-blue-400 text-xs font-medium">Format:</span>
            
            {/* Bold Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                applyFormattingToSelection(block.id, 'bold');
              }}
              className={`p-1 rounded transition-all duration-300 ${
                hasSelectionFormatting(block.id, 'bold')
                  ? 'bg-blue-500/30 text-blue-300'
                  : 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/20'
              }`}
              title="Bold Text"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
              </svg>
            </button>
            
            {/* Italic Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                applyFormattingToSelection(block.id, 'italic');
              }}
              className={`p-1 rounded transition-all duration-300 ${
                hasSelectionFormatting(block.id, 'italic')
                  ? 'bg-blue-500/30 text-blue-300'
                  : 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/20'
              }`}
              title="Italic Text"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 4l4 16" />
              </svg>
            </button>
            
            {/* Underline Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                applyFormattingToSelection(block.id, 'underline');
              }}
              className={`p-1 rounded transition-all duration-300 ${
                hasSelectionFormatting(block.id, 'underline')
                  ? 'bg-blue-500/30 text-blue-300'
                  : 'text-slate-400 hover:text-blue-400 hover:bg-blue-500/20'
              }`}
              title="Underline Text"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
            
            {/* Font Size Selector */}
            <select
              value={getSelectionFontSize(block.id)}
              onChange={(e) => {
                e.stopPropagation();
                applyFormattingToSelection(block.id, 'fontSize', e.target.value);
              }}
              className="bg-slate-700/50 border border-slate-600/50 rounded px-2 py-1 text-white text-xs focus:border-blue-400/50 focus:outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        )}
        {/* Visual Position Indicator */}
        {isSelected && (
          <div className="absolute -left-6 top-1/2 transform -translate-y-1/2 flex flex-col items-center gap-1 z-20">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg animate-pulse border-2 border-white/30">
              {contentBlocks.findIndex(b => b.id === block.id) + 1}
            </div>
            <div className="w-1 h-16 bg-gradient-to-b from-cyan-400 to-transparent rounded-full"></div>
            <div className="bg-cyan-400/90 backdrop-blur-sm rounded-lg px-3 py-1 border border-white/20">
              <span className="text-black text-xs font-bold">
                #{contentBlocks.findIndex(b => b.id === block.id) + 1}
              </span>
            </div>
            <div className="text-cyan-400 text-xs font-medium bg-slate-900/80 backdrop-blur-sm rounded-lg px-2 py-1 mt-1">
              Page {Math.ceil((contentBlocks.findIndex(b => b.id === block.id) + 1) / 8)}
            </div>
          </div>
        )}

        {/* Block Content */}
        <div data-block-id={block.id}>
          {block.type === 'heading' && (
            <input
              type="text"
              value={block.data.text || ''}
              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
              className={`w-full bg-transparent border-none outline-none text-slate-900 font-bold ${alignmentClass} mt-4 ${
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
              onSelect={(e) => handleTextSelection(block.id, e)}
              className={`w-full bg-transparent border-none outline-none text-slate-700 resize-none ${alignmentClass} leading-relaxed mt-4 break-words`}
              style={{ 
                color: block.data.color,
                fontSize: block.data.fontSize === 'small' ? '14px' : block.data.fontSize === 'large' ? '20px' : '16px',
                fontWeight: block.data.fontWeight || 'normal',
                fontStyle: block.data.fontStyle || 'normal',
                textDecoration: block.data.textDecoration || 'none'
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
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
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
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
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
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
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

          {block.type === 'link' && (
            <div className={`${alignmentClass} mt-4`}>
              <div className="space-y-3">
                <input
                  type="text"
                  value={block.data.linkText || ''}
                  onChange={(e) => updateBlock(block.id, { linkText: e.target.value })}
                  className="w-full bg-transparent border border-slate-400 rounded-lg px-3 py-2 text-slate-700"
                  placeholder="Link Text"
                />
                <input
                  type="url"
                  value={block.data.linkUrl || ''}
                  onChange={(e) => updateBlock(block.id, { linkUrl: e.target.value })}
                  className="w-full bg-transparent border border-slate-400 rounded-lg px-3 py-2 text-slate-700"
                  placeholder="https://example.com"
                />
                {block.data.linkText && block.data.linkUrl && (
                  <div className="mt-2">
                    <a
                      href={block.data.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      {block.data.linkText}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render content block for preview
  const renderPreviewBlock = (block: ContentBlock) => {
    const alignmentClass = 
      block.data.alignment === 'center' ? 'text-center' :
      block.data.alignment === 'right' ? 'text-right' : 'text-left';

    switch (block.type) {
      case 'heading':
        const HeadingTag = `h${block.data.level || 1}` as keyof JSX.IntrinsicElements;
        const headingSize = 
          block.data.level === 1 ? 'text-4xl md:text-5xl font-black' :
          block.data.level === 2 ? 'text-3xl md:text-4xl font-bold' :
          block.data.level === 3 ? 'text-2xl md:text-3xl font-bold' :
          'text-xl md:text-2xl font-semibold';
        
        return (
          <HeadingTag 
            key={block.id}
            className={`${headingSize} text-slate-100 mb-8 ${alignmentClass} leading-tight drop-shadow-lg`}
            style={{ color: block.data.color || '#f1f5f9' }}
          >
            {block.data.text}
          </HeadingTag>
        );

      case 'paragraph':
        return (
          <p 
            key={block.id}
            className={`text-lg md:text-xl leading-relaxed mb-8 ${alignmentClass} text-slate-200 drop-shadow-sm break-words`}
            style={{ 
              color: block.data.color || '#e2e8f0',
              fontSize: block.data.fontSize === 'small' ? '16px' : block.data.fontSize === 'large' ? '24px' : '20px',
              fontWeight: block.data.fontWeight || 'normal',
              fontStyle: block.data.fontStyle || 'normal', 
              textDecoration: block.data.textDecoration || 'none',
              lineHeight: '1.8'
            }}
          >
            {block.data.text}
          </p>
        );

      case 'image':
        return (
          <div key={block.id} className={`mb-10 ${alignmentClass}`}>
            {block.data.url && (
              <div className="relative">
                <img
                  src={block.data.url}
                  alt={block.data.alt || 'Content image'}
                  className="max-w-full h-auto rounded-2xl shadow-2xl border border-slate-500/30"
                  style={{ userSelect: 'none', pointerEvents: 'none' }}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                />
                {/* Image watermark */}
                <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
                  <span className="text-white/70 text-xs font-medium">© Kinetic Family</span>
                </div>
              </div>
            )}
          </div>
        );

      case 'divider':
        return (
          <div key={block.id} className="my-10">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent"></div>
          </div>
        );

      case 'list':
        const ListTag = block.data.style === 'ordered' ? 'ol' : 'ul';
        return (
          <ListTag 
            key={block.id}
            className={`text-lg md:text-xl leading-relaxed mb-8 ${alignmentClass} ${
              block.data.style === 'ordered' ? 'list-decimal' : 'list-disc'
            } list-inside space-y-3 text-slate-200`}
            style={{ color: block.data.color || '#e2e8f0' }}
          >
            {block.data.items?.map((item, index) => (
              <li key={index} className="pl-2">{item}</li>
            ))}
          </ListTag>
        );

      case 'link':
        return (
          <div key={block.id} className={`mb-8 ${alignmentClass}`}>
            {block.data.linkText && block.data.linkUrl && (
              <a
                href={block.data.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg"
                style={{ userSelect: 'none', pointerEvents: 'none' }}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                {block.data.linkText}
              </a>
            )}
          </div>
        );

      default:
        return null;
    }
  };


  const handleImageUpload = (blockId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      updateBlock(blockId, { url: imageUrl });
    };
    reader.readAsDataURL(file);
  };

  // Preview Modal Component
  const PreviewModal = () => (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 shadow-2xl">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-6 h-6 text-cyan-400" />
              <h2 className="text-xl font-bold text-white">Preview Mode</h2>
              <span className="text-slate-400">•</span>
              <span className="text-slate-400 text-sm">Member Area View</span>
            </div>
            <button
              onClick={() => setIsPreview(false)}
              className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Editor
            </button>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Document Header */}
        <div className="text-center mb-8">
          {/* Cover Image */}
          {coverUrl && (
            <div className="mb-8 rounded-3xl overflow-hidden shadow-2xl border border-blue-200/20">
              <img 
                src={coverUrl} 
                alt={title}
                className="w-full h-64 sm:h-80 object-cover"
                style={{ userSelect: 'none', pointerEvents: 'none' }}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              />
            </div>
          )}
          
          {/* Title and Meta */}
          <div className="bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-800/80 backdrop-blur-xl rounded-3xl p-8 border border-slate-600/30 shadow-2xl mb-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-6 leading-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              {title || 'Judul Resource'}
            </h1>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-slate-300">
              <div className="flex items-center gap-3 bg-slate-700/50 rounded-full px-4 py-2">
                <Eye className="w-5 h-5 text-cyan-400" />
                <span className="font-medium">{new Date().toLocaleDateString('id-ID')}</span>
              </div>
              <div className="hidden sm:block w-px h-6 bg-slate-500"></div>
              <div className="flex items-center gap-3 bg-slate-700/50 rounded-full px-4 py-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <span>Kinetic Family Research</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pages Container - Vertical Stack */}
        <div className="space-y-8">
          {paginationData.pages.map((page, pageIndex) => (
            <div key={pageIndex} className="relative">
              {/* Page Content */}
              <div className="bg-gradient-to-br from-slate-800/90 via-slate-700/80 to-slate-800/90 backdrop-blur-xl rounded-3xl p-8 sm:p-12 border border-slate-600/30 shadow-2xl min-h-[700px] overflow-hidden">
                {/* Watermark Pattern */}
                <div className="absolute inset-0 opacity-5 pointer-events-none">
                  <div className="h-full w-full flex items-center justify-center">
                    <div className="text-6xl font-black text-slate-400 rotate-45 select-none">
                      KINETIC FAMILY
                    </div>
                  </div>
                </div>

                {/* Page Header */}
                <div className="relative z-10 flex items-center justify-between mb-8 pb-6 border-b border-slate-500/30">
                  <div className="text-cyan-400/80 text-sm font-medium">
                    Kinetic Family | Premium Resource
                  </div>
                  <div className="text-cyan-400/80 text-sm font-medium">
                    Halaman {page.pageNumber} dari {paginationData.totalPages}
                  </div>
                </div>

                {/* Page Content */}
                <div className="relative z-10 prose prose-slate max-w-none" style={{ userSelect: 'none' }}>
                  {page.blocks && page.blocks.length > 0 ? (
                    <div className="space-y-6">
                      {page.blocks.map(renderPreviewBlock)}
                    </div>
                  ) : (
                    <div className="text-center py-20">
                      <FileText className="w-20 h-20 text-slate-500 mx-auto mb-6" />
                      <p className="text-slate-300 text-xl mb-4">Konten halaman {page.pageNumber} kosong</p>
                      <p className="text-slate-400 text-sm">Tidak ada konten untuk ditampilkan</p>
                    </div>
                  )}
                </div>

                {/* Page Footer */}
                <div className="absolute bottom-6 left-8 sm:left-12 right-8 sm:right-12 flex items-center justify-between pt-6 border-t border-slate-500/30 z-10">
                  <div className="text-cyan-400/60 text-xs">
                    © 2025 Kinetic Family | Tuban, Jawa Timur, Indonesia
                  </div>
                  <div className="text-cyan-400/60 text-xs">
                    Page {page.pageNumber}
                  </div>
                </div>

                {/* Lock Overlay if needed */}
                {page.isLocked && (
                  <LockOverlay 
                    isVisible={true}
                    pageNumber={page.pageNumber}
                    totalPages={paginationData.totalPages}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="text-center mt-8">
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/30">
            <p className="text-slate-400 text-sm">
              Estimasi baca: {Math.max(1, Math.ceil(contentBlocks.filter(b => b.type === 'paragraph').length / 200))} menit • 
              {paginationData.totalParagraphs} paragraf total • 
              Maksimal 4 paragraf per halaman
            </p>
            <p className="text-yellow-400 text-xs mt-2 flex items-center justify-center gap-2">
              <Shield className="w-3 h-3" />
              Konten ini dilindungi hak cipta Kinetic Family
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Add state for preview mode
  const [isPreview, setIsPreview] = useState(false);

  // If in preview mode, show the preview
  if (isPreview) {
    return <PreviewModal />;
  }

  // Get current page content
  const getCurrentPageContent = () => {
    if (paginationData.pages.length === 0) return contentBlocks;
    
    const currentPageData = paginationData.pages[currentPage - 1];
    return currentPageData ? currentPageData.blocks : [];
  };

  const currentPageBlocks = getCurrentPageContent();
  const currentPageData = paginationData.pages[currentPage - 1];

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
      {/* Canvas Header */}
      <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-cyan-400" />
            Canvas Preview
          </h3>
          
          {/* Page Navigation */}
          {paginationData.totalPages > 1 && (
            <div className="flex items-center gap-4">
              <div className="text-slate-400 text-sm">
                {paginationData.totalParagraphs} paragraf total
              </div>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 text-slate-400 hover:text-white transition-colors duration-300 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <span className="text-slate-300 text-sm font-medium">
                Halaman {currentPage} dari {paginationData.totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(Math.min(paginationData.totalPages, currentPage + 1))}
                disabled={currentPage === paginationData.totalPages}
                className="p-2 text-slate-400 hover:text-white transition-colors duration-300 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Canvas Content */}
      <div className="p-6">
        <div className="relative min-h-[600px] pt-8">
          {/* PDF-style Page */}
          <div className="bg-gradient-to-br from-blue-50/90 via-white/95 to-blue-50/90 backdrop-blur-sm rounded-2xl p-8 border border-blue-200/50 shadow-2xl min-h-[600px] relative mt-8">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-blue-200/30">
              <div className="text-blue-600/60 text-sm font-medium">
                Kinetic Family Resource
              </div>
              <div className="text-blue-600/60 text-sm font-medium">
                Halaman {currentPage} dari {Math.max(paginationData.totalPages, 1)}
              </div>
            </div>

            {/* Cover Image */}
            {coverUrl && currentPage === 1 && (
              <div className="mb-8 rounded-xl overflow-hidden shadow-lg">
                <img 
                  src={coverUrl} 
                  alt={title}
                  className="w-full h-48 object-cover"
                />
              </div>
            )}
            
            {/* Title */}
            {currentPage === 1 && (
              <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
                  {title || 'Judul Outlook'}
                </h1>
              </div>
            )}

            {/* Content Blocks */}
            <div className="space-y-4">
              {currentPageBlocks.map(renderEditableBlock)}
            </div>

            {/* Add Block Button */}
            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  const newBlock = {
                    id: `block_${Date.now()}`,
                    type: 'paragraph' as const,
                    data: { 
                      text: 'Paragraph baru...', 
                      alignment: 'left' as const, 
                      color: '#475569',
                      fontSize: 'medium',
                      fontWeight: 'normal',
                      fontStyle: 'normal',
                      textDecoration: 'none'
                    }
                  };
                  onContentChange([...contentBlocks, newBlock]);
                }}
                className="inline-flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-3 rounded-xl font-medium transition-all duration-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Tambah Konten
              </button>
            </div>

            {/* Page Footer */}
            <div className="absolute bottom-6 left-8 right-8 flex items-center justify-between pt-4 border-t border-blue-200/30">
              <div className="text-blue-600/60 text-xs">
                © 2025 Kinetic Family
              </div>
              <div className="text-blue-600/60 text-xs">
                Page {currentPage}
              </div>
            </div>

            {/* Lock Overlay */}
            {currentPageData?.isLocked && (
              <LockOverlay 
                isVisible={true}
                pageNumber={currentPage}
                totalPages={paginationData.totalPages}
              />
            )}
          </div>

          {/* Page Navigation */}
          {paginationData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-6">
              {/* Page Jump Controls */}
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/50 hover:border-cyan-400/50 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 disabled:opacity-50"
              >
                First
              </button>
              
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 hover:text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {/* Page Indicators */}
              <div className="flex items-center gap-2">
                {Array.from({ length: paginationData.totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg font-medium transition-all duration-300 ${
                      currentPage === pageNum
                        ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-white shadow-lg'
                        : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(Math.min(paginationData.totalPages, currentPage + 1))}
                disabled={currentPage === paginationData.totalPages}
                className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 hover:text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setCurrentPage(paginationData.totalPages)}
                disabled={currentPage === paginationData.totalPages}
                className="bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/50 hover:border-cyan-400/50 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 disabled:opacity-50"
              >
                Last
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CanvasPreview;