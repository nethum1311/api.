import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, CheckCircle, Zap } from 'lucide-react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useToast } from '../components/Toast';

const plans = [
  { name: 'Starter', reqs: '2000', price: '200', color: 'border-blue-500/30' },
  { name: 'Pro', reqs: '5000', price: '400', color: 'border-purple-500/30', popular: true },
  { name: 'Unlimited', reqs: 'Unlimited', duration: '30 Days', price: '700', color: 'border-yellow-500/30' },
];

export default function Shop() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleBuy = (plan) => {
    // මෙතනදී අපි Telegram Bot එකට request එකක් යවනවා Payment එක verify කරන්න
    // ඒත් දැනට අපි alert එකක් දාමු
    toast.info(`Contact the admin on Telegram to pay Rs. ${plan.price} for the ${plan.name} plan.`, 'Complete your payment');
    window.open('https://t.me/yourtelegramusername', '_blank'); // ඔයාගේ ටෙලිග්‍රෑම් ලින්ක් එක දාන්න
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={() => { localStorage.clear(); router.push('/login'); }} />
      
      <div className="flex-1 lg:ml-[280px] p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Upgrade Your Limits 🚀</h1>
          <p className="text-gray-400">Buy request coins to keep your bots and apps running without limits.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <div key={i} className={`bg-[#0f0f13] p-8 rounded-3xl border ${plan.color} relative hover:-translate-y-2 transition-transform duration-300 shadow-xl ${plan.popular ? 'ring-2 ring-purple-500' : ''}`}>
              {plan.popular && <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs font-bold px-4 py-1 rounded-full">MOST POPULAR</span>}
              
              <h3 className="text-xl font-bold text-gray-300 mb-2">{plan.name}</h3>
              <div className="flex items-end gap-1 mb-6">
                <span className="text-4xl font-extrabold text-white">Rs. {plan.price}</span>
                <span className="text-gray-500 mb-1">/ {plan.duration || 'One-time'}</span>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-2 text-gray-300"><CheckCircle size={18} className="text-green-500"/> {plan.reqs} Requests</li>
                <li className="flex items-center gap-2 text-gray-300"><CheckCircle size={18} className="text-green-500"/> Instant Activation</li>
                <li className="flex items-center gap-2 text-gray-300"><CheckCircle size={18} className="text-green-500"/> 24/7 Support</li>
              </ul>

              <button onClick={() => handleBuy(plan)} className="w-full bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors flex justify-center items-center gap-2">
                <Zap size={18} /> Buy Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
