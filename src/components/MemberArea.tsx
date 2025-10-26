import React, { useState, useEffect } from 'react';
import { User, Lock, Mail, Eye, EyeOff, ArrowLeft, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authService } from '../lib/supabase';
import AdminDashboard from './AdminDashboard';
import MemberDashboard from './MemberDashboard';
import DisclaimerPopup from './DisclaimerPopup';
import { useDisclaimerPopup } from '../hooks/useDisclaimerPopup';
import { useAuth } from '../contexts/AuthContext';

const MemberArea = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [showNotice, setShowNotice] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const { showPopup: showMemberDisclaimer, closePopup: closeMemberDisclaimer } = useDisclaimerPopup('member-disclaimer-seen');
  const auth = useAuth();
  const [registrationData, setRegistrationData] = useState({
    email: '',
    telegram: '',
    broker: '',
    accountId: ''
  });
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    telegramUsername: '',
    broker: '',
    accountId: '',
    proofOfPayment: null as File | null
  });

  // Admin credentials
  const ADMIN_EMAIL = 'Kinetic@120303';
  const ADMIN_PASSWORD = 'Kinetic@120303';

  // Initialize session state on component mount
  useEffect(() => {
    const initializeSession = () => {
      const savedIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
      const savedIsAdmin = localStorage.getItem('isAdmin') === 'true';
      const savedUserEmail = localStorage.getItem('userEmail') || '';
      
      setIsLoggedIn(savedIsLoggedIn);
      setIsAdmin(savedIsAdmin);
      setUserEmail(savedUserEmail);
      setIsInitialized(true);
    };

    initializeSession();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginError('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLoginError('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');
    
    try {
      if (isLogin) {
        // Handle login
        if (formData.email === ADMIN_EMAIL && formData.password === ADMIN_PASSWORD) {
          // Admin login
          setIsLoggedIn(true);
          setIsAdmin(true);
          setUserEmail(formData.email);

          // Update AuthContext
          auth.login(formData.email, true);
        } else {
          // Regular member login - check database
          const result = await authService.loginMember(formData.email, formData.password);

          if (result.success && result.member) {
            const isAdminUser = result.member.member_type === 'admin';
            setIsLoggedIn(true);
            setIsAdmin(isAdminUser);
            setUserEmail(result.member.email);

            // Update AuthContext
            auth.login(result.member.email, isAdminUser);
          } else {
            setLoginError(result.error || 'Login gagal');
          }
        }
      } else {
        // Handle registration
        if (formData.password !== formData.confirmPassword) {
          setLoginError('Password tidak cocok');
          return;
        }
        
        if (formData.password.length < 6) {
          setLoginError('Password minimal 6 karakter');
          return;
        }
        
        // Register new user in database
        const result = await authService.registerMember(
          formData.email, 
          formData.password, 
          formData.telegramUsername,
          formData.broker,
          formData.accountId
        );
        
        if (result.success) {
          // Set registration data for popup
          setRegistrationData({
            email: formData.email,
            telegram: formData.telegramUsername,
            broker: formData.broker,
            accountId: formData.accountId
          });
          
          // Show success popup
          setShowSuccessPopup(true);
          
          setIsLogin(true);
          setFormData({ 
            email: formData.email, 
            password: '', 
            confirmPassword: '',
            telegramUsername: '',
            broker: '',
            accountId: '',
            proofOfPayment: null
          });
        } else {
          setLoginError(result.error || 'Registrasi gagal');
        }
      }
    } catch (error) {
      setLoginError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUserEmail('');

    // Update AuthContext
    auth.logout();

    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      telegramUsername: '',
      broker: '',
      accountId: '',
      proofOfPayment: null
    });
    
    // Clear localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userEmail');
  };

  // Show loading while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full"></div>
          <p className="text-slate-400">Loading member area...</p>
        </div>
      </div>
    );
  }

  // If logged in as admin, show admin dashboard
  if (isLoggedIn && isAdmin) {
    return <AdminDashboard onLogout={handleLogout} />;
  }
  
  // If logged in as regular member, show member dashboard
  if (isLoggedIn && !isAdmin) {
    return <MemberDashboard onLogout={handleLogout} userEmail={userEmail} />;
  }

  return (
    <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black relative overflow-x-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-cyan-950/20 pointer-events-none" />
      
      {/* Animated Background Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-cyan-500/3 to-blue-500/3 rounded-full blur-3xl"></div>
      </div>

      {/* Back to Home Button */}
      <div className="absolute top-8 left-8 z-50">
        <Link 
          to="/"
          className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-full px-4 py-2 text-slate-300 hover:text-white hover:border-cyan-400/50 transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Kembali ke Home</span>
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-screen px-4 pt-20">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {isLogin ? 'Member Login' : 'Daftar Member'}
            </h1>
            <p className="text-slate-400">
              {isLogin 
                ? 'Masuk ke akun member Anda untuk akses eksklusif' 
                : 'Bergabung dengan komunitas trader sukses'
              }
            </p>
          </div>

          {/* Login/Register Form */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {loginError && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 text-red-300 text-sm text-center">
                  {loginError}
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                    placeholder="Masukkan email Anda"
                    required
                  />
                </div>
              </div>

              {/* Telegram Username Field */}
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Telegram Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="text"
                      name="telegramUsername"
                      value={formData.telegramUsername}
                      onChange={handleInputChange}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                      placeholder="@username_telegram"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-12 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                    placeholder="Masukkan password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors duration-300"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Field (Register only) */}
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Konfirmasi Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                      placeholder="Konfirmasi password"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Broker Field */}
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Broker</label>
                  <select
                    name="broker"
                    value={formData.broker}
                    onChange={handleSelectChange}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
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
              )}

              {/* Account ID Field */}
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">ID Account</label>
                  <input
                    type="text"
                    name="accountId"
                    value={formData.accountId}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                    placeholder="Masukkan ID Account Trading"
                    required
                  />
                </div>
              )}

              {/* Proof of Payment Field (Optional) */}
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Bukti Transfer Kursus (Opsional)</label>
                  <input
                    type="file"
                    name="proofOfPayment"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setFormData(prev => ({ ...prev, proofOfPayment: file }));
                    }}
                    accept="image/*,.pdf"
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  />
                  <p className="text-xs text-slate-500">Format: JPG, PNG, PDF (Max 5MB)</p>
                </div>
              )}

              {/* Notice Button */}
              {!isLogin && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <button
                    type="button"
                    onClick={() => setShowNotice(true)}
                    className="text-yellow-400 hover:text-yellow-300 font-medium text-sm transition-colors duration-300"
                  >
                    ⚠️ Penting! Baca Syarat Pendaftaran
                  </button>
                </div>
              )}
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/25 hover:transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading 
                  ? (isLogin ? 'Sedang Masuk...' : 'Sedang Mendaftar...') 
                  : (isLogin ? 'Masuk ke Member Area' : 'Daftar Sekarang')
                }
              </button>
            </form>

            {/* Toggle Login/Register */}
            <div className="mt-6 text-center">
              <p className="text-slate-400">
                {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="ml-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors duration-300"
                >
                  {isLogin ? 'Daftar di sini' : 'Login di sini'}
                </button>
              </p>
            </div>

            {/* Forgot Password (Login only) */}
            {isLogin && (
              <div className="mt-4 text-center">
                <button className="text-sm text-slate-400 hover:text-slate-300 transition-colors duration-300">
                  Lupa password?
                </button>
              </div>
            )}
          </div>

          {/* Notice Modal */}
          {showNotice && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-2xl w-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Syarat Pendaftaran Member</h3>
                  <button
                    onClick={() => setShowNotice(false)}
                    className="text-slate-400 hover:text-white transition-colors duration-300"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 mb-6">
                  <p className="text-slate-300 leading-relaxed">
                    Website Dashboard Member hanya bisa mendaftar jika Anda sudah Menjadi Member UNDER IB atau Kursus kami, jika anda sudah Berada di KF - Circle atau Kursus, Cukup Isi Broker dan ID Account, Jika anda Member Kursus, Kirim Bukti Pembayaran Kursus anda,
                    <br /><br />
                    Admin akan Mengkonfirmasi Pendaftaran anda 1x24 Jam. Anda akan di Informasikan melalui Email dan Telegram Jika akun anda sudah aktif. Jangan Khawatir, Dengan Bergabung ke KF - Circle Secara GRATIS! anda akan mendapatkan akses ke Member Area Dashboard
                  </p>
                </div>
                <button
                  onClick={() => setShowNotice(false)}
                  className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300"
                >
                  Mengerti
                </button>
              </div>
            </div>
          )}

          {/* Registration Success Popup */}
          {showSuccessPopup && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-4 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="text-center">
                  {/* Success Icon */}
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">
                    Registrasi Berhasil!
                  </h3>
                  
                  {/* Glowing Text */}
                  <div className="mb-4 sm:mb-6">
                    <p className="text-cyan-400 text-sm sm:text-base font-medium animate-pulse" 
                       style={{
                         textShadow: '0 0 10px #06b6d4, 0 0 20px #06b6d4, 0 0 30px #06b6d4',
                         filter: 'drop-shadow(0 0 8px #06b6d4)'
                       }}>
                      Harap Screenshot dan kirim ke admin
                    </p>
                  </div>
                  
                  {/* Registration Data */}
                  <div className="bg-slate-800/50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 text-left">
                    <h4 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">Data Anda telah tersimpan:</h4>
                    <div className="space-y-2 sm:space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Email:</span>
                        <span className="text-white font-medium">{registrationData.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Telegram:</span>
                        <span className="text-white font-medium">{registrationData.telegram}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Broker:</span>
                        <span className="text-white font-medium">{registrationData.broker}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">ID Account:</span>
                        <span className="text-white font-medium">{registrationData.accountId}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Status Message */}
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 mb-1 sm:mb-2">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-yellow-400 font-semibold text-sm sm:text-base">Status: MENUNGGU PERSETUJUAN</span>
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                      Admin akan mengkonfirmasi pendaftaran Anda dalam <strong>1x24 jam</strong>. 
                      Anda akan diberitahu melalui email dan Telegram jika akun sudah disetujui dan aktif.
                    </p>
                  </div>
                  
                  {/* Important Note */}
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6">
                    <p className="text-red-300 text-xs sm:text-sm">
                      <strong>Penting:</strong> Jika admin menolak pendaftaran Anda, akun akan dihapus dari sistem dan Anda perlu mendaftar ulang.
                    </p>
                  </div>
                  
                  {/* Close Button */}
                  <button
                    onClick={() => {
                      setShowSuccessPopup(false);
                      window.open('https://t.me/kineticfx', '_blank');
                    }}
                    className="w-full bg-gradient-to-r from-green-400 to-green-500 hover:from-green-300 hover:to-green-400 text-white font-bold py-3 px-4 sm:px-6 rounded-xl transition-all duration-300 text-sm sm:text-base"
                  >
                    Kirim Pesan ke Admin
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Benefits Preview */}
          <div className="mt-8 bg-slate-900/40 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 text-center">
              Benefit Member Area
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                <span className="text-slate-300 text-sm">Gratis Resource PDF Weekly Outlook</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                <span className="text-slate-300 text-sm">Gratis Journal Trading Akses</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                <span className="text-slate-300 text-sm">Gratis Journal Calender Profit N Loss</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                <span className="text-slate-300 text-sm">Gratis Kalkulator Consistency Rule</span>
              </div>
              
            </div>
          </div>
        </div>
      </div>
      
      {/* Disclaimer Popup */}
      <DisclaimerPopup 
        isOpen={showMemberDisclaimer} 
        onClose={closeMemberDisclaimer} 
      />
    </div>
  );
};

export default MemberArea;