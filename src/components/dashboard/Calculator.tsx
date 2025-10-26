import React, { useState } from 'react';
import { Calculator as CalculatorIcon, TrendingUp, AlertTriangle, CheckCircle, DollarSign, Target, BarChart3, Percent } from 'lucide-react';

const Calculator: React.FC = () => {
  const [activeCalculator, setActiveCalculator] = useState<'consistency' | 'gambling'>('consistency');

  // Consistency Rule Calculator State
  const [accountBalance, setAccountBalance] = useState<number>(25000);
  const [riskPerTrade, setRiskPerTrade] = useState<number>(2);
  const [profitTarget, setProfitTarget] = useState<number>(10);
  const [profitConsistency, setProfitConsistency] = useState<number>(10);
  const [dailyLoss, setDailyLoss] = useState<number>(2);
  const [maxLoss, setMaxLoss] = useState<number>(10);

  // Gambling Lot Calculator State
  const [baseLotSize, setBaseLotSize] = useState<number>(0.50);

  // Consistency Rule Calculations
  const riskPerTradeAmount = (accountBalance * riskPerTrade) / 100;
  const profitTargetAmount = (accountBalance * profitTarget) / 100;
  const profitConsistencyAmount = profitTargetAmount * 0.10; // 10% dari Profit Target amount
  const dailyLossAmount = (accountBalance * dailyLoss) / 100;
  const maxLossAmount = (accountBalance * maxLoss) / 100;

  // Gambling Lot Calculations
  const maxLotSize = baseLotSize * 3.5;
  const minLotSize = baseLotSize / 3.5;

  const calculators = [
    {
      id: 'consistency' as const,
      title: 'Consistency Rule Calculator',
      description: 'Hitung risk management dan consistency rule trading',
      icon: Target,
      color: 'from-cyan-500 to-cyan-600'
    },
    {
      id: 'gambling' as const,
      title: 'Lot Gambling Calculator',
      description: 'Hitung lot size maksimum dan minimum untuk gambling',
      icon: BarChart3,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const renderConsistencyCalculator = () => (
    <div className="space-y-8">
      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <CalculatorIcon className="w-6 h-6 text-cyan-400" />
            Pengaturan Consistency Rule
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Balance ($)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="number"
                  value={accountBalance}
                  onChange={(e) => setAccountBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="25000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Risk Consistency (per trade) (%)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="number"
                    step="0.1"
                    value={riskPerTrade}
                    onChange={(e) => setRiskPerTrade(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Profit Target (%)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="number"
                    step="0.1"
                    value={profitTarget}
                    onChange={(e) => setProfitTarget(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Profit Consistency (10% dari Profit Target)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    value={`$${profitConsistencyAmount.toFixed(2)}`}
                    readOnly
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="Auto calculated"
                  />
                </div>
                <p className="text-slate-500 text-xs mt-1">
                  Otomatis dihitung 10% dari Profit Target ($${profitTargetAmount.toFixed(2)})
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Daily Loss (%)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="number"
                    step="0.1"
                    value={dailyLoss}
                    onChange={(e) => setDailyLoss(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                    placeholder="2"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Max Loss (%)
              </label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="number"
                  step="0.1"
                  value={maxLoss}
                  onChange={(e) => setMaxLoss(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                  placeholder="10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Target className="w-6 h-6 text-cyan-400" />
            Hasil Perhitungan
          </h3>
          
          <div className="space-y-6">
            {/* Results Table */}
            <div className="bg-slate-800/30 rounded-xl overflow-hidden">
              <div className="bg-slate-700/50 px-4 py-3 border-b border-slate-600/30">
                <div className="grid grid-cols-3 gap-4 text-slate-300 text-sm font-medium">
                  <span>Item</span>
                  <span className="text-center">Percentage</span>
                  <span className="text-right">Total Value</span>
                </div>
              </div>
              
              <div className="divide-y divide-slate-600/30">
                <div className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                  <span className="text-slate-300">Risk Consistency (per trade)</span>
                  <span className="text-center text-green-400 font-bold">{riskPerTrade}%</span>
                  <span className="text-right text-white font-bold">${riskPerTradeAmount.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                  <span className="text-slate-300">Profit Target</span>
                  <span className="text-center text-green-400 font-bold">{profitTarget}%</span>
                  <span className="text-right text-white font-bold">${profitTargetAmount.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                  <span className="text-slate-300">Profit Consistency</span>
                  <span className="text-center text-green-400 font-bold">10%</span>
                  <span className="text-right text-white font-bold">${profitConsistencyAmount.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                  <span className="text-slate-300">Daily Loss</span>
                  <span className="text-center text-red-400 font-bold">{dailyLoss}%</span>
                  <span className="text-right text-white font-bold">${dailyLossAmount.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 px-4 py-3 text-sm bg-slate-700/30">
                  <span className="text-slate-300 font-medium">Max Loss</span>
                  <span className="text-center text-red-400 font-bold">{maxLoss}%</span>
                  <span className="text-right text-white font-bold">${maxLossAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Risk Management Tips */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <h4 className="text-blue-400 font-medium mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Risk Management Tips
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                  <p className="text-slate-300">Risk per trade tidak boleh melebihi {riskPerTrade}% dari balance</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                  <p className="text-slate-300">Target profit harian maksimal {profitTarget}% dari balance</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                  <p className="text-slate-300">Profit consistency adalah 10% dari target profit (${profitConsistencyAmount.toFixed(2)})</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                  <p className="text-slate-300">Stop trading jika loss harian mencapai {dailyLoss}%</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                  <p className="text-slate-300">Berhenti total jika loss mencapai {maxLoss}% dari balance</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGamblingCalculator = () => (
    <div className="space-y-8">
      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            Pengaturan Lot Gambling
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Base Lot Size
              </label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={baseLotSize}
                  onChange={(e) => setBaseLotSize(parseFloat(e.target.value) || 0.01)}
                  className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-12 pr-4 py-3 text-white focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
                  placeholder="0.50"
                />
              </div>
              <p className="text-slate-500 text-xs mt-1">
                Lot size dasar yang ingin digunakan untuk trading
              </p>
            </div>

            {/* Formula Display */}
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
              <h4 className="text-purple-400 font-medium mb-3">Formula Gambling Lot:</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-slate-300">Maksimum Lot = Base Lot × 3.5</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
                  <span className="text-slate-300">Minimum Lot = Base Lot ÷ 3.5</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Target className="w-6 h-6 text-purple-400" />
            Hasil Perhitungan Lot
          </h3>
          
          <div className="space-y-6">
            {/* Calculation Results */}
            <div className="space-y-4">
              <div className="bg-slate-800/30 rounded-xl p-4">
                <div className="text-center">
                  <p className="text-slate-400 text-sm mb-2">Base Lot Size</p>
                  <p className="text-3xl font-bold text-white">{baseLotSize.toFixed(2)}</p>
                  <p className="text-slate-500 text-xs">Lot size dasar</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                  <div className="text-center">
                    <TrendingUp className="w-6 h-6 text-green-400 mx-auto mb-2" />
                    <p className="text-slate-400 text-xs mb-1">Maksimum Lot</p>
                    <p className="text-2xl font-bold text-green-400">{maxLotSize.toFixed(2)}</p>
                    <p className="text-green-300 text-xs">× 3.5</p>
                  </div>
                </div>

                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <div className="text-center">
                    <TrendingUp className="w-6 h-6 text-red-400 mx-auto mb-2 rotate-180" />
                    <p className="text-slate-400 text-xs mb-1">Minimum Lot</p>
                    <p className="text-2xl font-bold text-red-400">{minLotSize.toFixed(2)}</p>
                    <p className="text-red-300 text-xs">÷ 3.5</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Range Visualization */}
            <div className="bg-slate-800/30 rounded-xl p-4">
              <h4 className="text-white font-medium mb-4">Range Lot Size</h4>
              <div className="relative">
                <div className="w-full bg-slate-700/50 rounded-full h-4 overflow-hidden">
                  <div className="h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full"></div>
                </div>
                
                {/* Markers */}
                <div className="flex justify-between mt-2 text-xs">
                  <span className="text-red-400 font-bold">{minLotSize.toFixed(2)}</span>
                  <span className="text-white font-bold">{baseLotSize.toFixed(2)}</span>
                  <span className="text-green-400 font-bold">{maxLotSize.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between mt-1 text-xs text-slate-500">
                  <span>Min</span>
                  <span>Base</span>
                  <span>Max</span>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-yellow-400 font-medium text-sm">Peringatan Gambling</p>
                  <p className="text-yellow-300 text-xs">Gambling lot size mengandung risiko tinggi. Gunakan dengan hati-hati!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Example Calculation */}
      <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
        <h3 className="text-purple-400 font-medium mb-4">Contoh Perhitungan:</h3>
        <div className="bg-slate-800/30 rounded-xl p-4">
          <div className="text-slate-300 text-sm space-y-2">
            <p><strong>Base Lot:</strong> {baseLotSize.toFixed(2)} Lot</p>
            <p><strong>Untuk menaikkan lot:</strong> {baseLotSize.toFixed(2)} × 3.5 = <span className="text-green-400 font-bold">{maxLotSize.toFixed(2)} Lot</span></p>
            <p><strong>Untuk menurunkan lot:</strong> {baseLotSize.toFixed(2)} ÷ 3.5 = <span className="text-red-400 font-bold">{minLotSize.toFixed(2)} Lot</span></p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-cyan-500/30">
          <CalculatorIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">Trading Calculator</h1>
        <p className="text-slate-400 text-lg">Kalkulator untuk consistency rule dan lot gambling</p>
      </div>

      {/* Calculator Tabs */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-2">
        <div className="grid grid-cols-2 gap-2">
          {calculators.map((calc) => {
            const IconComponent = calc.icon;
            const isActive = activeCalculator === calc.id;
            
            return (
              <button
                key={calc.id}
                onClick={() => setActiveCalculator(calc.id)}
                className={`group relative flex flex-col items-center gap-3 p-6 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {/* Icon with background glow for active tab */}
                <div className={`relative ${isActive ? 'animate-pulse' : ''}`}>
                  {isActive && (
                    <div className="absolute inset-0 bg-cyan-400/20 rounded-lg blur-sm" />
                  )}
                  <div className={`w-12 h-12 bg-gradient-to-r ${calc.color} rounded-xl flex items-center justify-center relative z-10 ${
                    isActive ? 'shadow-lg' : 'group-hover:scale-110'
                  } transition-all duration-300`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                </div>
                
                <div className="text-center">
                  <span className="font-bold text-base">{calc.title}</span>
                  <p className="text-xs opacity-80 mt-1">{calc.description}</p>
                </div>

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full" />
                )}

                {/* Hover effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Calculator Content */}
      <div className="min-h-[600px]">
        {activeCalculator === 'consistency' ? renderConsistencyCalculator() : renderGamblingCalculator()}
      </div>

      {/* Footer Info */}
      <div className="text-center text-slate-500 text-sm">
        <p>Gunakan kalkulator ini untuk mengelola risk dan lot size trading Anda • Always trade responsibly</p>
      </div>
    </div>
  );
};

export default Calculator;