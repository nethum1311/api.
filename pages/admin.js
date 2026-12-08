import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import axios from 'axios';
import { ShieldAlert, CheckCircle, Search, MessageSquare, Users, Plus, LogOut } from 'lucide-react';

export default function AdminPanel() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Role එක 'admin' නෙවෙයි නම් අල්ලලා එළියට දානවා
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/dashboard');
    }
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user, loading, router]);

  const fetchData = async () => {
    try {
      const resOrders = await axios.get('/api/admin/orders');
      const resReports = await axios.get('/api/admin/reports');
      const resUsers = await axios.get('/api/admin/users');
      setOrders(resOrders.data);
      setReports(resReports.data);
      setUsers(resUsers.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleApprove = async (orderId) => {
    try {
      await axios.post('/api/admin/approve-order', { orderId });
      alert("Approved!");
      fetchData();
    } catch (error) { alert("Failed"); }
  };

  const handleAddCoins = async (userId) => {
    const amount = prompt("Enter amount of coins to add:");
    if (!amount) return;
    try {
      await axios.post('/api/admin/users', { userId, amount });
      alert("Coins Added!");
      fetchData();
    } catch (error) { alert("Failed"); }
  };

  const handleForceLogout = async (userId) => {
    if (!confirm("Are you sure you want to force logout this user?")) return;
    try {
      await axios.post('/api/admin/logout-user', { userId });
      alert("User logged out successfully!");
    } catch (error) { alert("Failed to logout user."); }
  };

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="flex items-center gap-3 mb-8">
          <ShieldAlert className="text-red-500" size={32} />
          <h1 className="text-3xl font-bold">Admin Panel</h1>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <button onClick={() => setActiveTab('orders')} className={`px-6 py-2 rounded-xl font-bold btn-press ${activeTab === 'orders' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>Orders</button>
          <button onClick={() => setActiveTab('users')} className={`px-6 py-2 rounded-xl font-bold btn-press ${activeTab === 'users' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>Manage Users</button>
          <button onClick={() => setActiveTab('reports')} className={`px-6 py-2 rounded-xl font-bold btn-press ${activeTab === 'reports' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>Reports</button>
        </div>

        <div className="glass-panel p-4 rounded-2xl mb-6 relative max-w-md">
          <Search className="absolute left-4 top-3 text-gray-500" size={18} />
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-black/50 border border-gray-800 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:border-red-500 outline-none" />
        </div>

        {activeTab === 'orders' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orders.map((order) => (
              <div key={order._id} className="glass-panel p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-white mb-1">{order.packageName}</h3>
                    <p className="text-gray-400 text-sm">{order.name} ({order.email})</p>
                  </div>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold ${order.status === 'Approved' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>{order.status}</span>
                </div>
                {order.receiptBase64 && <img src={order.receiptBase64} className="w-full h-40 object-contain bg-black rounded-xl mb-4" />}
                {order.status === 'Pending' && (
                  <button onClick={() => handleApprove(order._id)} className="w-full bg-green-600 text-white py-2 rounded-xl text-sm font-bold btn-press">Approve</button>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((u) => (
              <div key={u._id} className="glass-panel p-6 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center font-bold text-lg">{u.username.charAt(0).toUpperCase()}</div>
                  <div>
                    <h3 className="font-bold text-white">{u.username}</h3>
                    <p className="text-xs text-gray-400 truncate w-32">{u.email}</p>
                  </div>
                </div>
                <div className="bg-black/50 p-3 rounded-xl mb-4 flex justify-between items-center border border-white/5">
                  <span className="text-sm text-gray-400">Coins:</span>
                  <span className="font-bold text-green-400">{u.requestsRemaining}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAddCoins(u._id)} className="flex-1 bg-red-600/20 text-red-400 border border-red-500/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 btn-press">
                    <Plus size={14} /> Add Coins
                  </button>
                  <button onClick={() => handleForceLogout(u._id)} className="flex-1 bg-orange-600/20 text-orange-400 border border-orange-500/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 btn-press">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="grid gap-4">
            {reports.map((report) => (
              <div key={report._id} className="glass-panel p-6 rounded-2xl flex gap-4">
                <div className="bg-red-500/10 p-3 rounded-xl h-fit"><MessageSquare className="text-red-500" size={20}/></div>
                <div>
                  <h3 className="font-bold text-lg">{report.email}</h3>
                  <p className="text-gray-300">{report.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
