import { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { X, Zap, User, Mail, Tag, CreditCard, Upload, Send } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const packages = [
  { id: 1, name: 'Starter Pack', reqs: '2,000', price: 200, desc: 'Perfect for testing' },
  { id: 2, name: 'Pro Plan', reqs: '5,000', price: 400, desc: 'For serious developers', popular: true },
  { id: 3, name: 'Ultimate Plan', reqs: 'Unlimited (30 Days)', price: 700, desc: 'No limits, max speed' },
];

export default function Pricing() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('ezcash');
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setReceipt(reader.result); 
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!receipt) return toast.warning('Please upload the payment receipt.');
    
    setLoading(true);
    const formData = new FormData(e.target);
    
    try {
      await axios.post('/api/orders', {
        name: formData.get('name'),
        email: formData.get('email'),
        packageName: selectedPackage.name,
        price: selectedPackage.price,
        paymentMethod: paymentMethod,
        receiptBase64: receipt
      });
      toast.success('Admin will verify your payment soon.', 'Order submitted');
      setSelectedPackage(null);
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      
      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold mb-4">Upgrade Your Limits</h1>
          <p className="text-gray-400">Choose a package that fits your needs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {packages.map((pkg) => (
            <div key={pkg.id} className={`glass-panel p-8 rounded-3xl relative ${pkg.popular ? 'border-red-500/50 shadow-[0_0_30px_rgba(220,38,38,0.15)]' : ''}`}>
              {pkg.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-bold px-4 py-1 rounded-full">MOST POPULAR</span>}
              <h3 className="text-xl font-bold mb-2">{pkg.name}</h3>
              <p className="text-gray-400 text-sm mb-6">{pkg.desc}</p>
              <div className="text-4xl font-black mb-6">Rs. {pkg.price}</div>
              <ul className="space-y-3 mb-8 text-sm text-gray-300">
                <li className="flex items-center gap-2"><span className="text-red-500">✓</span> {pkg.reqs} Requests</li>
                <li className="flex items-center gap-2"><span className="text-red-500">✓</span> Instant Activation</li>
                <li className="flex items-center gap-2"><span className="text-red-500">✓</span> 24/7 Support</li>
              </ul>
              <button onClick={() => setSelectedPackage(pkg)} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all btn-press">
                Buy Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {selectedPackage && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="glass-panel w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative border border-white/10">
            
            <div className="bg-gradient-to-r from-red-900/40 to-transparent p-6 border-b border-white/5 relative">
              <button onClick={() => setSelectedPackage(null)} className="absolute top-6 right-6 text-gray-400 hover:text-white btn-press"><X size={20}/></button>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-red-600 p-2 rounded-xl shadow-[0_0_15px_rgba(220,38,38,0.5)]"><Zap size={20} className="text-white"/></div>
                <span className="text-red-500 text-xs font-bold tracking-widest uppercase">Subscribe Order</span>
              </div>
              <h1 className="text-3xl font-bold">{selectedPackage.name}</h1>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              <div className="bg-black/60 border border-white/10 rounded-2xl p-5 flex justify-between items-center mb-6">
                <div>
                  <p className="text-gray-500 text-xs font-semibold tracking-wider mb-1">TOTAL TO PAY</p>
                  <p className="text-gray-400 text-sm">/ one-time</p>
                </div>
                <div className="text-right">
                  <h2 className="text-3xl font-extrabold text-white">Rs. {selectedPackage.price} <span className="text-sm font-normal text-red-500">LKR</span></h2>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-1"><User size={14}/> NAME</label>
                  <input name="name" type="text" defaultValue={user?.username} className="w-full bg-black/50 border border-gray-800 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors" required />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-1"><Mail size={14}/> EMAIL</label>
                  <input name="email" type="email" defaultValue={user?.email} className="w-full bg-black/50 border border-gray-800 rounded-xl p-3 text-sm focus:border-red-500 outline-none transition-colors" required />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><CreditCard size={14}/> PAYMENT METHOD</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setPaymentMethod('ezcash')} className={`flex flex-col items-start p-4 rounded-xl border transition-colors btn-press ${paymentMethod === 'ezcash' ? 'bg-red-500/10 border-red-500/50 text-white' : 'bg-black/50 border-gray-800 text-gray-500'}`}>
                      <span className="font-bold text-sm mb-1">Ez Cash</span>
                      <span className="text-xs opacity-70 font-mono">0740021158</span>
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('dialog')} className={`flex flex-col items-start p-4 rounded-xl border transition-colors btn-press ${paymentMethod === 'dialog' ? 'bg-red-500/10 border-red-500/50 text-white' : 'bg-black/50 border-gray-800 text-gray-500'}`}>
                      <span className="font-bold text-sm mb-1">Dialog Reload</span>
                      <span className="text-xs opacity-70 font-mono">0773716255</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-2"><Upload size={14}/> PAYMENT RECEIPT</label>
                  <label className="border border-dashed border-gray-700 bg-black/30 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:border-red-500/50 transition-colors btn-press w-full">
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} required />
                    <div className="bg-gray-800 p-2 rounded-lg mb-2"><Upload size={20} className="text-gray-400"/></div>
                    <p className="text-sm text-gray-300 font-medium">{receipt ? 'Receipt Uploaded!' : 'Upload payment proof (image)'}</p>
                  </label>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-3.5 rounded-xl mt-2 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.3)] btn-press">
                  {loading ? 'Submitting...' : <><Send size={18}/> Submit Order</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
