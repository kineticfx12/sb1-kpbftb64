import React, { useState } from 'react';
import { MessageSquare, Send, User, Mail, FileText, CheckCircle } from 'lucide-react';
import { feedbackService, Member } from '../../lib/supabase';

interface MemberFeedbackProps {
  memberData: Member;
}

const MemberFeedback: React.FC<MemberFeedbackProps> = ({ memberData }) => {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      alert('Pesan masukan wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await feedbackService.createFeedback(
        memberData.id,
        memberData.full_name || memberData.email,
        memberData.email,
        message.trim()
      );

      if (result.success) {
        setMessage('');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 5000);
      } else {
        alert('Gagal mengirim masukan: ' + result.error);
      }
    } catch (error) {
      alert('Terjadi kesalahan saat mengirim masukan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-500/30">
          <MessageSquare className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">Masukan & Kritik</h1>
        <p className="text-slate-400 text-lg">Berikan masukan atau kritik untuk membantu kami meningkatkan layanan</p>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="bg-green-500/20 border border-green-500/50 rounded-2xl p-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-8 h-8 text-green-400" />
            <div>
              <h3 className="text-xl font-bold text-green-400">Masukan Berhasil Dikirim!</h3>
              <p className="text-green-300">Terima kasih atas masukan Anda. Tim kami akan meninjau dan merespons segera.</p>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Form */}
      <div className="max-w-3xl mx-auto">
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Member Info (Read-only) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Nama
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    value={memberData.full_name || memberData.email}
                    readOnly
                    className="w-full bg-slate-800/30 border border-slate-600/30 rounded-xl pl-12 pr-4 py-3 text-slate-300 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="email"
                    value={memberData.email}
                    readOnly
                    className="w-full bg-slate-800/30 border border-slate-600/30 rounded-xl pl-12 pr-4 py-3 text-slate-300 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Pesan Masukan / Kritik *
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={8}
                  placeholder="Tuliskan masukan, kritik, atau saran Anda untuk membantu kami meningkatkan layanan Kinetic Family..."
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none transition-all duration-300"
                  required
                />
              </div>
              <p className="text-slate-500 text-sm mt-2">
                Minimal 10 karakter. Masukan Anda akan diteruskan langsung ke tim management.
              </p>
            </div>

            {/* Submit Button */}
            <div className="text-center">
              <button
                type="submit"
                disabled={isSubmitting || message.trim().length < 10}
                className="flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white px-12 py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Mengirim...
                  </>
                ) : (
                  <>
                    <Send className="w-6 h-6" />
                    Kirim Masukan
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Info Section */}
      <div className="max-w-3xl mx-auto">
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-white mb-6 text-center">Mengapa Masukan Anda Penting?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-white font-bold mb-2">Peningkatan Layanan</h4>
              <p className="text-slate-400 text-sm">Masukan Anda membantu kami meningkatkan kualitas layanan dan fitur platform</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <User className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-white font-bold mb-2">Pengalaman Member</h4>
              <p className="text-slate-400 text-sm">Kami mendengarkan setiap feedback untuk memberikan pengalaman terbaik</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-white font-bold mb-2">Respon Cepat</h4>
              <p className="text-slate-400 text-sm">Tim kami akan merespons masukan Anda dalam 1x24 jam</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberFeedback;