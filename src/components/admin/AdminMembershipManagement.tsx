import React, { useState, useEffect } from 'react';
import { Crown, Save, RefreshCw, DollarSign, Percent, Gift, CheckCircle, CreditCard as Edit, Plus, Trash2, Palette, RotateCcw } from 'lucide-react';
import { membershipService, MembershipPackage } from '../../lib/supabase';

const AdminMembershipManagement: React.FC = () => {
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingPackage, setEditingPackage] = useState<MembershipPackage | null>(null);
  const [formData, setFormData] = useState({
    display_name: '',
    base_price: 0,
    discount_percentage: 0,
    discount_amount: 0,
    description: '',
    benefits: [] as string[],
    is_active: true,
    total_slots: 100,
    remaining_slots: 100,
    max_discount_slots: 50,
    current_discount_slots: 0
  });

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setIsLoading(true);
    const result = await membershipService.getAllPackages();
    if (result.success) {
      setPackages(result.packages);
    }
    setIsLoading(false);
  };

  const handleEdit = (pkg: MembershipPackage) => {
    setEditingPackage(pkg);
    setFormData({
      display_name: pkg.display_name,
      base_price: pkg.base_price,
      discount_percentage: pkg.discount_percentage,
      discount_amount: pkg.discount_amount,
      description: pkg.description,
      benefits: pkg.benefits,
      is_active: pkg.is_active,
      total_slots: pkg.total_slots,
      remaining_slots: pkg.remaining_slots,
      max_discount_slots: pkg.max_discount_slots,
      current_discount_slots: pkg.current_discount_slots
    });
  };

  const handleSave = async () => {
    if (!editingPackage) return;

    setIsProcessing(true);
    try {
      const result = await membershipService.updatePackage(editingPackage.id, formData);
      
      if (result.success) {
        await loadPackages();
        setEditingPackage(null);
        alert('Package berhasil diupdate!');
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      alert('Terjadi kesalahan: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBenefitChange = (index: number, value: string) => {
    const newBenefits = [...formData.benefits];
    newBenefits[index] = value;
    setFormData(prev => ({ ...prev, benefits: newBenefits }));
  };

  const addBenefit = () => {
    setFormData(prev => ({ 
      ...prev, 
      benefits: [...prev.benefits, 'Benefit baru'] 
    }));
  };

  const removeBenefit = (index: number) => {
    const newBenefits = formData.benefits.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, benefits: newBenefits }));
  };

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateFinalPrice = (): number => {
    let finalPrice = formData.base_price;
    
    if (formData.discount_percentage > 0) {
      // Use percentage discount (prioritize over nominal)
      finalPrice = formData.base_price - (formData.base_price * formData.discount_percentage / 100);
    } else if (formData.discount_amount > 0) {
      // Use nominal discount only if no percentage discount
      finalPrice = formData.base_price - formData.discount_amount;
    }
    
    return Math.max(0, finalPrice);
  };

  const resetToDefaults = async () => {
    if (!confirm('Apakah Anda yakin ingin mereset semua paket ke pengaturan default? Ini akan menghapus semua perubahan yang sudah dibuat.')) {
      return;
    }

    setIsProcessing(true);
    try {
      // Reset Pro package
      const proPackage = packages.find(p => p.package_name === 'pro');
      if (proPackage) {
        await membershipService.updatePackage(proPackage.id, {
          display_name: 'Pro Member',
          base_price: 50000,
          discount_percentage: 0,
          discount_amount: 0,
          description: 'Paket Pro Member dengan akses premium',
          benefits: [
            'Akses penuh Resource (tanpa lock)',
            'Statistik & Calendar PnL Premium',
            'Modul video mingguan',
            'Support prioritas',
            'Analisis trading mendalam'
          ],
          is_active: true
        });
      }

      // Reset Advance package
      const advancePackage = packages.find(p => p.package_name === 'advance');
      if (advancePackage) {
        await membershipService.updatePackage(advancePackage.id, {
          display_name: 'Advance Member',
          base_price: 75000,
          discount_percentage: 0,
          discount_amount: 0,
          description: 'Paket Advance Member dengan fitur lengkap',
          benefits: [
            'Semua benefit Pro',
            'Reason & Emotion Analysis Pro',
            'Insight harian prioritas',
            'Copy trading signals',
            'Weekly 1-on-1 consultation',
            'Advanced risk management tools'
          ],
          is_active: true
        });
      }

      // Reset Priority package
      const priorityPackage = packages.find(p => p.package_name === 'priority');
      if (priorityPackage) {
        await membershipService.updatePackage(priorityPackage.id, {
          display_name: 'Priority Member',
          base_price: 0,
          discount_percentage: 0,
          discount_amount: 0,
          description: 'Paket Priority Member dengan akses unlimited',
          benefits: [
            'Semua benefit Advance',
            '1-on-1 review journal',
            'Early access fitur',
            'Personal trading mentor',
            'Unlimited trading accounts',
            'VIP community access',
            'Custom trading strategies'
          ],
          is_active: true
        });
      }

      await loadPackages();
      alert('Semua paket berhasil direset ke pengaturan default!');
    } catch (error) {
      alert('Terjadi kesalahan: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Crown className="w-8 h-8 text-amber-400" />
            Membership Manager
          </h1>
          <p className="text-slate-400">Kelola harga, diskon, dan benefit paket membership</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={resetToDefaults}
            disabled={isProcessing}
            className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
          >
            <RotateCcw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
            Reset Default
          </button>
          <button
            onClick={loadPackages}
            disabled={isLoading}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(3)].map((_, index) => (
            <div key={index} className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 animate-pulse">
              <div className="h-6 bg-slate-700 rounded mb-4"></div>
              <div className="h-8 bg-slate-700 rounded mb-6"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            </div>
          ))
        ) : (
          packages.map((pkg) => {
            const getBadgeColor = (packageName: string) => {
              const colors = {
                'pro': 'from-emerald-500 to-emerald-600',
                'advance': 'from-sky-500 to-sky-600',
                'priority': 'from-amber-400 to-amber-500'
              };
              return colors[packageName as keyof typeof colors] || 'from-slate-500 to-slate-600';
            };

            const colorClass = getBadgeColor(pkg.package_name);
            
            return (
              <div
                key={pkg.id}
                className="group bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-300"
              >
                {/* Package Header */}
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 bg-gradient-to-r ${colorClass} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <Crown className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{pkg.display_name}</h3>
                  <div className="flex items-center justify-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${colorClass} text-white`}>
                      {pkg.package_name.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${pkg.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {pkg.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>

                {/* Pricing Display */}
                <div className="text-center mb-6">
                  {pkg.package_name === 'priority' ? (
                    <div className="space-y-2">
                      <div className="text-xl font-bold text-amber-400">Penawaran Khusus</div>
                      <div className="text-slate-400 text-sm">Hubungi admin untuk harga spesial</div>
                      <div className="mt-3 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2">
                        <div className="text-amber-400 text-xs font-medium">
                          Slot: {pkg.remaining_slots}/{pkg.total_slots}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pkg.final_price < pkg.base_price ? (
                        <>
                          <div className="text-slate-500 text-lg line-through">
                            {membershipService.formatRupiah(pkg.base_price)}
                          </div>
                          <div className="text-2xl font-bold text-white">
                            {membershipService.formatRupiah(pkg.final_price)}
                          </div>
                          <div className="text-green-400 text-sm font-medium">
                            Hemat {membershipService.formatRupiah(pkg.base_price - pkg.final_price)}!
                          </div>
                          <div className="mt-2 bg-red-500/10 border border-red-500/30 rounded-xl p-2">
                            <div className="text-red-400 text-xs font-medium">
                              🔥 Discount: {pkg.current_discount_slots}/{pkg.max_discount_slots}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-2xl font-bold text-white">
                          {membershipService.formatRupiah(pkg.final_price)}
                        </div>
                      )}
                      <div className="mt-2 bg-slate-800/30 border border-slate-600/30 rounded-xl p-2">
                        <div className="text-slate-300 text-xs font-medium">
                          Slot: <span className={`font-bold ${pkg.remaining_slots > 10 ? 'text-green-400' : pkg.remaining_slots > 5 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {pkg.remaining_slots}/{pkg.total_slots}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Benefits Preview */}
                <div className="space-y-2 mb-6">
                  {pkg.benefits.slice(0, 3).map((benefit, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span className="text-slate-300 text-sm">{benefit}</span>
                    </div>
                  ))}
                  {pkg.benefits.length > 3 && (
                    <p className="text-slate-500 text-xs">+{pkg.benefits.length - 3} benefit lainnya</p>
                  )}
                </div>

                {/* Package Info */}
                <div className="bg-slate-800/30 rounded-xl p-3 mb-4 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Slot:</span>
                    <span className="text-white">{pkg.total_slots}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Slot Tersisa:</span>
                    <span className={`font-bold ${pkg.remaining_slots > 10 ? 'text-green-400' : pkg.remaining_slots > 5 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {pkg.remaining_slots}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Max Discount Slot:</span>
                    <span className="text-white">{pkg.max_discount_slots}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-600/30 pb-1 mb-1">
                    <span className="text-slate-400">Discount Slot Used:</span>
                    <span className="text-cyan-400">{pkg.current_discount_slots}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Harga Dasar:</span>
                    <span className="text-white">{membershipService.formatRupiah(pkg.base_price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Diskon %:</span>
                    <span className="text-white">{pkg.discount_percentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Diskon Nominal:</span>
                    <span className="text-white">{membershipService.formatRupiah(pkg.discount_amount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-600/30 pt-1">
                    <span className="text-slate-400 font-medium">Total Diskon:</span>
                    <span className="text-green-400 font-bold">{membershipService.formatRupiah(pkg.base_price - pkg.final_price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Harga Final:</span>
                    <span className="text-cyan-400">{membershipService.formatRupiah(pkg.final_price)}</span>
                  </div>
                </div>

                {/* Edit Button */}
                <button
                  onClick={() => handleEdit(pkg)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white py-3 px-4 rounded-xl font-medium transition-all duration-300 hover:scale-105"
                >
                  <Edit className="w-4 h-4" />
                  Edit Package
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Edit Modal */}
      {editingPackage && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Edit {editingPackage.display_name}</h3>
              <button
                onClick={() => setEditingPackage(null)}
                className="text-slate-400 hover:text-white transition-colors duration-300"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Basic Settings */}
              <div className="space-y-6">
                <h4 className="text-lg font-bold text-white">Pengaturan Dasar</h4>
                
                {/* Slot Management */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Total Slot
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.total_slots}
                      onChange={(e) => setFormData(prev => ({ ...prev, total_slots: parseInt(e.target.value) || 1 }))}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Slot Tersisa
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={formData.total_slots}
                      value={formData.remaining_slots}
                      onChange={(e) => setFormData(prev => ({ ...prev, remaining_slots: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                </div>

                {/* Discount Slot Management */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Max Discount Slot
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={formData.total_slots}
                      value={formData.max_discount_slots}
                      onChange={(e) => setFormData(prev => ({ ...prev, max_discount_slots: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Discount Slot Used
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={formData.max_discount_slots}
                      value={formData.current_discount_slots}
                      onChange={(e) => setFormData(prev => ({ ...prev, current_discount_slots: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                </div>

                {/* Display Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Nama Paket
                  </label>
                  <input
                    type="text"
                    value={formData.display_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  />
                </div>

                {/* Base Price */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Harga Dasar (IDR)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="number"
                      value={formData.base_price}
                      onChange={(e) => setFormData(prev => ({ ...prev, base_price: parseFloat(e.target.value) || 0 }))}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Deskripsi Paket
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none"
                    placeholder="Deskripsi singkat paket..."
                  />
                </div>

                {/* Package Status */}
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                      className="w-4 h-4 text-cyan-600 bg-slate-800 border-slate-600 rounded focus:ring-cyan-500"
                    />
                    <span className="text-slate-300">Paket Aktif</span>
                  </label>
                </div>
              </div>

              {/* Right Column - Discount Settings */}
              <div className="space-y-6">
                <h4 className="text-lg font-bold text-white">Pengaturan Diskon</h4>

                {/* Discount Percentage */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Diskon Persentase (%)
                  </label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.discount_percentage}
                      onChange={(e) => {
                        const percentage = parseFloat(e.target.value) || 0;
                        setFormData(prev => ({ 
                          ...prev, 
                          discount_percentage: percentage,
                          // Clear nominal discount when using percentage
                          discount_amount: percentage > 0 ? 0 : prev.discount_amount
                        }));
                      }}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                      placeholder="0.0"
                    />
                  </div>
                  <p className="text-slate-500 text-xs mt-1">
                    Contoh: 50 untuk diskon 50%. Akan mengosongkan diskon nominal.
                  </p>
                </div>

                {/* Discount Amount */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Diskon Nominal (IDR)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="number"
                      min="0"
                      max={formData.base_price}
                      step="1000"
                      value={formData.discount_amount}
                      onChange={(e) => {
                        const amount = parseFloat(e.target.value) || 0;
                        setFormData(prev => ({ 
                          ...prev, 
                          discount_amount: amount,
                          // Clear percentage discount when using nominal
                          discount_percentage: amount > 0 ? 0 : prev.discount_percentage
                        }));
                      }}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                      placeholder="0"
                    />
                  </div>
                  <p className="text-slate-500 text-xs mt-1">
                    Contoh: 25000 untuk diskon Rp 25.000. Akan mengosongkan diskon persentase.
                  </p>
                </div>

                {/* Final Price Preview */}
                <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
                  <div className="text-center">
                    <p className="text-cyan-400 font-medium mb-2">Harga Final Preview:</p>
                    <p className="text-2xl font-bold text-white">
                      {editingPackage.package_name === 'priority' ? 'Hubungi Admin' : membershipService.formatRupiah(calculateFinalPrice())}
                    </p>
                    {(formData.discount_percentage > 0 || formData.discount_amount > 0) && editingPackage.package_name !== 'priority' && (
                      <p className="text-green-400 text-sm mt-1">
                        Hemat: {membershipService.formatRupiah(formData.base_price - calculateFinalPrice())}
                        {formData.discount_percentage > 0 && ` (${formData.discount_percentage}%)`}
                      </p>
                    )}
                    
                    {/* Slot Availability */}
                    <div className="mt-4 pt-3 border-t border-slate-600/30">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-400">Slot Tersisa:</p>
                          <p className={`font-bold ${formData.remaining_slots > 10 ? 'text-green-400' : formData.remaining_slots > 5 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {formData.remaining_slots}/{formData.total_slots}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Discount Slot:</p>
                          <p className="text-cyan-400 font-bold">
                            {formData.current_discount_slots}/{formData.max_discount_slots}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefits Management */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-slate-300 mb-4">
                Benefits Paket
              </label>
              <div className="space-y-3">
                {formData.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <input
                      type="text"
                      value={benefit}
                      onChange={(e) => handleBenefitChange(index, e.target.value)}
                      className="flex-1 bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-2 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    />
                    <button
                      onClick={() => removeBenefit(index)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addBenefit}
                  className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-cyan-400/50 text-slate-400 hover:text-white py-2 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Benefit
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-8 mt-8 border-t border-slate-700/30">
              <button
                onClick={() => setEditingPackage(null)}
                disabled={isProcessing}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={isProcessing}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white py-3 px-6 rounded-xl font-medium transition-all duration-300"
              >
                <Save className="w-4 h-4" />
                {isProcessing ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMembershipManagement;