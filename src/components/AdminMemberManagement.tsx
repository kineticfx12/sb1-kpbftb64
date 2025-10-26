import React, { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Trash2, RefreshCw, Clock, CheckCircle, Search, Filter, Crown, Star, Zap, Shield } from 'lucide-react';
import { authService, Member, supabase } from '../lib/supabase';

const AdminMemberManagement: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'active' | 'inactive' | 'pending'>('all');
  const [approvalModal, setApprovalModal] = useState<{
    isOpen: boolean;
    memberId: string;
    memberEmail: string;
    action: 'approve' | 'reject';
  }>({
    isOpen: false,
    memberId: '',
    memberEmail: '',
    action: 'approve'
  });
  const [suspendModal, setSuspendModal] = useState<{
    isOpen: boolean;
    memberId: string;
    memberEmail: string;
  }>({
    isOpen: false,
    memberId: '',
    memberEmail: ''
  });
  const [suspendReason, setSuspendReason] = useState('');
  const [editMemberModal, setEditMemberModal] = useState<{
    isOpen: boolean;
    memberId: string;
    memberEmail: string;
    currentType: string;
  }>({
    isOpen: false,
    memberId: '',
    memberEmail: '',
    currentType: ''
  });
  const [newMemberType, setNewMemberType] = useState('');
  const [membershipDuration, setMembershipDuration] = useState<number | null>(30);
  const [isLifetimeMembership, setIsLifetimeMembership] = useState(false);
  const [customDuration, setCustomDuration] = useState<string>('');

  // Load members data
  useEffect(() => {
    loadMembers();
  }, []);

  // Filter members based on search and filter
  useEffect(() => {
    let filtered = [...members];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(member => 
        member.email.toLowerCase().includes(query) ||
        (member.full_name && member.full_name.toLowerCase().includes(query))
      );
    }

    // Apply status filter
    switch (filterType) {
      case 'active':
        filtered = filtered.filter(member => member.is_active && !(member as any).is_suspended);
        break;
      case 'inactive':
        filtered = filtered.filter(member => !member.is_active);
        break;
      case 'pending':
        filtered = filtered.filter(member => !member.is_active);
        break;
    }

    setFilteredMembers(filtered);
  }, [members, searchQuery, filterType]);

  const loadMembers = async () => {
    setIsLoading(true);
    const result = await authService.getAllMembers();
    if (result.success && result.members) {
      setMembers(result.members);
      setFilteredMembers(result.members);
    } else {
      console.error('Error loading members:', result.error);
    }
    setIsLoading(false);
  };

  // Toggle member status (active/inactive)
  const toggleMemberStatus = async (memberId: string, currentStatus: boolean) => {
    setIsProcessing(true);
    const result = await authService.updateMemberStatus(memberId, !currentStatus);
    
    if (result.success) {
      loadMembers(); // Reload data
    } else {
      alert('Gagal mengubah status member: ' + result.error);
    }
    setIsProcessing(false);
  };

  // Handle approve/reject member
  const handleMemberAction = (memberId: string, memberEmail: string, action: 'approve' | 'reject') => {
    setApprovalModal({
      isOpen: true,
      memberId,
      memberEmail,
      action
    });
  };

  // Confirm approve/reject member
  const confirmMemberAction = async () => {
    setIsProcessing(true);
    
    if (approvalModal.action === 'approve') {
      const result = await authService.updateMemberStatus(approvalModal.memberId, true);
      if (result.success) {
        alert('Member berhasil disetujui!');
        loadMembers();
      } else {
        alert('Gagal menyetujui member: ' + result.error);
      }
    } else {
      const result = await authService.rejectMember(approvalModal.memberId);
      if (result.success) {
        alert('Member berhasil ditolak dan dihapus dari sistem!');
        loadMembers();
      } else {
        alert('Gagal menolak member: ' + result.error);
      }
    }
    
    setApprovalModal({ isOpen: false, memberId: '', memberEmail: '', action: 'approve' });
    setIsProcessing(false);
  };

  // Handle delete member
  const handleDeleteMember = async (memberId: string, memberEmail: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus member ${memberEmail}? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }
    
    setIsProcessing(true);
    const result = await authService.deleteMember(memberId);
    
    if (result.success) {
      alert('Member berhasil dihapus!');
      loadMembers();
    } else {
      alert('Gagal menghapus member: ' + result.error);
    }
    setIsProcessing(false);
  };

  // Handle suspend member
  const handleSuspendMember = (memberId: string, memberEmail: string) => {
    setSuspendModal({
      isOpen: true,
      memberId,
      memberEmail
    });
  };

  // Handle unsuspend member
  const handleUnsuspendMember = async (memberId: string, memberEmail: string) => {
    if (!confirm(`Are you sure you want to unsuspend ${memberEmail}?`)) return;
    
    setIsProcessing(true);
    const result = await authService.unsuspendMember(memberId);
    
    if (result.success) {
      alert('Member berhasil di-unsuspend!');
      loadMembers();
    } else {
      alert('Gagal unsuspend member: ' + result.error);
    }
    setIsProcessing(false);
  };

  // Confirm suspend member
  const confirmSuspendMember = async () => {
    if (!suspendReason.trim()) {
      alert('Alasan suspend wajib diisi!');
      return;
    }
    
    setIsProcessing(true);
    const result = await authService.suspendMember(suspendModal.memberId, suspendReason);
    
    if (result.success) {
      alert('Member berhasil di-suspend!');
      loadMembers();
      setSuspendModal({ isOpen: false, memberId: '', memberEmail: '' });
      setSuspendReason('');
    } else {
      alert('Gagal suspend member: ' + result.error);
    }
    setIsProcessing(false);
  };

  // Handle edit member type
  const handleEditMemberType = (memberId: string, memberEmail: string, currentType: string) => {
    setEditMemberModal({
      isOpen: true,
      memberId,
      memberEmail,
      currentType
    });
    setNewMemberType(currentType);
  };

  // Update member type
  const updateMemberType = async () => {
    if (!newMemberType) {
      alert('Please select a member type!');
      return;
    }

    setIsProcessing(true);
    try {
      const durationToUse = isLifetimeMembership ? null : membershipDuration;

      const result = await authService.updateMemberTypeWithExpiration(
        editMemberModal.memberId,
        newMemberType,
        durationToUse,
        'admin'
      );

      if (!result.success) {
        throw new Error(result.error);
      }

      const message = isLifetimeMembership
        ? 'Member type updated to lifetime membership successfully!'
        : `Member type updated successfully! Expires in ${durationToUse} days.`;
      alert(message);
      loadMembers();
      setEditMemberModal({ isOpen: false, memberId: '', memberEmail: '', currentType: '' });
      setNewMemberType('');
      setMembershipDuration(30);
      setIsLifetimeMembership(false);
      setCustomDuration('');
    } catch (error) {
      alert('Failed to update member type: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Calculate expiration date preview
  const getExpirationPreview = () => {
    if (isLifetimeMembership || newMemberType === 'regular' || newMemberType === 'admin') {
      return 'Lifetime / No Expiration';
    }
    if (!membershipDuration) return 'Not set';
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + membershipDuration);
    return expirationDate.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get days remaining for a member
  const getDaysRemaining = (expiresAt: string | null | undefined) => {
    if (!expiresAt) return null;
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  // Get expiration status badge
  const getExpirationStatus = (member: Member) => {
    if (member.member_type === 'regular' || member.member_type === 'admin') {
      return null;
    }
    if (!member.membership_expires_at) {
      return <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">Lifetime</span>;
    }
    const daysRemaining = getDaysRemaining(member.membership_expires_at);
    if (daysRemaining === null) return null;
    if (daysRemaining === 0) {
      return <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">Expired</span>;
    }
    if (daysRemaining <= 7) {
      return <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">{daysRemaining} days left</span>;
    }
    return <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30">{daysRemaining} days left</span>;
  };

  // Get member type display info
  const getMemberTypeDisplay = (memberType: string) => {
    switch (memberType) {
      case 'admin':
        return { icon: Shield, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-500/20', textColor: 'text-purple-400' };
      case 'priority':
        return { icon: Crown, color: 'from-amber-400 to-amber-500', bgColor: 'bg-amber-500/20', textColor: 'text-amber-400' };
      case 'advance':
        return { icon: Zap, color: 'from-sky-500 to-sky-600', bgColor: 'bg-sky-500/20', textColor: 'text-sky-400' };
      case 'pro':
        return { icon: Star, color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-500/20', textColor: 'text-emerald-400' };
      default:
        return { icon: Users, color: 'from-slate-500 to-slate-600', bgColor: 'bg-slate-500/20', textColor: 'text-slate-400' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 flex items-center gap-4">
            <Users className="w-10 h-10 text-cyan-400" />
            Member Management
          </h1>
          <p className="text-slate-400 text-lg">Kelola dan monitor semua member yang terdaftar di sistem</p>
        </div>
        <button
          onClick={loadMembers}
          disabled={isLoading}
          className="flex items-center gap-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-8 py-4 rounded-2xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 disabled:opacity-50"
        >
          <RefreshCw className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Enhanced Search and Filter */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-slate-600/40 rounded-3xl p-8 hover:border-cyan-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/20">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Search Bar */}
          <div className="flex-1">
            <label className="block text-sm font-bold text-slate-300 mb-3">
              Cari Member (Email atau Telegram)
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-6 h-6" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan email atau telegram username..."
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-2xl pl-14 pr-6 py-4 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300 text-lg"
              />
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="md:w-64">
            <label className="block text-sm font-bold text-slate-300 mb-3">
              Filter Status
            </label>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-6 h-6" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-2xl pl-14 pr-6 py-4 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300 text-lg appearance-none"
              >
                <option value="all">Semua Member</option>
                <option value="active">Member Aktif</option>
                <option value="inactive">Member Nonaktif</option>
                <option value="pending">Pending Approval</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Results Info */}
        <div className="mt-6 flex items-center justify-between">
          <div className="text-slate-400 text-sm">
            Menampilkan {filteredMembers.length} dari {members.length} member
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors duration-300"
            >
              Clear Search
            </button>
          )}
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-slate-600/40 rounded-3xl overflow-hidden hover:border-cyan-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/20">
        <div className="p-8 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Users className="w-8 h-8 text-cyan-400" />
              <h2 className="text-2xl font-black text-white">Registered Members</h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-slate-400 text-lg font-medium">
                Total: {members.length} members
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 rounded-full px-4 py-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm font-bold">Live Data</span>
              </div>
            </div>
          </div>
        </div>
        
        {isLoading ? (
          <div className="p-16 text-center">
            <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-slate-400 text-lg">Loading members data...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="p-16 text-center">
            <Users className="w-20 h-20 text-slate-600 mx-auto mb-6" />
            <p className="text-slate-400 text-xl mb-3">
              {searchQuery ? 'Tidak ada member yang cocok dengan pencarian' : 'Belum ada member terdaftar'}
            </p>
            <p className="text-slate-500">Member baru akan muncul di sini setelah registrasi</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-800/60">
                <tr>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Email</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Telegram</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Member Type</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Expiration</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Registration</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Last Login</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Status</th>
                  <th className="text-left p-6 text-slate-300 font-bold text-base">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member, index) => {
                  const typeDisplay = getMemberTypeDisplay(member.member_type);
                  const TypeIcon = typeDisplay.icon;
                  
                  return (
                    <tr 
                      key={member.id} 
                      className="border-t border-slate-700/30 hover:bg-slate-800/40 transition-all duration-300 animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-sm">
                              {member.email.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-white font-bold text-base">{member.email}</p>
                            <p className="text-slate-400 text-sm">Primary Email</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="text-slate-300 font-medium">
                          {member.full_name || 'Not provided'}
                        </span>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-gradient-to-r ${typeDisplay.color} rounded-xl flex items-center justify-center shadow-lg`}>
                            <TypeIcon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase ${typeDisplay.bgColor} ${typeDisplay.textColor} border border-current/30`}>
                              {member.member_type}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="space-y-2">
                          {member.membership_expires_at ? (
                            <>
                              <div className="text-slate-300 font-medium text-sm">
                                {new Date(member.membership_expires_at).toLocaleDateString('id-ID')}
                              </div>
                              {getExpirationStatus(member)}
                            </>
                          ) : member.member_type === 'regular' ? (
                            <span className="text-slate-500 text-sm">N/A</span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">Lifetime</span>
                          )}
                        </div>
                      </td>
                      <td className="p-6 text-slate-300 font-medium">
                        {new Date(member.registration_date).toLocaleDateString('id-ID')}
                      </td>
                      <td className="p-6 text-slate-300 font-medium">
                        {member.last_login ? new Date(member.last_login).toLocaleDateString('id-ID') : 'Never'}
                      </td>
                      <td className="p-6">
                        <div className="space-y-2">
                          <span className={`px-3 py-2 rounded-full text-sm font-bold ${
                            member.is_active 
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {member.is_active ? 'Active' : 'Inactive'}
                          </span>
                          {(member as any).is_suspended && (
                            <>
                              <div>
                                <span className="px-3 py-2 rounded-full text-sm font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                                  Suspended
                                </span>
                              </div>
                              {(member as any).suspension_reason && (
                                <div className="text-xs text-slate-500 max-w-32 truncate" title={(member as any).suspension_reason}>
                                  {(member as any).suspension_reason}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          {/* Edit Member Type Button */}
                          <button
                            onClick={() => handleEditMemberType(member.id, member.email, member.member_type)}
                            disabled={isProcessing}
                            className="p-3 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/20 rounded-xl transition-all duration-300 hover:scale-110 border border-slate-600/30 hover:border-cyan-400/50"
                            title="Edit Member Type"
                          >
                            <Crown className="w-5 h-5" />
                          </button>

                          {/* Suspend/Unsuspend Button */}
                          {(member as any).is_suspended ? (
                            <button
                              onClick={() => handleUnsuspendMember(member.id, member.email)}
                              disabled={isProcessing}
                              className="p-3 text-slate-400 hover:text-green-400 hover:bg-green-500/20 rounded-xl transition-all duration-300 hover:scale-110 border border-slate-600/30 hover:border-green-400/50"
                              title="Unsuspend Member"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSuspendMember(member.id, member.email)}
                              disabled={isProcessing}
                              className="p-3 text-slate-400 hover:text-yellow-400 hover:bg-yellow-500/20 rounded-xl transition-all duration-300 hover:scale-110 border border-slate-600/30 hover:border-yellow-400/50"
                              title="Suspend Member"
                            >
                              <Clock className="w-5 h-5" />
                            </button>
                          )}
                          
                          <button
                            onClick={() => toggleMemberStatus(member.id, member.is_active)}
                            disabled={isProcessing}
                            className={`p-3 rounded-xl transition-all duration-300 hover:scale-110 border border-slate-600/30 ${
                              member.is_active
                                ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/20 hover:border-red-400/50'
                                : 'text-slate-400 hover:text-green-400 hover:bg-green-500/20 hover:border-green-400/50'
                            }`}
                            title={member.is_active ? 'Deactivate Member' : 'Activate Member'}
                          >
                            {member.is_active ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteMember(member.id, member.email)}
                            disabled={isProcessing}
                            className="p-3 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-xl transition-all duration-300 hover:scale-110 border border-slate-600/30 hover:border-red-400/50"
                            title="Delete Member"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enhanced Member Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">{members.filter(m => m.member_type === 'regular').length}</div>
            <div className="text-slate-400 text-sm">Regular Members</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">{members.filter(m => m.member_type === 'pro').length}</div>
            <div className="text-slate-400 text-sm">Pro Members</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">{members.filter(m => m.member_type === 'advance').length}</div>
            <div className="text-slate-400 text-sm">Advance Members</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 backdrop-blur-sm border border-yellow-500/20 rounded-2xl p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400 mb-2">{members.filter(m => m.member_type === 'priority').length}</div>
            <div className="text-slate-400 text-sm">Priority Members</div>
          </div>
        </div>
      </div>

      {/* Edit Member Type Modal - Enhanced */}
      {editMemberModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gradient-to-br from-slate-900/95 to-slate-800/90 backdrop-blur-xl border border-slate-600/50 rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-cyan-500/30">
                <Crown className="w-8 h-8 text-white" />
              </div>

              <h3 className="text-xl font-black text-white mb-4">
                Edit Member Type
              </h3>

              <div className="bg-slate-800/50 rounded-2xl p-4 mb-6">
                <div className="text-sm text-slate-300 space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Email:</span>
                    <span className="font-bold text-white">{editMemberModal.memberEmail}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Current Type:</span>
                    <span className="font-bold text-cyan-400">{editMemberModal.currentType.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6 text-left">
                <label className="block text-sm font-bold text-slate-300 mb-3">
                  Select New Member Type
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'regular', label: 'Regular', desc: 'Max 2 Accounts', icon: Users, color: 'from-slate-500 to-slate-600' },
                    { value: 'pro', label: 'Pro', desc: 'Max 5 Accounts', icon: Star, color: 'from-emerald-500 to-emerald-600' },
                    { value: 'advance', label: 'Advance', desc: 'Max 10 Accounts', icon: Zap, color: 'from-sky-500 to-sky-600' },
                    { value: 'priority', label: 'Priority', desc: 'Unlimited Accounts', icon: Crown, color: 'from-amber-400 to-amber-500' },
                    { value: 'admin', label: 'Admin', desc: 'Full System Access', icon: Shield, color: 'from-purple-500 to-purple-600' }
                  ].map((type) => {
                    const TypeIcon = type.icon;
                    return (
                      <label
                        key={type.value}
                        className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                          newMemberType === type.value
                            ? 'border-cyan-400/50 bg-cyan-500/10'
                            : 'border-slate-600/30 hover:border-slate-500/50 bg-slate-800/30'
                        }`}
                      >
                        <input
                          type="radio"
                          name="memberType"
                          value={type.value}
                          checked={newMemberType === type.value}
                          onChange={(e) => setNewMemberType(e.target.value)}
                          className="sr-only"
                        />
                        <div className={`w-10 h-10 bg-gradient-to-r ${type.color} rounded-lg flex items-center justify-center shadow-lg flex-shrink-0`}>
                          <TypeIcon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-bold text-sm">{type.label}</p>
                          <p className="text-slate-400 text-xs">{type.desc}</p>
                        </div>
                        {newMemberType === type.value && (
                          <div className="w-5 h-5 bg-cyan-400 rounded-full flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Duration Selection - Only show for non-regular and non-admin types */}
              {newMemberType && newMemberType !== 'regular' && newMemberType !== 'admin' && (
                <div className="mb-6 text-left">
                  <label className="block text-sm font-bold text-slate-300 mb-3">
                    Membership Duration
                  </label>

                  {/* Lifetime Checkbox */}
                  <div className="mb-3">
                    <label className="flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 bg-purple-500/10 border-purple-500/30">
                      <input
                        type="checkbox"
                        checked={isLifetimeMembership}
                        onChange={(e) => {
                          setIsLifetimeMembership(e.target.checked);
                          if (e.target.checked) {
                            setMembershipDuration(null);
                          } else {
                            setMembershipDuration(30);
                          }
                        }}
                        className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-purple-500 focus:ring-purple-500"
                      />
                      <div className="flex-1">
                        <p className="text-white font-bold text-sm">Lifetime Membership</p>
                        <p className="text-slate-400 text-xs">No expiration date</p>
                      </div>
                    </label>
                  </div>

                  {/* Duration Selection */}
                  {!isLifetimeMembership && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        {[7, 14, 30, 60, 90, 180].map((days) => (
                          <button
                            key={days}
                            type="button"
                            onClick={() => {
                              setMembershipDuration(days);
                              setCustomDuration('');
                            }}
                            className={`p-2 rounded-lg font-bold text-xs transition-all duration-200 ${
                              membershipDuration === days
                                ? 'bg-cyan-500 text-white'
                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {days}d
                          </button>
                        ))}
                      </div>

                      {/* Custom Duration Input */}
                      <div className="mt-3">
                        <label className="block text-xs text-slate-400 mb-2">Custom Duration (days)</label>
                        <input
                          type="number"
                          min="1"
                          max="3650"
                          value={customDuration}
                          onChange={(e) => {
                            setCustomDuration(e.target.value);
                            const days = parseInt(e.target.value);
                            if (days > 0) {
                              setMembershipDuration(days);
                            }
                          }}
                          placeholder="Enter custom days"
                          className="w-full bg-slate-800/50 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                        />
                      </div>
                    </div>
                  )}

                  {/* Expiration Preview */}
                  <div className="mt-3 bg-slate-800/30 rounded-lg p-3 border border-slate-600/30">
                    <div className="text-xs text-slate-400 mb-1">Expires On:</div>
                    <div className="text-white font-bold text-sm">{getExpirationPreview()}</div>
                    {!isLifetimeMembership && membershipDuration && (
                      <div className="text-cyan-400 text-xs mt-1">
                        Duration: {membershipDuration} days
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setEditMemberModal({ isOpen: false, memberId: '', memberEmail: '', currentType: '' });
                    setNewMemberType('');
                    setMembershipDuration(30);
                    setIsLifetimeMembership(false);
                    setCustomDuration('');
                  }}
                  disabled={isProcessing}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-bold text-sm transition-all duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={updateMemberType}
                  disabled={isProcessing || !newMemberType}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white py-3 px-6 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Update Type
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {approvalModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              <div className={`w-16 h-16 ${approvalModal.action === 'approve' ? 'bg-green-500/20' : 'bg-red-500/20'} rounded-full flex items-center justify-center mx-auto mb-6`}>
                {approvalModal.action === 'approve' ? (
                  <UserCheck className="w-8 h-8 text-green-400" />
                ) : (
                  <UserX className="w-8 h-8 text-red-400" />
                )}
              </div>
              
              <h3 className="text-xl font-bold text-white mb-4">
                {approvalModal.action === 'approve' ? 'Setujui Member' : 'Tolak Member'}
              </h3>
              
              <div className="bg-slate-800/50 rounded-xl p-4 mb-6">
                <div className="text-sm text-slate-300">
                  <div className="flex justify-between items-center">
                    <span>Email:</span>
                    <span className="font-medium text-white">{approvalModal.memberEmail}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-slate-400 mb-6">
                {approvalModal.action === 'approve' 
                  ? 'Member akan mendapat akses penuh ke dashboard dan dapat login.'
                  : 'Member akan dihapus dari sistem dan tidak dapat login. Tindakan ini tidak dapat dibatalkan.'
                }
              </p>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setApprovalModal({ isOpen: false, memberId: '', memberEmail: '', action: 'approve' })}
                  disabled={isProcessing}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={confirmMemberAction}
                  disabled={isProcessing}
                  className={`flex-1 ${
                    approvalModal.action === 'approve'
                      ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500'
                      : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500'
                  } text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2`}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      {approvalModal.action === 'approve' ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                      {approvalModal.action === 'approve' ? 'Setujui' : 'Tolak'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Member Modal */}
      {suspendModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-yellow-400" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-4">
                Suspend Member Account
              </h3>
              
              <div className="bg-slate-800/50 rounded-xl p-4 mb-6">
                <div className="text-sm text-slate-300">
                  <div className="flex justify-between items-center">
                    <span>Email:</span>
                    <span className="font-medium text-white">{suspendModal.memberEmail}</span>
                  </div>
                </div>
              </div>
              
              <div className="mb-6 text-left">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Alasan Suspend (Wajib)
                </label>
                <textarea
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-yellow-400/50 focus:outline-none focus:ring-2 focus:ring-yellow-400/20 resize-none"
                  placeholder="Contoh: Subscription expired, Payment overdue, Policy violation, etc."
                  required
                />
              </div>
              
              <p className="text-yellow-400 text-sm mb-6">
                ⚠️ Member akan mendapat akses terbatas dan diminta untuk memperpanjang subscription
              </p>
              
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setSuspendModal({ isOpen: false, memberId: '', memberEmail: '' });
                    setSuspendReason('');
                  }}
                  disabled={isProcessing}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={confirmSuspendMember}
                  disabled={isProcessing || !suspendReason.trim()}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Suspending...
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4" />
                      Suspend Member
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMemberManagement;