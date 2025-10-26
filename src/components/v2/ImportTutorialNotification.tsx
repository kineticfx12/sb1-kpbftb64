import React from 'react';
import { X, BookOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ImportTutorialNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
}

const ImportTutorialNotification: React.FC<ImportTutorialNotificationProps> = ({
  isOpen,
  onClose,
  onProceed,
}) => {
  const navigate = useNavigate();

  const handleViewTutorial = () => {
    onClose();
    localStorage.setItem('activeTab', 'resources');
    window.location.href = '/member-area';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="v2-glass-card max-w-2xl w-full animate-scale-in">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Tutorial Import MT5 Available</h2>
              <p className="text-sm text-slate-600 mt-0.5">Learn how to properly upload XLSX files</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-5">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Tutorial Tersedia
            </h3>
            <p className="text-blue-800 text-sm mb-4">
              Sebelum melakukan import, kami sangat menyarankan untuk membaca tutorial lengkap tentang cara upload file XLSX Journal Dash V2 dengan benar.
            </p>
            <div className="bg-white/70 rounded-lg p-4 border border-blue-200">
              <p className="text-sm font-semibold text-blue-900 mb-1">📘 Tutorial Title:</p>
              <p className="text-base font-bold text-blue-700">CARA UPLOAD JOURNAL DASH V2</p>
              <p className="text-xs text-blue-600 mt-2">Location: Resource Menu → Business Management</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <h4 className="font-semibold text-amber-900 mb-2 text-sm">⚠️ Important Notes:</h4>
            <ul className="text-sm text-amber-800 space-y-1.5 ml-4 list-disc">
              <li>File XLSX harus dalam format yang benar</li>
              <li>Maksimal ukuran file: 1MB</li>
              <li className="font-semibold">Sebelum upload, pastikan telah menghapus sheet <span className="text-amber-900">"Deals"</span>, <span className="text-amber-900">"Orders"</span>, dan <span className="text-amber-900">"Grafik Stat"</span> dari file MT5</li>
              <li className="font-semibold">Hanya sisakan sheet <span className="text-amber-900">"Positions"</span> saja, sesuai dengan contoh di tutorial</li>
              <li>Pastikan data sudah sesuai dengan template yang diajarkan</li>
              <li>Tutorial akan memandu Anda step-by-step</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300 rounded-xl p-5 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <span className="text-white text-lg font-bold">📊</span>
                </div>
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-orange-900 mb-2 text-base flex items-center gap-2">
                  <span className="inline-block animate-pulse">⚠️</span>
                  PENTING: Perhitungan PIPS
                </h4>
                <div className="bg-white/80 rounded-lg p-3 border border-orange-200">
                  <p className="text-sm font-semibold text-orange-900 mb-2">
                    Untuk saat ini, perhitungan PIPS hanya dihitung dari hasil trading:
                  </p>
                  <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-md p-2 border border-orange-300">
                    <span className="text-2xl">🏆</span>
                    <span className="text-lg font-bold text-orange-700">XAUUSD (Gold) SAJA</span>
                  </div>
                  <p className="text-xs text-orange-700 mt-2 font-medium">
                    ❌ Symbol selain XAUUSD tidak akan dihitung dalam statistik PIPS
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleViewTutorial}
              className="v2-btn v2-btn-primary flex items-center justify-center gap-2 flex-1"
            >
              <BookOpen className="w-4 h-4" />
              Buka Tutorial
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onProceed}
              className="v2-btn v2-btn-secondary flex-1"
            >
              Saya Sudah Paham, Lanjut Import
            </button>
          </div>

          <p className="text-xs text-center text-slate-500">
            💡 Tip: Membaca tutorial akan membantu Anda menghindari error saat import data
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportTutorialNotification;
