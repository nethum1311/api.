import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Users, Plus, Search, CheckCircle2, X } from 'lucide-react';
import { useRouter } from 'next/router';
import axios from 'axios';

export default function AdminPanel() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Coins Add කරන Modal එකට
  const [selectedUser, setSelectedUser] = useState(null);
  const [coinAmount, setCoinAmount] = useState('1000');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      
      // ඔයාගේ Admin Username එක මෙතන දාන්න (උදා: 'nethum')
      if (parsedUser.username !== 'nethum') {
        router.push('/'); // Admin නෙවෙයි නම් Home යනවා
      } else {
        fetchUsers();
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/admin/users');
      setUsersList(res.data);
    } catch (error) {
      console.error("Failed to fetch users");
    }
  };

  const handleAddCoins = async () => {
    setLoading(true);
    try {
      await axios.post('/api/admin/add-coins', {
        username: selectedUser.username,
        amount: parseInt(coinAmount),
        adminKey: "0784224161" // ඔයාගේ Admin Key එක
      });
      alert(`Successfully added ${coinAmount} coins to ${selectedUser.username}`);
      setIsModalOpen(false);
      fetchUsers(); // ලිස්ට් එක අප්ඩේට් කරන්න
    } catch (error) {
      alert(error.response?.data?.error || "Failed to add coins");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('shaggy_user');
    router.push('/login');
  };

  const filteredUsers = usersList.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      <div className="flex-1 lg:ml-[280px] w-full overflow-hidden">
        <nav className="border-b border-gray-800/50 p-4 flex justify-between items-center bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu size={24} /></button>
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">Admin Control Panel</h2>
          </div>
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-1.5 rounded-full text-xs font-bold">
            ADMIN MODE
          </div>
        </nav>

        <main className="p-4 md:p-8 max-w-6xl mx-auto">
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="text-gray-400 mb-2 flex items-center gap-2"><Users size={16}/> Total Users</div>
              <div className="text-3xl font-bold">{usersList.length}</div>
            </div>
          </div>

          {/* User Table */}
          <div className="bg-[#0f0f13] rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-5 border-b border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="font-bold text-lg">Manage Users</h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input 
                  type="text" 
                  placeholder="Search username..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#050505] border border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#050505] text-gray-400 text-xs uppercase tracking-wider border-b border-gray-800">
                    <th className="p-4 font-medium">Username</th>
                    <th className="p-4 font-medium">Requests Remaining</th>
                    <th className="p-4 font-medium">Role</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-800/20 transition-colors">
                      <td className="p-4 font-medium text-white">{u.username}</td>
                      <td className="p-4">
                        <span className="bg-green-500/10 text-green-400 px-2 py-1 rounded text-sm font-mono border border-green-500/20">
                          {u.requestsRemaining}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400 text-sm">{u.role || 'user'}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => { setSelectedUser(u); setIsModalOpen(true); }}
                          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 ml-auto transition-colors"
                        >
                          <Plus size={14} /> Add Coins
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan="4" className="p-8 text-center text-gray-500">No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Add Coins Modal */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-[#0f0f13] w-full max-w-md rounded-2xl border border-gray-700 shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Add Requests</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white bg-gray-800 p-1.5 rounded-lg"><X size={18} /></button>
            </div>
            
            <div className="bg-[#050505] p-4 rounded-xl border border-gray-800 mb-6">
              <p className="text-sm text-gray-400 mb-1">Target User</p>
              <p className="font-bold text-lg">{selectedUser.username}</p>
              <p className="text-xs text-gray-500 mt-1">Currently has: {selectedUser.requestsRemaining} requests</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2">Amount of Requests (Coins)</label>
              <input 
                type="number" 
                value={coinAmount} 
                onChange={(e) => setCoinAmount(e.target.value)}
                className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 text-white focus:border-blue-500 outline-none text-lg font-mono"
              />
              <div className="flex gap-2 mt-2">
                {[500, 1000, 2000, 5000].map(amt => (
                  <button key={amt} onClick={() => setCoinAmount(amt.toString())} className="flex-1 bg-gray-800 hover:bg-gray-700 py-1 rounded text-xs">
                    +{amt}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleAddCoins} 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 transition-colors"
            >
              {loading ? 'Adding...' : <><CheckCircle2 size={18} /> Confirm Add</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
