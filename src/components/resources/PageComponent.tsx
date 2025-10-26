import React from 'react';
import { Page } from '../../utils/paginationUtils';
import LockOverlay from './LockOverlay';
import { BookOpen, X, ZoomIn } from 'lucide-react';

interface PageComponentProps {
  page: Page;
  totalPages: number;
  isActive: boolean;
  memberType?: string;
  pageNumber: number;
}

const PageComponent: React.FC<PageComponentProps> = ({ 
  page, 
  totalPages, 
  isActive,
  memberType = 'regular',
  pageNumber
}) => {
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);

  const renderContentBlock = (block: any) => {
    const alignmentClass = 
      block.data.alignment === 'center' ? 'text-center' :
      block.data.alignment === 'right' ? 'text-right' : 'text-left';

    switch (block.type) {
      case 'heading':
        const HeadingTag = `h${block.data.level || 1}` as keyof JSX.IntrinsicElements;
        const headingSize = 
          block.data.level === 1 ? 'text-2xl md:text-3xl font-black' :
          block.data.level === 2 ? 'text-xl md:text-2xl font-bold' :
          block.data.level === 3 ? 'text-lg md:text-xl font-bold' :
          'text-base md:text-lg font-semibold';
        
        return (
          <HeadingTag 
            key={block.id}
            className={`${headingSize} text-slate-900 mb-4 ${alignmentClass} leading-tight w-full`}
            style={{ color: block.data.color || '#1e293b' }}
          >
            {block.data.text}
          </HeadingTag>
        );

      case 'paragraph':
        return (
          <p 
            key={block.id}
            className={`text-base md:text-lg leading-relaxed mb-4 ${alignmentClass} text-slate-700 w-full max-w-full`}
            style={{ 
              color: block.data.color || '#374151',
              fontSize: block.data.fontSize === 'small' ? '16px' : block.data.fontSize === 'large' ? '20px' : '18px',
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
          <div key={block.id} className={`mb-6 ${alignmentClass} w-full`}>
            {block.data.url && (
              <div 
                className="relative group cursor-pointer w-full max-w-full"
                onClick={() => setSelectedImage(block.data.url)}
              >
                <img
                  src={block.data.url}
                  alt={block.data.alt || 'Content image'}
                  className="w-full h-auto max-h-80 object-contain rounded-xl shadow-lg border border-slate-300 group-hover:scale-105 transition-transform duration-300"
                  style={{ userSelect: 'none', pointerEvents: 'none' }}
                  onDragStart={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                />
                {/* Zoom Indicator */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-xl transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm rounded-full p-3">
                    <ZoomIn className="w-6 h-6 text-white" />
                  </div>
                </div>
                {/* Image watermark */}
                <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm rounded-lg px-3 py-1">
                  <span className="text-white text-xs font-medium">© KF</span>
                </div>
              </div>
            )}
          </div>
        );

      case 'divider':
        return (
          <div key={block.id} className="my-6 w-full">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-400 to-transparent"></div>
          </div>
        );

      case 'list':
        const ListTag = block.data.style === 'ordered' ? 'ol' : 'ul';
        return (
          <ListTag 
            key={block.id}
            className={`text-base md:text-lg leading-relaxed mb-4 ${alignmentClass} ${
              block.data.style === 'ordered' ? 'list-decimal' : 'list-disc'
            } list-inside space-y-1 text-slate-700 w-full max-w-full pl-4`}
            style={{ color: block.data.color || '#374151' }}
          >
            {block.data.items?.map((item, index) => (
              <li key={index} className="pl-2 break-words leading-relaxed">{item}</li>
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
                style={{ userSelect: 'none' }}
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

  // Check if this page should show lock overlay
  const shouldShowLock = page.isLocked && memberType === 'regular';

  return (
    <div 
      className="relative w-full h-full"
      style={{ userSelect: 'none' }}
    >
      {/* Enhanced PDF-style Page Background */}
      <div className="bg-white rounded-2xl p-8 border border-slate-300/50 shadow-2xl min-h-[900px] relative overflow-hidden">
        {/* Watermark */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="h-full w-full flex items-center justify-center">
            <div className="text-slate-400/60 text-6xl font-black rotate-45 select-none">
              KINETIC FAMILY
            </div>
          </div>
        </div>

        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="h-full w-full" style={{
            backgroundImage: `
              linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '30px 30px'
          }} />
        </div>

        {/* Page Header */}
        <div className="relative z-10 flex items-center justify-between mb-8 pb-4 border-b border-slate-500/30">
          <div className="text-slate-600 text-sm font-medium">
            Kinetic Family | Premium Resource
          </div>
          <div className="text-slate-600 text-sm font-medium">
            Halaman {page.pageNumber} dari {totalPages}
          </div>
        </div>

        {/* Page Content */}
        <div className="relative z-10 prose prose-slate max-w-none min-h-[650px] flex flex-col justify-between">
          {page.blocks && page.blocks.length > 0 ? (
            <div className="space-y-4 flex-1 w-full h-full flex flex-col justify-start">
              {page.blocks.map(renderContentBlock)}
              
              {/* Fill remaining space if content is short */}
              <div className="flex-1 min-h-[100px]"></div>
            </div>
          ) : (
            <div className="text-center py-20">
              <BookOpen className="w-20 h-20 text-slate-500 mx-auto mb-6" />
              <p className="text-slate-400 text-sm">Tidak ada konten untuk ditampilkan</p>
            </div>
          )}
        </div>

        {/* Page Footer */}
        <div className="absolute bottom-6 left-8 right-8 flex items-center justify-between pt-4 border-t border-slate-500/30 z-10">
          <div className="text-slate-500 text-xs">
            © 2025 Kinetic Family | Tuban, Jawa Timur, Indonesia
          </div>
          <div className="text-slate-500 text-xs">
            Page {page.pageNumber}
          </div>
        </div>

        {/* Lock Overlay */}
        <LockOverlay 
          isVisible={shouldShowLock}
          pageNumber={page.pageNumber}
          totalPages={totalPages}
        />
      </div>

      {/* Image Popup Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
          style={{ userSelect: 'none' }}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full">
            {/* Close Button */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110 z-10"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Protected Image */}
            <div className="relative">
              <img
                src={selectedImage}
                alt="Enlarged view"
                className="w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-2xl border border-slate-400/30"
                style={{ 
                  userSelect: 'none', 
                  pointerEvents: 'none',
                  WebkitUserSelect: 'none',
                  MozUserSelect: 'none',
                  msUserSelect: 'none'
                }}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              />
              
              {/* Enhanced Protection Overlay */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'transparent',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  MozUserSelect: 'none',
                  msUserSelect: 'none'
                }}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
              
              {/* Large Watermark */}
              <div className="absolute bottom-6 right-6 bg-slate-900/80 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="text-white text-sm font-bold">© 2025 Kinetic Family</span>
              </div>
              
              {/* Corner Protection */}
              <div className="absolute top-4 left-4 bg-slate-900/70 backdrop-blur-sm rounded-lg px-3 py-1">
                <span className="text-white text-xs">Protected Content</span>
              </div>
            </div>
            
            {/* Click Outside Hint */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 text-white/80 text-sm">
              Klik di luar gambar untuk menutup
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageComponent;