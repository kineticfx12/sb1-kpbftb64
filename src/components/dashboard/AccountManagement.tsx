import React, { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit, Trash2, Save, X, DollarSign, Building, Hash, User } from 'lucide-react';
import { tradingAccountService, TradingAccount, Member } from '../../lib/supabase';

interface AccountManagementProps {
  memberData: Member;
  onAccountCreated?: () => void;
}

const AccountManagement: React.FC<AccountManagementProps> = ({ memberData, onAccountCreated }) => {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingAccount, setEditingAccount] = useState<TradingAccount | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    account_name: '',
    broker: '',
    account_identifier: '',
    initial_balance: 0
  });

  const accountLimits = {
    regular: 2,
    pro: 5,
    advance: 10,
    priority: 999999, // Unlimited
    admin: 999999 // Unlimited
  };

  useEffect(() => {
    loadAccounts();
  }, [memberData.id]);

  const loadAccounts = async () => {
    setIsLoading(true);
    const result = await tradingAccountService.getTradingAccountsByMemberId(memberData.id);
    if (result.success && result.accounts) {
      setAccounts(result.accounts);
    }
    setIsLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'initial_balance' ? parseFloat(value) || 0 : value
    }));
  };

  const handleCreateAccount = async () => {
    if (!formData.account_name || !formData.broker || !formData.account_identifier) {
      alert('Semua field wajib diisi!');
      return;
    }

    setIsProcessing(true);
    const result = await tradingAccountService.createTradingAccount(
      memberData.id,
      formData.account_name,
      formData.broker,
      formData.account_identifier,
      formData.initial_balance
    );

    if (result.success) {
      await loadAccounts();
      setIsCreating(false);
      setFormData({
        account_name: '',
        broker: '',
        account_identifier: '',
        initial_balance: 0
      });
      if (onAccountCreated) onAccountCreated();
    } else {
      alert(result.error);
    }
    setIsProcessing(false);
  };

  const handleEditAccount = (account: TradingAccount) => {
    setEditingAccount(account);
    setFormData({
      account_name: account.account_name,
      broker: account.broker,
      account_identifier: account.account_identifier,
      initial_balance: account.initial_balance
    });
  };

  const handleUpdateAccount = async () => {
    if (!editingAccount) return;

    setIsProcessing(true);
    const result = await tradingAccountService.updateTradingAccount(editingAccount.id, {
      account_name: formData.account_name,
      broker: formData.broker,
      account_identifier: formData.account_identifier,
      initial_balance: formData.initial_balance
    });

    if (result.success) {
      await loadAccounts();
      setEditingAccount(null);
      setFormData({
        account_name: '',
        broker: '',
        account_identifier: '',
        initial_balance: 0
      });
    } else {
      alert(result.error);
    }
    setIsProcessing(false);
  };

  const handleDeleteAccount = async (accountId: string, accountName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus akun "${accountName}"? Semua data jurnal trading akan ikut terhapus!`)) {
      return;
    }

    setIsProcessing(true);
    const result = await tradingAccountService.deleteTradingAccount(accountId);

    if (result.success) {
      await loadAccounts();
    } else {
      alert(result.error);
    }
    setIsProcessing(false);
  };

  const cancelForm = () => {
    setIsCreating(false);
    setEditingAccount(null);
    setFormData({
      account_name: '',
      broker: '',
      account_identifier: '',
      initial_balance: 0
    });
  };

  const currentLimit = accountLimits[memberData.member_type] || 1;
  const canCreateMore = accounts.length < currentLimit;

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Account Management</h1>
          <p className="text-slate-400">Kelola akun trading Anda ({accounts.length}/{currentLimit} akun)</p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          disabled={!canCreateMore || isProcessing}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          {canCreateMore ? 'Tambah Akun' : 'Batas Tercapai'}
        </button>
      </div>

      {/* Member Type Info */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Informasi Member</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">{memberData.member_type.toUpperCase()}</div>
            <div className="text-slate-400 text-sm">Tipe Member</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">{accounts.length}</div>
            <div className="text-slate-400 text-sm">Akun Aktif</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">{currentLimit}</div>
            <div className="text-slate-400 text-sm">Batas Maksimum</div>
          </div>
        </div>
      </div>

      {/* Accounts List */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">Daftar Akun Trading</h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400">Loading accounts...</p>
          </div>
        ) : accounts.length === 0 ? (
          <div className="p-12 text-center">
            <User className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">Belum ada akun trading</p>
            <p className="text-slate-500">Buat akun trading pertama Anda</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {accounts.map((account) => (
              <div key={account.id} className="p-6 hover:bg-slate-800/30 transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-bold text-white">{account.account_name}</h3>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                        {account.broker}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-400">ID:</span>
                        <span className="text-white font-medium">{account.account_identifier}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-400">Saldo Awal:</span>
                        <span className="text-white font-medium">${account.initial_balance.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-400">Dibuat:</span>
                        <span className="text-white font-medium">
                          {new Date(account.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleEditAccount(account)}
                      disabled={isProcessing}
                      className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors duration-300"
                      title="Edit Account"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteAccount(account.id, account.account_name)}
                      disabled={isProcessing}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors duration-300"
                      title="Delete Account"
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

      {/* Create/Edit Modal */}
      {(isCreating || editingAccount) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">
                {editingAccount ? 'Edit Akun Trading' : 'Tambah Akun Trading'}
              </h3>
              <button
                onClick={cancelForm}
                disabled={isProcessing}
                className="text-slate-400 hover:text-white transition-colors duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Account Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Nama Akun
                </label>
                <input
                  type="text"
                  name="account_name"
                  value={formData.account_name}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="Contoh: Akun ID 2313"
                  required
                />
              </div>

              {/* Broker */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Broker
                </label>
                <select
                  name="broker"
                  value={formData.broker}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  required
                >
                  <option value="">Pilih Broker</option>
                  <option value="Exness">Exness</option>
                  <option value="Vantage">Vantage</option>
                  <option value="Finex">Finex</option>
                  <option value="IC Markets">IC Markets</option>
                  <option value="XM">XM</option>
                  <option value="FXCM">FXCM</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              {/* Account Identifier */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  ID Account
                </label>
                <input
                  type="text"
                  name="account_identifier"
                  value={formData.account_identifier}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="Contoh: 2313"
                  required
                />
              </div>

              {/* Initial Balance */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Saldo Awal ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="initial_balance"
                  value={formData.initial_balance}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="0.00"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={editingAccount ? handleUpdateAccount : handleCreateAccount}
                  disabled={isProcessing}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300"
                >
                  <Save className="w-4 h-4" />
                  {isProcessing ? 'Menyimpan...' : (editingAccount ? 'Update Akun' : 'Buat Akun')}
                </button>
                <button
                  onClick={cancelForm}
                  disabled={isProcessing}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountManagement;