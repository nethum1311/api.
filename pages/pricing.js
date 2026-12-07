import Navbar from '../components/Navbar';
import { X, Zap, User, Mail, Tag, CreditCard, Upload, Send } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function Pricing() {
  const [paymentMethod, setPaymentMethod] = useState('ezcash');

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex items-center justify-center py-20 px-4">
      <Navbar />
      
      {/* Pricing / Payment Modal Form */}
      <div className="bg-[#0f0f11] border border-gray-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-900/40 to-[#0f0f11] p-6 border-b border-gray-800 relative">
          <Link href="/dashboard" className="absolute top-6 right-6 text-gray-400 hover:text-white"><X size={20}/></Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-red-600 p-2 rounded-xl shadow-[0_0_15px_rgba(220,38,38,0.5)]"><Zap size={20} className="text-white"/></div>
            <span className="text-red-500 text-xs font-bold tracking-widest uppercase">Subscribe Order</span>
          </div>
          <h1 className="text-3xl font-bold">Pro Plan</h1>
        </div>

        {/* Total Amount Box */}
        <div className="p-6">
          <div className="bg-[#050505] border border-gray-800 rounded-2xl p-5 flex justify-between items-center mb-6">
            <div>
              <p className="text-gray-500 text-xs font-semibold tracking-wider mb-1">TOTAL TO PAY</p>
              <p className="text-gray-400 text-sm">/ month</p>
            </div>
            <div className="text-right">
              <h2 className="text-3xl font-extrabold text-white">Rs. 1500 <span className="text-sm font-normal text-red-500">LKR</span></h2>
            </div>
          </div>

          {/* Form Fields */}
          <form className="space-y-5">
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><User size={14}/> NAME</label>
              <input type="text" defaultValue="Ap19" className="w-full bg-[#050505] border border-gray-800 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors" />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><Mail size={14}/> EMAIL OR CONTACT NUMBER</label>
              <input type="text" defaultValue="nethumy94@gmail.com" className="w-full bg-[#050505] border border-gray-800 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors" />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><Tag size={14}/> COUPON CODE <span className="text-gray-600">(optional)</span></label>
              <div className="flex gap-2">
                <input type="text" placeholder="Enter code" className="w-full bg-[#050505] border border-gray-800 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors" />
                <button type="button" className="bg-[#1a1a1a] hover:bg-[#222] border border-gray-700 text-gray-300 font-semibold text-sm px-6 rounded-xl transition-colors">Apply</button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><CreditCard size={14}/> PAYMENT METHOD</label>
              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setPaymentMethod('ezcash')} className={`flex flex-col items-start p-4 rounded-xl border transition-colors ${paymentMethod === 'ezcash' ? 'bg-red-500/10 border-red-500/50 text-white' : 'bg-[#050505] border-gray-800 text-gray-500'}`}>
                  <div className="w-4 h-4 rounded-full border border-current flex items-center justify-center mb-2">
                    {paymentMethod === 'ezcash' && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                  </div>
                  <span className="font-bold text-sm mb-1">Ez Cash</span>
                  <span className="text-xs opacity-70">0776932689</span>
                </button>
                <button type="button" className="flex flex-col items-start p-4 rounded-xl border border-gray-800 bg-[#050505] text-gray-600 cursor-not-allowed">
                  <div className="w-4 h-4 rounded-full border border-current mb-2"></div>
                  <span className="font-bold text-sm mb-1">Bank Transfer</span>
                  <span className="text-xs opacity-70">Coming Soon</span>
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><Upload size={14}/> PAYMENT RECEIPT</label>
              <div className="border border-dashed border-gray-700 bg-[#050505] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-red-500/50 transition-colors">
                <div className="bg-gray-800 p-2 rounded-lg mb-2"><Upload size={20} className="text-gray-400"/></div>
                <p className="text-sm text-gray-300 font-medium">Upload payment proof (image)</p>
                <p className="text-xs text-gray-600 mt-1">PNG · JPG · WEBP — up to 25MB</p>
              </div>
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-3.5 rounded-xl mt-4 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
              <Send size={18}/> Submit Order
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
