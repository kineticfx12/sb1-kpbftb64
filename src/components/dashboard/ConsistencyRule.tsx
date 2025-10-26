import React, { useState } from 'react';
import { Calculator, TrendingUp, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react';

const ConsistencyRule: React.FC = () => {
  const [accountBalance, setAccountBalance] = useState<number>(10000);
  const [dailyLossLimit, setDailyLossLimit] = useState<number>(5);
  const [maxDailyLoss, setMaxDailyLoss] = useState<number>(10);
  const [currentDayLoss, setCurrentDayLoss] = useState<number>(0);
  const [totalLoss, setTotalLoss] = useState<number>(0);

  // Calculate limits
  const dailyLossAmount = (accountBalance * dailyLossLimit) / 100;
  const maxDailyLossAmount = (accountBalance * maxDailyLoss) / 100;
  const remainingDailyLimit = dailyLossAmount - currentDayLoss;
  const remainingMaxLimit = maxDailyLossAmount - totalLoss;

  // Status checks
  const isDailyLimitExceeded = currentDayLoss >= dailyLossAmount;
  const isMaxLimitExceeded = totalLoss >= maxDailyLossAmount;
  const isAtRisk = currentDayLoss >= (dailyLossAmount * 0.8) || totalLoss >= (maxDailyLossAmount * 0.8);

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Consistency Rule Calculator</h1>
        <p className="text-slate-400">Manage your risk and maintain consistent trading performance</p>
      </div>

      {/* Status Alert */}
      {(isDailyLimitExceeded || isMaxLimitExceeded) && (
        <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
            <div>
              <h3 className="text-xl font-bold text-red-400">Trading Limit Exceeded!</h3>
              <p className="text-red-300">You have exceeded your risk management limits</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            {isDailyLimitExceeded && (
              <p className="text-red-300">• Daily loss limit exceeded: ${currentDayLoss.toFixed(2)} / ${dailyLossAmount.toFixed(2)}</p>
            )}
            {isMaxLimitExceeded && (
              <p className="text-red-300">• Maximum daily loss limit exceeded: ${totalLoss.toFixed(2)} / ${maxDailyLossAmount.toFixed(2)}</p>
            )}
          </div>
        </div>
      )}

      {/* Warning Alert */}
      {isAtRisk && !isDailyLimitExceeded && !isMaxLimitExceeded && (
        <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-400" />
            <div>
              <h3 className="text-lg font-bold text-yellow-400">Approaching Risk Limit</h3>
              <p className="text-yellow-300 text-sm">You're approaching your daily risk limits. Trade carefully!</p>
            </div>
          </div>
        </div>
      )}

      {/* Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings */}
        <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-cyan-400" />
            Risk Management Settings
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Account Balance ($)
              </label>
              <input
                type="number"
                value={accountBalance}
                onChange={(e) => setAccountBalance(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="10000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Daily Loss Limit (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={dailyLossLimit}
                onChange={(e) => setDailyLossLimit(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="5"
              />
              <p className="text-slate-500 text-xs mt-1">Recommended: 3-5% of account balance</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Maximum Daily Loss (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={maxDailyLoss}
                onChange={(e) => setMaxDailyLoss(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="10"
              />
              <p className="text-slate-500 text-xs mt-1">Recommended: 8-10% of account balance</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Current Day Loss ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={currentDayLoss}
                onChange={(e) => setCurrentDayLoss(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Total Loss Today ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={totalLoss}
                onChange={(e) => setTotalLoss(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {/* Daily Limit Status */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Daily Loss Limit
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Limit Amount:</span>
                <span className="text-white font-bold">${dailyLossAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Current Loss:</span>
                <span className={`font-bold ${currentDayLoss > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  ${currentDayLoss.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Remaining:</span>
                <span className={`font-bold ${remainingDailyLimit < 0 ? 'text-red-400' : 'text-green-400'}`}>
                  ${Math.max(0, remainingDailyLimit).toFixed(2)}
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-slate-700 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${
                    isDailyLimitExceeded ? 'bg-red-500' : isAtRisk ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, (currentDayLoss / dailyLossAmount) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex items-center gap-2">
                {isDailyLimitExceeded ? (
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                <span className={`text-sm font-medium ${isDailyLimitExceeded ? 'text-red-400' : 'text-green-400'}`}>
                  {isDailyLimitExceeded ? 'Limit Exceeded' : 'Within Limit'}
                </span>
              </div>
            </div>
          </div>

          {/* Maximum Daily Loss Status */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-cyan-400" />
              Maximum Daily Loss
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Max Limit:</span>
                <span className="text-white font-bold">${maxDailyLossAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Loss:</span>
                <span className={`font-bold ${totalLoss > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  ${totalLoss.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Remaining:</span>
                <span className={`font-bold ${remainingMaxLimit < 0 ? 'text-red-400' : 'text-green-400'}`}>
                  ${Math.max(0, remainingMaxLimit).toFixed(2)}
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-slate-700 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${
                    isMaxLimitExceeded ? 'bg-red-500' : totalLoss >= (maxDailyLossAmount * 0.8) ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, (totalLoss / maxDailyLossAmount) * 100)}%` }}
                ></div>
              </div>
              
              <div className="flex items-center gap-2">
                {isMaxLimitExceeded ? (
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                <span className={`text-sm font-medium ${isMaxLimitExceeded ? 'text-red-400' : 'text-green-400'}`}>
                  {isMaxLimitExceeded ? 'Max Limit Exceeded' : 'Within Max Limit'}
                </span>
              </div>
            </div>
          </div>

          {/* Risk Management Tips */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Risk Management Tips</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <p className="text-slate-300">Never risk more than 1-2% of your account on a single trade</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <p className="text-slate-300">Set stop losses before entering any position</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <p className="text-slate-300">Take a break if you hit your daily loss limit</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2"></div>
                <p className="text-slate-300">Review and adjust your limits regularly</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsistencyRule;