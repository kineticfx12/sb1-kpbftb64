import React, { useState, useEffect } from 'react';
import { Crown, Zap, CheckCircle, Star, MessageCircle, Shield, Gift, ExternalLink } from 'lucide-react';
import { membershipService, MembershipPackage, Member } from '../../lib/supabase';

interface UpgradeMemberProps {
  memberData: Member;
}

const UpgradeMember: React.FC<UpgradeMemberProps> = ({ memberData }) => {
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setIsLoading(true);
    const result = await membershipService.getActivePackages();
    if (result.success) {
      setPackages(result.packages);
    }
    setIsLoading(false);
  };

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleUpgrade = (pkg: MembershipPackage) => {
    // For Priority package, use WhatsApp link
    if (pkg.package_name === 'priority') {
      const message = `Halo admin, saya ingin upgrade ke ${pkg.display_name}. Email: ${memberData.email}`;
      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/6281234567890?text=${encodedMessage}`, '_blank');
    } else {
      // For other packages, use Telegram
      const message = `Halo admin, saya ingin upgrade ke ${pkg.display_name}. Email: ${memberData.email}`;
      const encodedMessage = encodeURIComponent(message);
      window.open(`https://t.me/kineticfx?text=${encodedMessage}`, '_blank');
    }
  };

  const getPackageIcon = (packageName: string) => {
    switch (packageName) {
      case 'pro':
        return { icon: Star, color: 'from-emerald-500 to-emerald-600' };
      case 'advance':
        return { icon: Crown, color: 'from-sky-500 to-sky-600' };
      case 'priority':
        return { icon: Zap, color: 'from-amber-400 to-amber-500' };
      default:
        return { icon: Shield, color: 'from-gray-500 to-gray-600' };
    }
  };

  const getBadgeColor = (packageName: string) => {
    const colors = {
      'pro': 'from-emerald-500 to-emerald-600',
      'advance': 'from-sky-500 to-sky-600',
      'priority': 'from-amber-400 to-amber-500'
    };
    return colors[packageName as keyof typeof colors] || 'from-slate-500 to-slate-600';
  };

  const isCurrentPackage = (packageName: string) => {
    return memberData.member_type === packageName;
  };

  const isUpgrade = (packageName: string) => {
    const hierarchy = { regular: 0, pro: 1, advance: 2, priority: 3, admin: 4 };
    const currentLevel = hierarchy[memberData.member_type] || 0;
    const packageLevel = hierarchy[packageName as keyof typeof hierarchy] || 0;
    return packageLevel > currentLevel && (pkg.remaining_slots || 0) > 0;
  };

  const shouldShowDiscount = (pkg: MembershipPackage) => {
    return pkg.discount_percentage > 0 || pkg.discount_amount > 0;
  };

  const getDisplayPrice = (pkg: MembershipPackage) => {
    if (pkg.package_name === 'priority') {
      return null; // No price display for priority
    }

    const showDiscount = shouldShowDiscount(pkg);
    
    return {
      originalPrice: pkg.base_price,
      finalPrice: pkg.final_price,
      hasDiscount: showDiscount,
      discountAmount: pkg.base_price - pkg.final_price,
      discountPercentage: pkg.discount_percentage,
      discountNominal: pkg.discount_amount
    };
  };

  const canUpgradeToPackage = (pkg: MembershipPackage) => {
    const hierarchy = { regular: 0, pro: 1, advance: 2, priority: 3, admin: 4 };
    const currentLevel = hierarchy[memberData.member_type] || 0;
    const packageLevel = hierarchy[pkg.package_name as keyof typeof hierarchy] || 0;
    
    // Can upgrade if: higher level AND package is active (slots will be checked separately)
    return packageLevel > currentLevel && pkg.is_active;
  };
  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-500/30">
          <Crown className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">Upgrade Member</h1>
        <p className="text-slate-400 text-lg">Tingkatkan level membership untuk akses fitur premium</p>
      </div>

      {/* Current Status */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-slate-600/40 rounded-2xl p-6">
          <div className="text-center">
            <h3 className="text-xl font-bold text-white mb-4">Status Member Saat Ini</h3>
            <div className="flex items-center justify-center gap-4">
              <div className={`px-6 py-3 rounded-full text-lg font-bold uppercase ${
                memberData.member_type === 'admin' 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : memberData.member_type === 'priority'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black'
                  : memberData.member_type === 'advance'
                  ? 'bg-gradient-to-r from-sky-400 to-sky-500 text-white'
                  : memberData.member_type === 'pro'
                  ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 text-white'
                  : 'bg-gradient-to-r from-slate-500 to-slate-600 text-white'
              }`}>
                {memberData.member_type} Member
              </div>
            </div>
            <p className="text-slate-400 mt-4">
              {memberData.member_type === 'priority' || memberData.member_type === 'admin' 
                ? 'Anda sudah memiliki akses penuh ke semua fitur premium!'
                : 'Upgrade untuk mendapatkan akses fitur premium dan benefit eksklusif'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Membership Packages */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 animate-pulse">
              <div className="h-6 bg-slate-700 rounded mb-4"></div>
              <div className="h-8 bg-slate-700 rounded mb-6"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {packages.map((pkg, index) => {
            const packageIcon = getPackageIcon(pkg.package_name);
            const IconComponent = packageIcon.icon;
            const isCurrent = isCurrentPackage(pkg.package_name);
            const canUpgrade = canUpgradeToPackage(pkg);
            const priceInfo = getDisplayPrice(pkg);
            const badgeColor = getBadgeColor(pkg.package_name);
            const slotsRemaining = pkg.remaining_slots || 0;
            const totalSlots = pkg.total_slots || 100;
            const discountSlotsUsed = pkg.current_discount_slots || 0;
            const maxDiscountSlots = pkg.max_discount_slots || 50;

            return (
              <div
                key={pkg.id}
                className={`group relative overflow-hidden rounded-3xl transition-all duration-500 hover:scale-105 animate-slide-up ${
                  isCurrent 
                    ? 'bg-gradient-to-br from-green-500/20 to-green-600/10 border-2 border-green-400/50 shadow-2xl shadow-green-500/30'
                    : canUpgrade
                    ? 'bg-gradient-to-br from-slate-900/80 to-slate-800/60 border border-slate-600/40 hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/20'
                    : 'bg-gradient-to-br from-slate-900/60 to-slate-800/40 border border-slate-700/30 opacity-75'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Background Effects */}
                <div className={`absolute inset-0 bg-gradient-to-br ${badgeColor} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                
                {/* Current Package Badge */}
                {isCurrent && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-400 to-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                    Paket Aktif
                  </div>
                )}

                {/* Discount Badge */}
                {priceInfo?.hasDiscount && canUpgrade && (
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-2 rounded-full text-sm font-bold shadow-lg animate-pulse">
                    {priceInfo.discountPercentage > 0 ? `${priceInfo.discountPercentage}% OFF` : `Diskon ${formatRupiah(priceInfo.discountNominal)}`}
                  </div>
                )}

                <div className="relative z-10 p-8">
                  {/* Package Header */}
                  <div className="text-center mb-8">
                    <div className={`w-20 h-20 bg-gradient-to-r ${badgeColor} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="w-10 h-10 text-white" />
                      <div className="mt-3 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
                        <div className="text-amber-400 text-sm font-medium">
                          Slot Tersisa: <span className="font-bold">{pkg.remaining_slots || 0}/{pkg.total_slots || 20}</span>
                        </div>
                      </div>
                      <div className="mt-3 bg-slate-800/30 border border-slate-600/30 rounded-xl p-3">
                        <div className="text-slate-300 text-sm font-medium">
                          Slot Tersisa: <span className={`font-bold ${(pkg.remaining_slots || 0) > 10 ? 'text-green-400' : (pkg.remaining_slots || 0) > 5 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {pkg.remaining_slots || 0}/{pkg.total_slots || 100}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Slot Display */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-600/30">
                        <div className="text-slate-400 text-xs">Slot Tersisa</div>
                        <div className={`text-lg font-bold ${
                          slotsRemaining > 10 ? 'text-green-400' : 
                          slotsRemaining > 5 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {slotsRemaining}/{totalSlots}
                        </div>
                      </div>
                      <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-600/30">
                        <div className="text-slate-400 text-xs">Discount Slot</div>
                        <div className="text-cyan-400 text-lg font-bold">
                          {discountSlotsUsed}/{maxDiscountSlots}
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-2">{pkg.display_name}</h3>
                    <p className="text-slate-400 text-sm">{pkg.description}</p>
                    
                    {/* Slot Availability - Single Display */}
                    <div className="mt-4 bg-slate-800/50 rounded-xl p-3 border border-slate-600/30">
                      <div className="text-slate-400 text-xs mb-1">Slot Tersedia</div>
                      <div className={`text-lg font-bold ${
                        slotsRemaining > 10 ? 'text-green-400' : 
                        slotsRemaining > 5 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {slotsRemaining}/{totalSlots}
                      </div>
                      {discountSlotsUsed < maxDiscountSlots && (
                        <div className="text-cyan-400 text-xs mt-1">
                          Discount: {discountSlotsUsed}/{maxDiscountSlots}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="text-center mb-8">
                    {pkg.package_name === 'priority' ? (
                      <div className="space-y-4">
                        <div className="bg-gradient-to-r from-amber-400/20 to-amber-500/20 border border-amber-400/50 rounded-2xl p-6">
                          <div className="text-3xl font-bold text-amber-400 mb-2">💎 Penawaran Khusus</div>
                          <div className="text-amber-300 text-lg font-medium mb-2">Harga Eksklusif</div>
                          <div className="text-slate-300 text-sm">Hubungi admin untuk harga spesial</div>
                          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl p-3 mt-4">
                            <div className="text-blue-400 text-lg font-bold">💰 per bulan</div>
                            <div className="text-blue-300 text-sm">Pembayaran bulanan</div>
                          </div>
                        </div>
                        {slotsRemaining <= 5 && (
                          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 animate-pulse">
                            <div className="text-red-400 text-sm font-bold">
                              ⚠️ Hanya {slotsRemaining} slot tersisa!
                            </div>
                          </div>
                        )}
                      </div>
                    ) : priceInfo ? (
                      <div className="space-y-4">
                        {/* Price Display Card */}
                        <div className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border border-slate-600/50 rounded-2xl p-6">
                          {priceInfo.hasDiscount ? (
                            <>
                              <div className="text-slate-500 text-xl line-through mb-2">
                                {formatRupiah(priceInfo.originalPrice)}
                              </div>
                              <div className="text-4xl font-black text-white mb-2">
                                {formatRupiah(priceInfo.finalPrice)}
                              </div>
                              <div className="text-green-400 text-lg font-bold mb-3">
                                Hemat {formatRupiah(priceInfo.discountAmount)}!
                              </div>
                              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl p-3">
                                <div className="text-blue-400 text-lg font-bold">💰 per bulan</div>
                                <div className="text-blue-300 text-sm">Pembayaran bulanan</div>
                              </div>
                              {discountSlotsUsed < maxDiscountSlots && (
                                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mt-3">
                                  <div className="text-red-400 text-sm font-medium">
                                    🔥 Discount Slot: <span className="font-bold">{discountSlotsUsed}/{maxDiscountSlots}</span>
                                  </div>
                                  <div className="text-red-300 text-xs mt-1">Terbatas! Buruan sebelum habis</div>
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="text-4xl font-black text-white mb-3">
                                {formatRupiah(priceInfo.finalPrice)}
                              </div>
                              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl p-3">
                                <div className="text-blue-400 text-lg font-bold">💰 per bulan</div>
                                <div className="text-blue-300 text-sm">Pembayaran bulanan</div>
                              </div>
                            </>
                          )}
                        </div>
                        
                        {/* Slot Warning */}
                        {slotsRemaining <= 10 && (
                          <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4 animate-pulse">
                            <div className="text-yellow-400 text-base font-bold">
                              ⚠️ Hanya {slotsRemaining} slot tersisa!
                            </div>
                            <div className="text-yellow-300 text-sm mt-1">Buruan upgrade sebelum slot habis!</div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-gradient-to-br from-slate-800/60 to-slate-700/40 border border-slate-600/50 rounded-2xl p-6">
                        <div className="text-3xl font-black text-white mb-3">
                          Hubungi Admin
                        </div>
                        <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl p-3">
                          <div className="text-blue-400 text-lg font-bold">💰 per bulan</div>
                          <div className="text-blue-300 text-sm">Harga akan diberitahu admin</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Benefits */}
                  <div className="space-y-3 mb-8">
                    {pkg.benefits.map((benefit, benefitIndex) => (
                      <div key={benefitIndex} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                        <span className="text-slate-300 text-sm">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action Button */}
                  <div className="text-center">
                    {isCurrent ? (
                      <div className="bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-400/50 text-green-400 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5" />
                        Paket Aktif Saat Ini
                      </div>
                    ) : !pkg.is_active ? (
                      <div className="bg-slate-700/50 text-slate-500 py-4 px-6 rounded-xl font-medium flex items-center justify-center gap-2">
                        <Shield className="w-5 h-5" />
                        Paket Nonaktif
                      </div>
                    ) : slotsRemaining <= 0 ? (
                      <div className="bg-red-500/20 border border-red-500/50 text-red-400 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2">
                        <ExternalLink className="w-5 h-5" />
                        Slot Habis
                      </div>
                    ) : canUpgrade ? (
                      <div className="space-y-3">
                        <button
                          onClick={() => handleUpgrade(pkg)}
                          className={`w-full bg-gradient-to-r ${badgeColor} hover:shadow-2xl text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3`}
                        >
                          {pkg.package_name === 'priority' ? (
                            <>
                              <MessageCircle className="w-5 h-5" />
                              Hubungi Admin
                            </>
                          ) : (
                            <>
                              <Crown className="w-5 h-5" />
                              Upgrade Sekarang
                            </>
                          )}
                        </button>
                        
                        {/* Urgency Message */}
                        {slotsRemaining <= 10 && (
                          <div className="text-yellow-400 text-xs font-medium animate-pulse">
                            🔥 Buruan! Hanya {slotsRemaining} slot tersisa
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-slate-700/50 text-slate-500 py-4 px-6 rounded-xl font-medium flex items-center justify-center gap-2">
                        <Shield className="w-5 h-5" />
                        Tidak Dapat Upgrade
                      </div>
                    )}
                  </div>
                </div>

                {/* Hover Glow Effect */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${badgeColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-b-3xl`}></div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slot Availability Notice */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 backdrop-blur-sm border border-yellow-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center flex items-center justify-center gap-2">
            <Gift className="w-5 h-5" />
            Informasi Slot Tersedia
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pkg) => {
              const slotsRemaining = pkg.remaining_slots || 0;
              const totalSlots = pkg.total_slots || 100;
              const percentage = totalSlots > 0 ? (slotsRemaining / totalSlots) * 100 : 0;
              
              return (
                <div key={pkg.id} className="bg-slate-800/30 rounded-xl p-4 border border-slate-600/30">
                  <div className="text-center">
                    <h4 className="text-white font-bold mb-2">{pkg.display_name}</h4>
                    <div className={`text-2xl font-bold mb-2 ${
                      slotsRemaining > 10 ? 'text-green-400' : 
                      slotsRemaining > 5 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {slotsRemaining}/{totalSlots}
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 mb-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          percentage > 50 ? 'bg-green-500' : 
                          percentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className={`text-xs font-medium ${
                      slotsRemaining > 10 ? 'text-green-400' : 
                      slotsRemaining > 5 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {slotsRemaining > 10 ? 'Tersedia Banyak' : 
                       slotsRemaining > 5 ? 'Terbatas' : 'Hampir Habis!'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* Upgrade Process Info */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-white mb-6 text-center flex items-center justify-center gap-2">
            <Gift className="w-6 h-6 text-cyan-400" />
            Cara Upgrade Member
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">1</span>
              </div>
              <h4 className="text-white font-bold mb-2">Pilih Paket</h4>
              <p className="text-slate-400 text-sm">Klik "Upgrade Sekarang" pada paket yang diinginkan</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">2</span>
              </div>
              <h4 className="text-white font-bold mb-2">Hubungi Admin</h4>
              <p className="text-slate-400 text-sm">Anda akan diarahkan ke kontak admin untuk proses pembayaran</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold">3</span>
              </div>
              <h4 className="text-white font-bold mb-2">Aktivasi Instant</h4>
              <p className="text-slate-400 text-sm">Setelah pembayaran, akun langsung diupgrade dalam 1x24 jam</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Support */}
      <div className="text-center">
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-white mb-4">Butuh Bantuan?</h3>
          <p className="text-slate-400 mb-6">
            Tim customer support kami siap membantu Anda memilih paket yang tepat
          </p>
          <a
            href="https://t.me/kineticfx"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-green-400 to-green-500 hover:from-green-300 hover:to-green-400 text-white px-8 py-3 rounded-xl font-bold transition-all duration-300 hover:scale-105"
          >
            <MessageCircle className="w-5 h-5" />
            Hubungi Customer Support
          </a>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center text-slate-500 text-sm">
        <div className="space-y-2">
          <p>* Harga dan benefit dapat berubah sewaktu-waktu</p>
          <p>* Slot terbatas dan dapat habis sewaktu-waktu</p>
          <p>* Upgrade hanya tersedia jika slot masih tersedia</p>
        </div>
      </div>
    </div>
  );
};

export default UpgradeMember;