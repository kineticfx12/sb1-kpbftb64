import React, { useState, useEffect } from 'react';
import { MessageSquare, Eye, EyeOff, Trash2, RefreshCw, Clock, CheckCircle, User, Mail } from 'lucide-react';
import { feedbackService, MemberFeedback } from '../../lib/supabase';

const AdminFeedbackManagement: React.FC = () => {
  const [feedback, setFeedback] = useState<MemberFeedback[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<MemberFeedback | null>(null);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    setIsLoading(true);
    const result = await feedbackService.getAllFeedback();
    if (result.success) {
      setFeedback(result.feedback);
    }
    setIsLoading(false);
  };

  const handleStatusChange = async (feedbackId: string, newStatus: 'unread' | 'read') => {
    setIsProcessing(true);
    const result = await feedbackService.updateFeedbackStatus(feedbackId, newStatus);
    
    if (result.success) {
      loadFeedback(); // Reload data
    } else {
      alert('Gagal mengubah status: ' + result.error);
    }
    setIsProcessing(false);
  };

  const handleDelete = async (feedbackId: string, memberName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus feedback dari ${memberName}?`)) return;

    setIsProcessing(true);
    const result = await feedbackService.deleteFeedback(feedbackId);
    
    if (result.success) {
      loadFeedback(); // Reload data
      if (selectedFeedback?.id === feedbackId) {
        setSelectedFeedback(null);
      }
    } else {
      alert('Gagal menghapus feedback: ' + result.error);
    }
    setIsProcessing(false);
  };

  const unreadCount = feedback.filter(f => f.status === 'unread').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-cyan-400" />
            Feedback Management
          </h1>
          <p className="text-slate-400">Kelola masukan dan kritik dari member</p>
        </div>
        <div className="flex items-center gap-4">
          {unreadCount > 0 && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl px-4 py-2">
              <span className="text-red-400 font-bold">{unreadCount} Belum Dibaca</span>
            </div>
          )}
          <button
            onClick={loadFeedback}
            disabled={isLoading}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feedback List */}
        <div className="lg:col-span-2">
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-700/50">
              <h2 className="text-xl font-bold text-white">Daftar Feedback</h2>
            </div>

            {isLoading ? (
              <div className="p-12 text-center">
                <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-400">Loading feedback...</p>
              </div>
            ) : feedback.length === 0 ? (
              <div className="p-12 text-center">
                <MessageSquare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg mb-2">Belum ada feedback</p>
                <p className="text-slate-500">Feedback dari member akan muncul di sini</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-700/30 max-h-96 overflow-y-auto">
                {feedback.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedFeedback(item)}
                    className={`p-6 hover:bg-slate-800/30 transition-colors duration-300 cursor-pointer ${
                      selectedFeedback?.id === item.id ? 'bg-slate-800/50 border-l-4 border-cyan-400' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-white font-bold">{item.member_name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'unread' 
                              ? 'bg-red-500/20 text-red-400' 
                              : 'bg-green-500/20 text-green-400'
                          }`}>
                            {item.status === 'unread' ? 'Belum Dibaca' : 'Sudah Dibaca'}
                          </span>
                        </div>
                        <p className="text-slate-400 text-sm mb-2">{item.member_email}</p>
                        <p className="text-slate-300 text-sm line-clamp-2">
                          {item.message.length > 100 ? `${item.message.substring(0, 100)}...` : item.message}
                        </p>
                        <p className="text-slate-500 text-xs mt-2">
                          {new Date(item.created_at).toLocaleDateString('id-ID', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusChange(item.id, item.status === 'unread' ? 'read' : 'unread');
                          }}
                          disabled={isProcessing}
                          className={`p-2 rounded-lg transition-colors duration-300 ${
                            item.status === 'unread'
                              ? 'text-slate-400 hover:text-green-400 hover:bg-green-500/20'
                              : 'text-slate-400 hover:text-yellow-400 hover:bg-yellow-500/20'
                          }`}
                          title={item.status === 'unread' ? 'Tandai Sudah Dibaca' : 'Tandai Belum Dibaca'}
                        >
                          {item.status === 'unread' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(item.id, item.member_name);
                          }}
                          disabled={isProcessing}
                          className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors duration-300"
                          title="Hapus Feedback"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Feedback Detail */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl">
          <div className="p-6 border-b border-slate-700/50">
            <h2 className="text-xl font-bold text-white">Detail Feedback</h2>
          </div>

          {selectedFeedback ? (
            <div className="p-6">
              {/* Member Info */}
              <div className="bg-slate-800/30 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <User className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-white font-bold">{selectedFeedback.member_name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedFeedback.status === 'unread' 
                      ? 'bg-red-500/20 text-red-400' 
                      : 'bg-green-500/20 text-green-400'
                  }`}>
                    {selectedFeedback.status === 'unread' ? 'Belum Dibaca' : 'Sudah Dibaca'}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">Email:</span>
                    <span className="text-white">{selectedFeedback.member_email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-400">Tanggal:</span>
                    <span className="text-white">
                      {new Date(selectedFeedback.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className="bg-slate-800/30 rounded-xl p-4 mb-6">
                <h4 className="text-white font-medium mb-3">Pesan:</h4>
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedFeedback.message}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => handleStatusChange(selectedFeedback.id, selectedFeedback.status === 'unread' ? 'read' : 'unread')}
                  disabled={isProcessing}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                    selectedFeedback.status === 'unread'
                      ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white'
                      : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-white'
                  }`}
                >
                  {selectedFeedback.status === 'unread' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  {selectedFeedback.status === 'unread' ? 'Tandai Sudah Dibaca' : 'Tandai Belum Dibaca'}
                </button>
                
                <button
                  onClick={() => handleDelete(selectedFeedback.id, selectedFeedback.member_name)}
                  disabled={isProcessing}
                  className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Feedback
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Pilih feedback untuk melihat detail</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminFeedbackManagement;