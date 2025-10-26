import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Shield, Scale, Info, ExternalLink } from 'lucide-react';

interface DisclaimerPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const DisclaimerPopup: React.FC<DisclaimerPopupProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-br from-slate-900/98 via-slate-800/95 to-slate-900/98 backdrop-blur-xl border border-slate-600/50 rounded-2xl sm:rounded-3xl w-full max-w-lg sm:max-w-2xl max-h-[95vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-900/95 to-slate-800/95 backdrop-blur-xl border-b border-slate-700/50 p-4 sm:p-6 rounded-t-2xl sm:rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">Penting! Disclaimer & Pemberitahuan</h2>
                <p className="text-xs sm:text-sm text-yellow-400">Harap baca dengan seksama</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-300"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-6">
          {/* Hukum Indonesia */}
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 sm:p-5">
            <div className="flex items-start gap-3 mb-3">
              <Scale className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base sm:text-lg font-bold text-red-400 mb-2">Informasi Hukum & Investasi</h3>
                <div className="text-sm sm:text-base text-red-300 space-y-2 leading-relaxed">
                  <p>
                    Trading forex dan investasi mengandung risiko tinggi. Pastikan Anda memahami semua risiko 
                    yang terlibat sebelum memulai trading. Kinetic Family tidak bertanggung jawab atas 
                    kerugian yang mungkin timbul dari aktivitas trading Anda.
                  </p>
                  <p>
                    
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Layanan Kinetic Family */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 sm:p-5">
            <div className="flex items-start gap-3 mb-3">
              <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base sm:text-lg font-bold text-blue-400 mb-2">Layanan Kinetic Family</h3>
                <div className="text-sm sm:text-base text-blue-300 space-y-2 leading-relaxed">
                  <p>
                    <strong>Kinetic Family Website</strong> HANYA menyediakan layanan <strong>Journal Trading Manual</strong> 
                    untuk mencatat dan menganalisis performa trading Anda.
                  </p>
                  <p>
                    Kami <strong>TIDAK</strong> menyediakan layanan trading, broker, atau platform trading. 
                    Kami hanya menyediakan tools untuk journaling dan edukasi trading.
                  </p>
                  <p>
                    Semua aktivitas trading dilakukan melalui broker pilihan Anda sendiri dan di luar 
                    tanggung jawab Kinetic Family.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Warning */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 sm:p-5">
            <div className="flex items-start gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base sm:text-lg font-bold text-yellow-400 mb-2">Peringatan Risiko Trading</h3>
                <div className="text-sm sm:text-base text-yellow-300 space-y-2 leading-relaxed">
                  <p>
                    <strong>TRADING FOREX DAN KOMODITAS MENGANDUNG RISIKO TINGGI</strong> dan dapat 
                    menyebabkan kerugian yang melebihi modal awal Anda.
                  </p>
                  <p>
                    Pastikan Anda memahami risiko yang terlibat dan hanya trading dengan dana yang 
                    Anda mampu untuk kehilangan.
                  </p>
                  <p>
                    Performa masa lalu tidak menjamin hasil di masa depan. Selalu lakukan riset 
                    dan pertimbangan matang sebelum trading.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Not Financial Advice */}
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 sm:p-5">
            <div className="flex items-start gap-3 mb-3">
              <Info className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base sm:text-lg font-bold text-purple-400 mb-2">Bukan Nasihat Keuangan</h3>
                <div className="text-sm sm:text-base text-purple-300 space-y-2 leading-relaxed">
                  <p>
                    <strong>"THIS IS NOT A FINANCIAL ADVICE"</strong> - Semua konten, analisis, dan 
                    informasi yang disediakan Kinetic Family adalah untuk tujuan <strong>EDUKASI</strong> saja.
                  </p>
                  <p>
                    Kami <strong>TIDAK</strong> memberikan nasihat investasi atau rekomendasi trading. 
                    Semua keputusan trading adalah tanggung jawab Anda sepenuhnya.
                  </p>
                  <p>
                    Konsultasikan dengan penasihat keuangan berlisensi sebelum membuat keputusan 
                    investasi atau trading.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Compliance */}
          <div className="bg-slate-700/30 border border-slate-600/50 rounded-xl p-4 sm:p-5">
            <div className="text-center">
              <h4 className="text-sm sm:text-base font-bold text-white mb-3">Kepatuhan Hukum & Pajak</h4>
              <div className="text-xs sm:text-sm text-slate-300 space-y-2 leading-relaxed">
                <p>
                  Dengan menggunakan layanan Kinetic Family, Anda menyatakan bahwa Anda memahami 
                  dan mematuhi semua hukum, regulasi, dan kewajiban pajak yang berlaku di wilayah Anda 
                  terkait trading dengan broker internasional.
                </p>
                <p>
                  Kinetic Family tidak bertanggung jawab atas pelanggaran hukum, regulasi, atau 
                  kewajiban pajak yang dilakukan oleh pengguna. Konsultasikan dengan ahli hukum 
                  dan pajak jika diperlukan.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white font-bold py-3 sm:py-4 px-6 rounded-xl transition-all duration-300 hover:scale-105 text-sm sm:text-base"
            >
              Saya Mengerti & Setuju
            </button>
            <a
              href="https://www.ojk.go.id"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 sm:py-4 px-6 rounded-xl transition-all duration-300 text-sm sm:text-base"
            >
              <ExternalLink className="w-4 h-4" />
              Info OJK
            </a>
          </div>

          {/* Footer */}
          <div className="text-center pt-4 border-t border-slate-700/50">
            <p className="text-xs text-slate-500">
              © 2025 Kinetic Family | Disclaimer ini wajib dibaca dan dipahami
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerPopup;