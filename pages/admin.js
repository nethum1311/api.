import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import axios from 'axios';
import { ShieldAlert, CheckCircle, XCircle, Search } from 'lucide-react';

export default function AdminPanel() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // ඇඩ්මින් නෙවෙයි නම් අල්ලලා එළියට දානවා
    if (user && user.email !== 'ytshaggy04@gmail.com') {
      router.push('/dashboard');
    }
    if (user && user.email === 'ytshaggy04@gmail.com') {
      axios.get('/api/admin/orders')
        .then(res => setOrders(res.data))
        .catch(err => console.error(err));
    }
  }, [user, router]);

  const filteredOrders = orders.filter(o => 
    o.name.toLowerCase().includes(search.toLowerCase()) || 
    o.packageName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <main className="lg:ml-[280px] pt-24 px-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <ShieldAlert className="text-red-500" size={32} />
          <h1 className="text-3xl font-bold">Admin Control Panel</h1>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-red-500/20 mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-3 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or package..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/50 border border-gray-800 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:border-red-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredOrders.map((order) => (
            <div key={order._id} className="glass-panel p-6 rounded-2xl border border-white/5 relative">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-white mb-1">{order.packageName}</h3>
                  <p className="text-gray-400 text-sm">{order.name} ({order.email})</p>
                </div>
                <span className="bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-lg text-xs font-bold border border-yellow-500/20">
                  {order.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl mb-4">
                <span className="text-sm text-gray-400">Amount: <span className="text-white font-bold">Rs. {order.price}</span></span>
                <span className="text-sm text-gray-400">Method: <span className="text-white uppercase">{order.paymentMethod}</span></span>
              </div>

              {/* Receipt Image එක පෙන්නන තැන */}
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Payment Receipt:</p>
                <img src={order.receiptBase64} alt="Receipt" className="w-full h-48 object-contain bg-black rounded-xl border border-white/10" />
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-green-500/10 text-green-500 border border-green-500/20 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-green-500/20 transition-colors btn-press">
                  <CheckCircle size={16} /> Approve
                </button>
                <button className="flex-1 bg-red-500/10 text-red-500 border border-red-500/20 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors btn-press">
                  <XCircle size={16} /> Reject
                </button>
              </div>
            </div>
          ))}
          {filteredOrders.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-500">No orders found.</div>
          )}
        </div>
      </main>
    </div>
  );
}
