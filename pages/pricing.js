import Navbar from '../components/Navbar';
import { X, Zap, User, Mail, Tag, CreditCard, Upload, Send } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function Pricing() {
  const [paymentMethod, setPaymentMethod] = useState('ezcash');

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex items-center justify-center py-24 px-4 relative overflow-hidden">
      <Navbar />
      
      {/* Background Glow */}
      <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-red-900/20 rounded-full blur-[120px] animate-slow-float pointer-events-none"></div>
      
      <div className="glass-panel w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative z-10 mt-10">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-900/40 to-transparent p-8 border-b border-white/5 relative">
          <Link href="/dashboard" className="absolute top-8 right-8 text-gray-400 hover:text-white transition-colors"><X size={24}/></Link>
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-red-600 p-2.5 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)] animate-glow"><Zap size={22} className="text-white"/></div>
            <span className="text-red-500 text-xs font-bold tracking-widest uppercase">Subscribe Order</span>
          </div>
          <h1 className="text-4xl font-extrabold">Pro Plan</h1>
        </div>

        {/* Total Amount Box */}
        <div className="p-8">
          <div className="bg-black/50 border border-white/5 rounded-2xl p-6 flex justify-between items-center mb-8 shadow-inner">
            <div>
              <p className="text-gray-400 text-xs font-bold tracking-wider mb-1 uppercase">Total to pay</p>
              <p className="text-gray-500 text-sm">/ month</p>
            </div>
            <div className="text-right">
              <h2 className="text-4xl font-black text-white">Rs. 1500 <span className="text-sm font-medium text-red-500">LKR</span></h2>
            </div>
          </div>

          {/* Form Fields */}
          <form className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide"><User size={14}/> Name</label>
              <input type="text" placeholder="Your Name" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all duration-300" required />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide"><Mail size={14}/> Email or Contact Number</label>
              <input type="text" placeholder="Your Email or Phone" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all duration-300" required />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide"><Tag size={14}/> Coupon Code <span className="text-gray-600">(optional)</span></label>
              <div className="flex gap-3">
                <input type="text" placeholder="Enter code" className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all duration-300" />
                <button type="button" className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-bold text-sm px-8 rounded-xl transition-all duration-300">Apply</button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-3 uppercase tracking-wide"><CreditCard size={14}/> Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setPaymentMethod('ezcash')} className={`flex flex-col items-start p-5 rounded-xl border transition-all duration-300 ${paymentMethod === 'ezcash' ? 'bg-red-500/10 border-red-500/50 text-white shadow-[0_0_15px_rgba(220,38,38,0.2)]' : 'bg-black/50 border-white/10 text-gray-500 hover:border-white/20'}`}>
                  <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center mb-3">
                    {paymentMethod === 'ezcash' && <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>}
                  </div>
                  <span className="font-bold text-sm mb-1">Ez Cash</span>
                  <span className="text-xs opacity-70 font-mono">0784224161</span> 
                </button>
                <button type="button" className="flex flex-col items-start p-5 rounded-xl border border-white/5 bg-black/20 text-gray-600 cursor-not-allowed">
                  <div className="w-5 h-5 rounded-full border-2 border-current mb-3"></div>
                  <span className="font-bold text-sm mb-1">Bank Transfer</span>
                  <span className="text-xs opacity-70">Coming Soon</span>
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-3 uppercase tracking-wide"><Upload size={14}/> Payment Receipt</label>
              <div className="border border-dashed border-white/20 bg-black/30 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-red-500/50 hover:bg-red-500/5 transition-all duration-300 group">
                <div className="bg-white/5 p-3 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300"><Upload size={24} className="text-gray-400"/></div>
                <p className="text-sm text-gray-200 font-semibold">Upload payment proof (image)</p>
                <p className="text-xs text-gray-500 mt-1">PNG · JPG · WEBP — up to 25MB</p>
              </div>
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-4 rounded-xl mt-4 transition-all duration-500 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)]">
              <Send size={18}/> Submit Order
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
