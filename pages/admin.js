import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import axios from 'axios';
import { ShieldAlert, CheckCircle, XCircle, Search, MessageSquare } from 'lucide-react';

export default function AdminPanel() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'reports'
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.email !== 'ytshaggy04@gmail.com')) {
      router.push('/dashboard');
    }
    if (user && user.email === 'ytshaggy04@gmail.com') {
      fetchData();
    }
  }, [user, loading, router]);

  const fetchData = async () => {
    const resOrders = await axios.get('/api/admin/orders');
    const resReports = await axios.get('/api/admin/reports');
    setOrders(resOrders.data);
    setReports(resReports.data);
  };

  const handleApprove = async (orderId) => {
    try {
      await axios.post('/api/admin/approve-order', { orderId });
      alert("Approved and Coins Added successfully!");
      fetchData(); // Refresh list
    } catch (error) {
      alert("Failed to approve");
    }
  };

  const filteredOrders = orders.filter(o => o.name?.toLowerCase().includes(search.toLowerCase()) || o.packageName?.toLowerCase().includes(search.toLowerCase()));

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="flex items-center gap-3 mb-8">
          <ShieldAlert className="text-red-500" size={32} />
          <h1 className="text-3xl font-bold">Admin Control Panel</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button onClick={() => setActiveTab('orders')} className={`px-6 py-2 rounded-xl font-bold btn-press ${activeTab === 'orders' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>Manage Orders</button>
          <button onClick={() => setActiveTab('reports')} className={`px-6 py-2 rounded-xl font-bold btn-press ${activeTab === 'reports' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>User Reports</button>
        </div>

        {activeTab === 'orders' && (
          <>
            <div className="glass-panel p-4 rounded-2xl mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-3 text-gray-500" size={18} />
                <input type="text" placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-black/50 border border-gray-800 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:border-red-500 outline-none" />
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
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${order.status === 'Approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="bg-black/40 p-3 rounded-xl mb-4 text-sm">
                    Amount: <span className="text-white font-bold">Rs. {order.price}</span> | Method: <span className="text-white uppercase">{order.paymentMethod}</span>
                  </div>

                  {order.receiptBase64 && (
                    <img src={order.receiptBase64} alt="Receipt" className="w-full h-40 object-contain bg-black rounded-xl border border-white/10 mb-4" />
                  )}

                  {order.status === 'Pending' && (
                    <button onClick={() => handleApprove(order._id)} className="w-full bg-green-600 hover:bg-green-500 text-white py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 btn-press transition-colors">
                      <CheckCircle size={16} /> Approve & Give Coins
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 gap-4">
            {reports.map((report) => (
              <div key={report._id} className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4">
                <div className="bg-red-500/10 p-3 rounded-xl h-fit"><MessageSquare className="text-red-500" size={20}/></div>
                <div>
                  <h3 className="font-bold text-lg text-white mb-1">{report.email}</h3>
                  <p className="text-gray-300">{report.message}</p>
                  <p className="text-xs text-gray-500 mt-2">{new Date(report.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
