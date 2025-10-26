import React from 'react';
import { Calendar, Upload, Lock, Settings } from 'lucide-react';

interface OutlookSettingsCardProps {
  category: 'weekly' | 'daily' | 'research' | 'modules';
  title: string;
  setTitle: (title: string) => void;
  date?: string;
  setDate?: (date: string) => void;
  description?: string;
  setDescription?: (description: string) => void;
  showDescription?: boolean;
  coverUrl: string;
  setCoverUrl: (url: string) => void;
  lockFromPage: number;
  setLockFromPage: (page: number) => void;
  totalPages: number;
}

const OutlookSettingsCard: React.FC<OutlookSettingsCardProps> = ({
  category,
  title,
  setTitle,
  date,
  setDate,
  description,
  setDescription,
  showDescription = true,
  coverUrl,
  setCoverUrl,
  lockFromPage,
  setLockFromPage,
  totalPages
}) => {
  const getCategoryTitle = () => {
    switch (category) {
      case 'weekly': return 'Weekly Outlook';
      case 'daily': return 'Daily Outlook';
      case 'research': return 'Market Research';
      case 'modules': return 'Video Module';
      default: return 'Outlook';
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCoverUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          Pengaturan {getCategoryTitle()}
        </h3>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Judul {getCategoryTitle()} *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
            placeholder={`Masukkan judul ${category}...`}
          />
        </div>

        {/* Description (Optional) */}
        {showDescription && setDescription && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Deskripsi {getCategoryTitle()} (Opsional)
            </label>
            <textarea
              value={description || ''}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none transition-all duration-300"
              placeholder={`Deskripsi singkat ${category} (opsional)...`}
            />
          </div>
        )}

        {/* Date (Daily Outlook only) */}
        {category === 'daily' && setDate && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Tanggal *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Cover Image Upload */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Cover Image
          </label>
          <div className="space-y-3">
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="cover-upload"
              />
              <label
                htmlFor="cover-upload"
                className="flex items-center justify-center gap-3 w-full bg-slate-800/50 border border-slate-600/50 hover:border-cyan-400/50 rounded-lg px-4 py-3 text-slate-300 hover:text-white cursor-pointer transition-all duration-300"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Cover Image</span>
              </label>
            </div>
            
            {/* Cover Preview */}
            {coverUrl && (
              <div className="relative">
                <img 
                  src={coverUrl} 
                  alt="Cover preview"
                  className="w-full h-32 object-cover rounded-lg border border-slate-600/30 shadow-lg"
                />
                <button
                  onClick={() => setCoverUrl('')}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-colors duration-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Lock System */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Kunci Konten Mulai Halaman (3 paragraf per halaman)
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <select
              value={lockFromPage}
              onChange={(e) => setLockFromPage(parseInt(e.target.value))}
              className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
            >
              <option value={0}>Tidak ada lock</option>
              {Array.from({ length: Math.max(totalPages, 5) }, (_, i) => i + 1).map(page => (
                <option key={page} value={page}>
                  Halaman {page} dan seterusnya
                </option>
              ))}
            </select>
          </div>
          <p className="text-slate-500 text-xs mt-1">
            Maksimal 3 paragraf per halaman. Halaman sebelum lock gratis, sisanya butuh upgrade
          </p>
        </div>

        {/* Lock Preview Info */}
        {lockFromPage > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-400 font-medium text-sm">Lock Preview</span>
            </div>
            <div className="text-slate-300 text-xs space-y-1">
              <p>• Halaman 1-{lockFromPage - 1}: <span className="text-green-400">Gratis</span></p>
              <p>• Halaman {lockFromPage}+: <span className="text-yellow-400">Butuh Upgrade</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutlookSettingsCard;