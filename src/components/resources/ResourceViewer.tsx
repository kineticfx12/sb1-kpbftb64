import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, Clock, Shield, BookOpen, FileText } from 'lucide-react';
import { WeeklyOutlook, DailyOutlook, MarketResearch, Module } from '../../lib/supabase';
import { paginationUtils, PaginationResult } from '../../utils/paginationUtils';
import PageComponent from './PageComponent';

interface ResourceViewerProps {
  resource: WeeklyOutlook | DailyOutlook | MarketResearch | Module;
  onBack: () => void;
  category: 'weekly' | 'daily' | 'research' | 'modules';
  memberType?: 'regular' | 'pro' | 'advance' | 'priority' | 'admin';
}

const ResourceViewer: React.FC<ResourceViewerProps> = ({ 
  resource, 
  onBack, 
  category,
  memberType = 'regular'
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationData, setPaginationData] = useState<PaginationResult>({ pages: [], totalPages: 0, totalParagraphs: 0 });
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Enhanced protection against copying/downloading
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleSelectStart = (e: Event) => e.preventDefault();
    const handleDragStart = (e: DragEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && (e.key === 's' || e.key === 'a' || e.key === 'c' || e.key === 'v' || e.key === 'p')) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.shiftKey && e.key === 'J') ||
        (e.ctrlKey && e.key === 'u')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Parse content and create pagination with lock system
  useEffect(() => {
    let contentBlocks: any[] = [];
    let lockFromPage = 0;
    
    if ('content' in resource) {
      try {
        const parsed = JSON.parse(resource.content);
        contentBlocks = Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        contentBlocks = [];
      }
      lockFromPage = resource.lock_from_page || 0;
    } else if ('description' in resource) {
      // For modules, create simple content from description
      contentBlocks = [
        {
          id: 'module-title',
          type: 'heading',
          data: { text: resource.title, level: 1, alignment: 'center', color: '#f1f5f9' }
        },
        {
          id: 'module-desc',
          type: 'paragraph',
          data: { text: resource.description, alignment: 'left', color: '#e2e8f0' }
        }
      ];
      lockFromPage = resource.lock_from_page || 0;
    }

    // Apply pagination
    const pagination = paginationUtils.paginateContent(contentBlocks, lockFromPage, memberType);
    setPaginationData(pagination);
    
    // Reset to page 1 if current page exceeds total pages
    if (currentPage > pagination.totalPages && pagination.totalPages > 0) {
      setCurrentPage(1);
    }
  }, [resource, memberType]);

  // Navigation functions with smooth transitions
  const goToPage = (pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= paginationData.totalPages && pageNumber !== currentPage) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPage(pageNumber);
        setIsTransitioning(false);
      }, 150);
    }
  };

  const nextPage = () => {
    if (currentPage < paginationData.totalPages) {
      goToPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        prevPage();
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextPage();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [currentPage, paginationData.totalPages]);

  // Get display date
  const getDisplayDate = () => {
    if ('date' in resource) {
      return new Date(resource.date).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else {
      return new Date(resource.created_at).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  };

  const readingTime = paginationUtils.calculateReadingTime(
    paginationUtils.parseContentBlocks('content' in resource ? resource.content : '[]')
  );

  // Get current page data
  const currentPageData = paginationData.pages[currentPage - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Enhanced Header */}
      <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-all duration-300 hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline font-medium">Kembali ke Resource Menu</span>
            </button>
            
            <div className="flex items-center gap-4 sm:gap-6">
              {/* Resource Info */}
              <div className="hidden md:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 bg-slate-800/50 rounded-full px-3 py-1">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span className="text-slate-300">{readingTime} min read</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-800/50 rounded-full px-3 py-1">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span className="text-slate-300">{paginationData.totalPages} halaman</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full px-4 py-2 border border-cyan-400/30">
                <Shield className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-400 text-sm font-medium">Protected Content</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {/* Document Header */}
        <div className="text-center mb-6">
          {/* Cover Image */}
          {resource.cover_url && (
            <div className="mb-6 rounded-2xl overflow-hidden shadow-xl border border-blue-200/20">
              <img 
                src={resource.cover_url} 
                alt={resource.title}
                className="w-full h-48 sm:h-56 object-cover"
                style={{ userSelect: 'none', pointerEvents: 'none' }}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              />
            </div>
          )}
          
          {/* Title and Meta */}
          <div className="bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-600/30 shadow-xl mb-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-4 leading-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              {resource.title}
            </h1>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-slate-300">
              <div className="flex items-center gap-3 bg-slate-700/50 rounded-full px-4 py-2">
                <Eye className="w-5 h-5 text-cyan-400" />
                <span className="font-medium">{getDisplayDate()}</span>
              </div>
              <div className="hidden sm:block w-px h-6 bg-slate-500"></div>
              <div className="flex items-center gap-3 bg-slate-700/50 rounded-full px-4 py-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                <span>Kinetic Family Research</span>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content Container with Horizontal Slide Animation */}
        <div className="relative mb-6 overflow-hidden rounded-2xl" style={{ minHeight: '800px' }}>
          <div 
            className={`transition-all duration-500 ease-in-out ${isTransitioning ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}
          >
            {currentPageData ? (
              <PageComponent
                page={currentPageData}
                totalPages={paginationData.totalPages}
                isActive={true}
                memberType={memberType}
                pageNumber={currentPage}
              />
            ) : (
              // Fallback for missing page data
              <div className="bg-gradient-to-br from-slate-800/90 via-slate-700/80 to-slate-800/90 backdrop-blur-xl rounded-2xl p-6 border border-slate-600/30 shadow-xl h-full min-h-[800px] flex items-center justify-center">
                <div className="text-center">
                  <BookOpen className="w-20 h-20 text-slate-500 mx-auto mb-6" />
                  <p className="text-slate-300 text-lg mb-4">Halaman {currentPage} tidak ditemukan</p>
                  <p className="text-slate-400 text-sm mb-6">Kembali ke halaman 1</p>
                  <button
                    onClick={() => setCurrentPage(1)}
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-8 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
                  >
                    Kembali ke Halaman 1
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Navigation */}
        {paginationData.totalPages > 1 && (
          <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-sm">Progress</span>
                <span className="text-slate-300 text-sm font-medium">
                  Halaman {currentPage} dari {paginationData.totalPages}
                </span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div 
                  className="h-2 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${(currentPage / paginationData.totalPages) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button
                onClick={prevPage}
                disabled={currentPage === 1}
                className="flex items-center gap-3 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/50 hover:border-cyan-400/50 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Previous</span>
              </button>

              <button
                onClick={nextPage}
                disabled={currentPage === paginationData.totalPages}
                className="flex items-center gap-3 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600/50 hover:border-cyan-400/50 text-slate-300 hover:text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <span>Next</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Enhanced Page Info */}
        <div className="text-center mt-8">
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/30">
            <p className="text-slate-400 text-sm">
              Estimasi baca: {readingTime} menit • 
              {paginationData.totalParagraphs} paragraf total • 
              Maksimal 4 paragraf per halaman
            </p>
            {memberType === 'regular' && (
              <p className="text-yellow-400 text-xs mt-2 flex items-center justify-center gap-2">
                <Shield className="w-3 h-3" />
                Upgrade ke Pro Member untuk akses unlimited semua halaman
              </p>
            )}
          </div>
        </div>

        {/* Enhanced Protection Notice */}
        <div className="mt-6 bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-xl p-4">
          <div className="flex items-center gap-3 text-slate-400 text-sm">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span>Konten ini dilindungi hak cipta Kinetic Family dan tidak dapat diunduh atau disalin</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceViewer;