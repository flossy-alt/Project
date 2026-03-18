import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ArrowRightLeft, 
  TrendingUp, 
  TrendingDown, 
  Globe, 
  Clock, 
  ChevronRight,
  RefreshCw,
  Search,
  Bell,
  Plus,
  X,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock data for major pairs
const MAJOR_PAIRS = [
  { symbol: 'EUR/USD', price: 1.0842, change: +0.0012, trend: 'up' },
  { symbol: 'GBP/USD', price: 1.2654, change: -0.0008, trend: 'down' },
  { symbol: 'USD/JPY', price: 149.32, change: +0.45, trend: 'up' },
  { symbol: 'USD/CHF', price: 0.8812, change: -0.0002, trend: 'down' },
  { symbol: 'AUD/USD', price: 0.6521, change: +0.0023, trend: 'up' },
  { symbol: 'USD/CAD', price: 1.3510, change: +0.0005, trend: 'up' },
];

const CHART_DATA = [
  { time: '09:00', price: 1.0810 },
  { time: '10:00', price: 1.0825 },
  { time: '11:00', price: 1.0818 },
  { time: '12:00', price: 1.0835 },
  { time: '13:00', price: 1.0842 },
  { time: '14:00', price: 1.0838 },
  { time: '15:00', price: 1.0845 },
  { time: '16:00', price: 1.0842 },
];

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
];

interface Alert {
  id: string;
  pair: string;
  targetPrice: number;
  condition: 'above' | 'below';
  active: boolean;
  triggeredAt?: number;
}

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'alert';
}

export default function App() {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState<number>(1000);
  const [convertedAmount, setConvertedAmount] = useState<number>(0);
  const [exchangeRate, setExchangeRate] = useState<number>(0.92); // Mock rate
  const [isConverting, setIsConverting] = useState(false);
  
  // Alerts & Notifications State
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [livePrices, setLivePrices] = useState<Record<string, number>>(
    MAJOR_PAIRS.reduce((acc, p) => ({ ...acc, [p.symbol]: p.price }), {})
  );
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [newAlertPair, setNewAlertPair] = useState('EUR/USD');
  const [newAlertPrice, setNewAlertPrice] = useState('');
  const [newAlertCondition, setNewAlertCondition] = useState<'above' | 'below'>('above');

  // Simulate Live Price Updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLivePrices(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(pair => {
          const volatility = pair.includes('JPY') ? 0.05 : 0.0002;
          const change = (Math.random() - 0.5) * volatility;
          next[pair] = Number((next[pair] + change).toFixed(4));
        });
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Check Alerts
  useEffect(() => {
    alerts.forEach(alert => {
      if (!alert.active) return;
      const currentPrice = livePrices[alert.pair];
      if (!currentPrice) return;

      const triggered = alert.condition === 'above' 
        ? currentPrice >= alert.targetPrice 
        : currentPrice <= alert.targetPrice;

      if (triggered) {
        setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, active: false, triggeredAt: Date.now() } : a));
        addNotification(`Alert Triggered: ${alert.pair} is now ${alert.condition} ${alert.targetPrice}!`, 'alert');
      }
    });
  }, [livePrices, alerts]);

  const addNotification = (message: string, type: 'success' | 'alert') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertPrice) return;
    
    const alert: Alert = {
      id: Math.random().toString(36).substr(2, 9),
      pair: newAlertPair,
      targetPrice: Number(newAlertPrice),
      condition: newAlertCondition,
      active: true
    };
    
    setAlerts(prev => [alert, ...prev]);
    setShowAlertModal(false);
    setNewAlertPrice('');
    addNotification(`Alert set for ${newAlertPair} at ${newAlertPrice}`, 'success');
  };

  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleConvert = useCallback(() => {
    setIsConverting(true);
    // Simulate API call
    setTimeout(() => {
      const mockRate = fromCurrency === toCurrency ? 1 : (Math.random() * 1.5 + 0.5);
      setExchangeRate(mockRate);
      setConvertedAmount(amount * mockRate);
      setIsConverting(false);
    }, 300);
  }, [fromCurrency, toCurrency, amount]);

  useEffect(() => {
    handleConvert();
  }, [handleConvert]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1D1F] font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-[#EFEFEF] px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Globe className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">FXMaster</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#6F767E]">
          <a href="#" className="text-indigo-600">Dashboard</a>
          <a href="#" className="hover:text-[#1A1D1F] transition-colors">Markets</a>
          <a href="#" className="hover:text-[#1A1D1F] transition-colors">Converter</a>
          <a href="#" className="hover:text-[#1A1D1F] transition-colors">News</a>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowAlertModal(true)}
            className="relative p-2 hover:bg-[#F4F4F4] rounded-full transition-colors"
          >
            <Bell className="w-5 h-5 text-[#6F767E]" />
            {alerts.filter(a => a.active).length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full border-2 border-white" />
            )}
          </button>
          <button className="p-2 hover:bg-[#F4F4F4] rounded-full transition-colors">
            <Search className="w-5 h-5 text-[#6F767E]" />
          </button>
          <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200" />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Market Overview */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Hero Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MAJOR_PAIRS.slice(0, 3).map((pair) => (
              <div key={pair.symbol} className="bg-white p-5 rounded-2xl border border-[#EFEFEF] shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-sm font-semibold text-[#6F767E] uppercase tracking-wider">{pair.symbol}</span>
                  {pair.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-rose-500" />
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{livePrices[pair.symbol]?.toFixed(4) || pair.price.toFixed(4)}</span>
                  <span className={cn(
                    "text-xs font-medium",
                    pair.trend === 'up' ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {pair.change > 0 ? '+' : ''}{pair.change.toFixed(4)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Main Chart */}
          <div className="bg-white p-6 rounded-2xl border border-[#EFEFEF] shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-lg font-bold">EUR/USD Performance</h2>
                <p className="text-sm text-[#6F767E]">Real-time market data for the last 24 hours</p>
              </div>
              <div className="flex bg-[#F4F4F4] p-1 rounded-lg gap-1">
                {['1H', '1D', '1W', '1M'].map((t) => (
                  <button key={t} className={cn(
                    "px-3 py-1 text-xs font-semibold rounded-md transition-all",
                    t === '1D' ? "bg-white shadow-sm text-indigo-600" : "text-[#6F767E] hover:text-[#1A1D1F]"
                  )}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CHART_DATA}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fill: '#6F767E'}} 
                    dy={10}
                  />
                  <YAxis 
                    domain={['dataMin - 0.001', 'dataMax + 0.001']} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 12, fill: '#6F767E'}}
                    dx={-10}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Market List */}
          <div className="bg-white rounded-2xl border border-[#EFEFEF] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#EFEFEF]">
              <h3 className="font-bold">Market Watchlist</h3>
            </div>
            <div className="divide-y divide-[#EFEFEF]">
              {MAJOR_PAIRS.map((pair) => (
                <div key={pair.symbol} className="p-4 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      pair.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                    )}>
                      {pair.trend === 'up' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold">{pair.symbol}</div>
                      <div className="text-xs text-[#6F767E]">Major Pair</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{livePrices[pair.symbol]?.toFixed(4) || pair.price.toFixed(4)}</div>
                    <div className={cn(
                      "text-xs font-medium",
                      pair.trend === 'up' ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {pair.change > 0 ? '+' : ''}{pair.change.toFixed(4)}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6F767E] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Converter & Tools */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Currency Converter Tool */}
          <div id="converter" className="bg-white p-6 rounded-2xl border border-[#EFEFEF] shadow-lg ring-1 ring-black/5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg">Currency Converter</h3>
              <button 
                onClick={handleConvert}
                className="p-2 hover:bg-[#F4F4F4] rounded-full transition-colors"
              >
                <RefreshCw className={cn("w-4 h-4 text-[#6F767E]", isConverting && "animate-spin")} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Amount Input */}
              <div>
                <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">Amount</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-bold text-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-[#6F767E]">
                    {fromCurrency}
                  </div>
                </div>
              </div>

              {/* From Currency */}
              <div>
                <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">From</label>
                <select 
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-semibold focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center -my-2 relative z-10">
                <button 
                  onClick={swapCurrencies}
                  className="bg-white border border-[#EFEFEF] p-3 rounded-full shadow-md hover:shadow-lg hover:scale-110 transition-all text-indigo-600"
                >
                  <ArrowRightLeft className="w-5 h-5 rotate-90" />
                </button>
              </div>

              {/* To Currency */}
              <div>
                <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">To</label>
                <select 
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-semibold focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Result */}
              <div className="pt-6 border-t border-[#EFEFEF] mt-6">
                <div className="text-sm text-[#6F767E] mb-1">Result</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-indigo-600">
                    {isConverting ? '...' : convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="font-bold text-lg text-[#1A1D1F]">{toCurrency}</span>
                </div>
                <div className="text-xs text-[#6F767E] mt-2 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                </div>
              </div>
            </div>
          </div>

          {/* Quick News */}
          <div className="bg-white p-6 rounded-2xl border border-[#EFEFEF] shadow-sm">
            <h3 className="font-bold mb-4">Forex Insights</h3>
            <div className="space-y-4">
              {[
                { title: 'US Inflation Data Beats Expectations', time: '2h ago', impact: 'High' },
                { title: 'ECB Signals Possible Rate Cut in June', time: '4h ago', impact: 'Medium' },
                { title: 'Yen Weakens Against Major Currencies', time: '5h ago', impact: 'High' },
              ].map((news, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded",
                      news.impact === 'High' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                    )}>
                      {news.impact} Impact
                    </span>
                    <span className="text-[10px] text-[#6F767E]">{news.time}</span>
                  </div>
                  <h4 className="text-sm font-semibold group-hover:text-indigo-600 transition-colors">{news.title}</h4>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
              View All News
            </button>
          </div>

          {/* Market Status */}
          <div className="bg-[#1A1D1F] p-6 rounded-2xl text-white">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-medium opacity-60">Market Status</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-emerald-500 uppercase">Open</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="opacity-60">London</span>
                <span className="font-bold">Active</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-60">New York</span>
                <span className="font-bold">Closing Soon</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-60">Tokyo</span>
                <span className="font-bold opacity-40">Closed</span>
              </div>
            </div>
          </div>

          {/* Active Alerts List */}
          {alerts.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-[#EFEFEF] shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Price Alerts</h3>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                  {alerts.filter(a => a.active).length} Active
                </span>
              </div>
              <div className="space-y-3">
                {alerts.map(alert => (
                  <div key={alert.id} className={cn(
                    "p-3 rounded-xl border flex items-center justify-between transition-all",
                    alert.active ? "bg-white border-[#EFEFEF]" : "bg-gray-50 border-transparent opacity-60"
                  )}>
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        alert.active ? "bg-indigo-50 text-indigo-600" : "bg-gray-200 text-gray-500"
                      )}>
                        <Bell className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">{alert.pair}</div>
                        <div className="text-[10px] text-[#6F767E]">
                          {alert.condition === 'above' ? 'Goes above' : 'Goes below'} {alert.targetPrice}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeAlert(alert.id)}
                      className="p-1.5 hover:bg-rose-50 hover:text-rose-500 rounded-lg transition-colors text-[#6F767E]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Alert Modal */}
      <AnimatePresence>
        {showAlertModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAlertModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-[#EFEFEF] flex items-center justify-between bg-indigo-600 text-white">
                <div className="flex items-center gap-3">
                  <Bell className="w-6 h-6" />
                  <h3 className="text-xl font-bold">Set Price Alert</h3>
                </div>
                <button 
                  onClick={() => setShowAlertModal(false)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddAlert} className="p-8 space-y-6">
                <div>
                  <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">Currency Pair</label>
                  <select 
                    value={newAlertPair}
                    onChange={(e) => setNewAlertPair(e.target.value)}
                    className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-semibold focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                  >
                    {MAJOR_PAIRS.map(p => (
                      <option key={p.symbol} value={p.symbol}>{p.symbol}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">Condition</label>
                    <select 
                      value={newAlertCondition}
                      onChange={(e) => setNewAlertCondition(e.target.value as 'above' | 'below')}
                      className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-semibold focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                    >
                      <option value="above">Above</option>
                      <option value="below">Below</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#6F767E] uppercase tracking-wider mb-2 block">Target Price</label>
                    <input 
                      type="number" 
                      step="0.0001"
                      placeholder="1.0850"
                      value={newAlertPrice}
                      onChange={(e) => setNewAlertPrice(e.target.value)}
                      className="w-full bg-[#F4F4F4] border-none rounded-xl py-4 px-4 font-bold focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="bg-indigo-50 p-4 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-700 leading-relaxed">
                    We'll notify you as soon as <strong>{newAlertPair}</strong> goes <strong>{newAlertCondition}</strong> the target price of <strong>{newAlertPrice || '...'}</strong>.
                  </p>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  Create Alert
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications Toast */}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={cn(
                "pointer-events-auto min-w-[300px] p-4 rounded-2xl shadow-2xl flex items-center gap-4 border",
                n.type === 'success' ? "bg-white border-emerald-100" : "bg-indigo-600 border-indigo-500 text-white"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                n.type === 'success' ? "bg-emerald-50 text-emerald-600" : "bg-white/20 text-white"
              )}>
                {n.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
              </div>
              <div className="flex-1 pr-4">
                <p className={cn(
                  "text-sm font-bold",
                  n.type === 'success' ? "text-[#1A1D1F]" : "text-white"
                )}>
                  {n.message}
                </p>
              </div>
              <button 
                onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))}
                className="p-1 hover:bg-black/5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 opacity-60" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <footer className="max-w-7xl mx-auto p-6 mt-12 border-t border-[#EFEFEF] text-center">
        <p className="text-sm text-[#6F767E]">
          © 2026 FXMaster. All market data is delayed by 15 minutes. Trading involves significant risk.
        </p>
      </footer>
    </div>
  );
}
