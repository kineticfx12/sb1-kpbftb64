import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Plus, Eye, Play, X, ExternalLink, CreditCard as Edit } from 'lucide-react';
import { resourceService, Module } from '../../lib/supabase';

interface ModuleEditorProps {
  onBack: () => void;
}

const ModuleEditor: React.FC<ModuleEditorProps> = ({ onBack }) => {
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const [lockFromPage, setLockFromPage] = useState(0);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    setIsLoading(true);
    const result = await resourceService.getAllModules();
    if (result.success) {
      setModules(result.data);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!title.trim() || !videoUrl.trim()) {
      alert('Semua field wajib diisi!');
      return;
    }

    // Validate YouTube URL
    if (!videoUrl.includes('youtube.com') && !videoUrl.includes('youtu.be')) {
      alert('URL video harus dari YouTube!');
      return;
    }

    setIsSubmitting(true);
    try {
      let result;
      if (editingModule) {
        result = await resourceService.updateModule(
          editingModule.id,
          title,
          description,
          videoUrl,
          undefined,
          lockFromPage
        );
      } else {
        result = await resourceService.createModule(
          title,
          description,
          videoUrl,
          undefined,
          lockFromPage
        );
      }

      if (result.success) {
        await loadModules();
        resetForm();
        alert(editingModule ? 'Module berhasil diupdate!' : 'Module berhasil dibuat!');
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      alert('Terjadi kesalahan: ' + (error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (module: Module) => {
    setEditingModule(module);
    setTitle(module.title);
    setDescription(module.description);
    setVideoUrl(module.video_url);
    setLockFromPage(module.lock_from_page || 0);
    setShowEditor(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus "${title}"?`)) return;

    setIsSubmitting(true);
    const result = await resourceService.deleteModule(id);
    if (result.success) {
      await loadModules();
      alert('Module berhasil dihapus!');
    } else {
      alert('Error: ' + result.error);
    }
    setIsSubmitting(false);
  };

  const handleToggleVisibility = async (id: string, currentStatus: boolean) => {
    setIsSubmitting(true);
    const result = await resourceService.toggleModuleVisibility(id, !currentStatus);
    if (result.success) {
      await loadModules();
      alert(`Module berhasil ${!currentStatus ? 'dipublish' : 'disembunyikan'}!`);
    } else {
      alert('Error: ' + result.error);
    }
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setShowEditor(false);
    setEditingModule(null);
    setTitle('');
    setDescription('');
    setVideoUrl('');
    setLockFromPage(0);
  };

  // Convert YouTube URL to embed format
  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtube.com/embed/')) {
      return url;
    }
    return url;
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
                {editingModule ? 'Edit Video Module' : 'Buat Video Module Baru'}
              </h1>
              <p className="text-slate-400">Editor untuk modul pembelajaran video</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleSave}
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-red-400 to-red-500 hover:from-red-300 hover:to-red-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {isSubmitting ? 'Menyimpan...' : 'Simpan Module'}
            </button>
          </div>
        </div>

        {/* Editor Form */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Panel */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white mb-6">Detail Module</h3>
              
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Judul Module *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  placeholder="Modul 1: Dasar-dasar Trading"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Deskripsi Module *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none transition-all duration-300"
                  placeholder="Deskripsi singkat tentang apa yang akan dipelajari di module ini..."
                />
              </div>

              {/* Video URL */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  YouTube Video URL *
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <p className="text-slate-500 text-xs mt-1">
                  Masukkan URL YouTube video (watch atau embed format)
                </p>
              </div>

              {/* Lock System */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Kunci Konten Mulai Halaman
                </label>
                <select
                  value={lockFromPage}
                  onChange={(e) => setLockFromPage(parseInt(e.target.value))}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                >
                  <option value={0}>Tidak ada lock</option>
                  {Array.from({ length: 5 }, (_, i) => i + 1).map(page => (
                    <option key={page} value={page}>
                      Halaman {page} dan seterusnya
                    </option>
                  ))}
                </select>
                <p className="text-slate-500 text-xs mt-1">
                  Halaman sebelum lock gratis, sisanya butuh upgrade
                </p>
              </div>
            </div>

            {/* Video Preview */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white">Preview Video</h3>
              
              {videoUrl ? (
                <div className="aspect-video bg-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <iframe
                    src={getEmbedUrl(videoUrl)}
                    title={title || 'Video Preview'}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video bg-slate-800/50 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-600/50">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400">Masukkan URL YouTube untuk preview</p>
                  </div>
                </div>
              )}

              {/* Module Info Preview */}
              {title && description && (
                <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-600/30">
                  <h4 className="text-white font-bold mb-2">{title}</h4>
                  <p className="text-slate-300 text-sm leading-relaxed">{description}</p>
                </div>
              )}
            </div>
          </div>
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
              <Play className="w-8 h-8 text-red-400" />
              Video Module Manager
            </h1>
            <p className="text-slate-400">Kelola modul pembelajaran video untuk member</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowEditor(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-red-400 to-red-500 hover:from-red-300 hover:to-red-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          Buat Video Module
        </button>
      </div>

      {/* Module List */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">Daftar Video Modules</h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Loading modules...</p>
          </div>
        ) : modules.length === 0 ? (
          <div className="p-12 text-center">
            <Play className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">Belum ada video module</p>
            <p className="text-slate-500">Klik "Buat Video Module" untuk membuat konten pertama</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {modules.map((module) => (
              <div key={module.id} className="p-6 hover:bg-slate-800/30 transition-colors duration-300">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-16 h-16 bg-red-500/20 rounded-lg flex items-center justify-center">
                        <Play className="w-8 h-8 text-red-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{module.title}</h3>
                        <p className="text-slate-400 text-sm mt-1">{module.description}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                          <span>Dibuat: {new Date(module.created_at).toLocaleDateString('id-ID')}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            module.is_published 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {module.is_published ? 'Published' : 'Hidden'}
                          </span>
                          <a 
                            href={module.video_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Lihat Video
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleToggleVisibility(module.id, module.is_published)}
                      disabled={isSubmitting}
                      className={`p-2 rounded-lg transition-colors duration-300 ${
                        module.is_published
                          ? 'text-slate-400 hover:text-yellow-400 hover:bg-yellow-500/20'
                          : 'text-slate-400 hover:text-green-400 hover:bg-green-500/20'
                      }`}
                      title={module.is_published ? 'Hide from Member Area' : 'Show in Member Area'}
                    >
                      {module.is_published ? (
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
                      onClick={() => handleEdit(module)}
                      disabled={isSubmitting}
                      className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors duration-300"
                      title="Edit Module"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(module.id, module.title)}
                      disabled={isSubmitting}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors duration-300"
                      title="Delete Module"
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

export default ModuleEditor;