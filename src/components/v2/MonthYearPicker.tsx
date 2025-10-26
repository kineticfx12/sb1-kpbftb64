import React, { useState } from 'react';
import { Calendar, X, ChevronDown } from 'lucide-react';

interface MonthYearPickerProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  dataYears?: number[];
}

const MonthYearPicker: React.FC<MonthYearPickerProps> = ({
  selectedDate,
  onDateChange,
  dataYears = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempYear, setTempYear] = useState(selectedDate.getFullYear());
  const [tempMonth, setTempMonth] = useState(selectedDate.getMonth());

  const currentYear = new Date().getFullYear();
  const minYear = 2000;
  const maxYear = currentYear + 10;

  const years = dataYears.length > 0
    ? [...dataYears].sort((a, b) => b - a)
    : Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleApply = () => {
    const newDate = new Date(tempYear, tempMonth, 1);
    onDateChange(newDate);
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date();
    setTempYear(today.getFullYear());
    setTempMonth(today.getMonth());
    onDateChange(today);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          setTempYear(selectedDate.getFullYear());
          setTempMonth(selectedDate.getMonth());
          setIsOpen(true);
        }}
        className="px-4 py-2 rounded-lg bg-white/50 hover:bg-white/70 border border-slate-200 transition-colors inline-flex items-center gap-2 font-semibold text-slate-700"
      >
        <Calendar className="w-4 h-4" />
        <span className="hidden sm:inline">{months[selectedDate.getMonth()]}</span>
        <span className="sm:hidden">{months[selectedDate.getMonth()].slice(0, 3)}</span>
        <span>{selectedDate.getFullYear()}</span>
        <ChevronDown className="w-4 h-4" />
      </button>
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={() => setIsOpen(false)}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden pointer-events-auto">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Select Month & Year</h3>
              <p className="text-sm opacity-90 mt-1">
                {months[tempMonth]} {tempYear}
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Select Month
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {months.map((month, index) => (
                    <button
                      key={month}
                      onClick={() => setTempMonth(index)}
                      className={`p-3 rounded-lg font-semibold text-sm transition-all ${
                        tempMonth === index
                          ? 'bg-blue-500 text-white shadow-lg scale-105'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:scale-105'
                      }`}
                    >
                      {month.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Select Year
                </h4>
                <div className="grid grid-cols-3 gap-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {years.map((year) => (
                    <button
                      key={year}
                      onClick={() => setTempYear(year)}
                      className={`p-3 rounded-lg font-semibold text-sm transition-all ${
                        tempYear === year
                          ? 'bg-purple-500 text-white shadow-lg scale-105'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:scale-105'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex items-center justify-between gap-4 flex-wrap">
              <button
                onClick={handleToday}
                className="px-6 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold transition-colors"
              >
                Today
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApply}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold transition-all shadow-lg"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </>
  );
};

export default MonthYearPicker;
