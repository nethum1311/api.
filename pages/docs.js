import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Play, X, Loader2, Copy, CheckCircle2, Search } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const apiEndpoints = [
  { site: 'sinhalasub', type: 'search', name: 'SinhalaSub Search', path: '/sinhalasub/search', params: [{ name: 'q', defaultValue: 'spider' }, { name: 'query', defaultValue: 'spider' }] },
  { site: 'sinhalasub', type: 'movie', name: 'SinhalaSub Movie Info', path: '/sinhalasub/movie', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
  { site: 'sinhalacartoons', type: 'search', name: 'SinhalaCartoons Search', path: '/sinhalacartoons/search', params: [{ name: 'query', defaultValue: 'ben' }, { name: 'q', defaultValue: 'ben' }] },
  { site: 'api/facebook', type: 'dl', name: 'Facebook Download', path: '/api/facebook/dl', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/share/v/14ySVDL7DRH/' }] },
  { site: 'api/tiktok', type: 'dl', name: 'TikTok Download', path: '/api/tiktok/dl', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
];

export default function Docs() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth(); // ලොග් වෙච්ච යූසර් ව මෙතනින් ගන්නවා
  
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleTryLive = (api) => {
    setSelectedApi(api);
    setResponse(null);
    const initialValues = {};
    api.params.forEach(param => {
      initialValues[param.name] = param.defaultValue;
    });
    setInputValues(initialValues);
  };

  const sendRequest = async () => {
    if (!user) return alert("Please login first.");
    setLoading(true);
    setResponse(null);
    try {
      const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
      const res = await axios.get(`/api/proxy${selectedApi.path}?${queryParams}`);
      setResponse(res.data);
    } catch (error) {
      setResponse(error.response?.data || { error: "Request failed" });
    }
    setLoading(false);
  };

  const filteredEndpoints = apiEndpoints.filter(api => 
    api.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    api.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0">
        <main className="p-4 md:p-10 max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">API Directory</h1>
            <p className="text-gray-400 text-sm mb-6">Select an endpoint to test live.</p>
            
            <div className="relative max-w-md">
              <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input 
                type="text"
                placeholder="Search API..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0f0f11] border border-gray-800 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEndpoints.map((api, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl flex flex-col hover:border-red-500/30 transition-colors">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-green-500/10 text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20">ACTIVE</span>
                  <span className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-500/20">GET</span>
                </div>
                <h3 className="text-lg font-bold mb-1">{api.name}</h3>
                <p className="text-xs text-gray-500 font-mono mb-4 flex-1">{api.path}</p>
                
                <button onClick={() => handleTryLive(api)} className="w-full bg-red-600 hover:bg-red-500 text-white text-sm font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all btn-press">
                  <Play size={14} /> Try Live
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* TRY LIVE MODAL */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            
            <div className="flex justify-between items-center p-5 border-b border-white/5 bg-black/40">
              <div className="flex items-center gap-3">
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                <h2 className="text-lg font-bold font-mono text-gray-200">{selectedApi.path}</h2>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-white/5 p-1.5 rounded-lg btn-press"><X size={18} /></button>
            </div>
            
            <div className="p-5 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                {selectedApi.params.map((param) => (
                  <div key={param.name}>
                    <label className="block text-xs font-bold text-gray-400 mb-1">{param.name} <span className="bg-gray-800 text-[10px] px-1.5 py-0.5 rounded ml-2">QUERY</span></label>
                    <input type="text" value={inputValues[param.name] || ''} 
                      className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-sm text-white focus:border-red-500 outline-none transition-colors"
                      onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                    />
                  </div>
                ))}
                
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 flex items-center justify-between">
                    api_key <span className="bg-gray-800 text-[10px] px-1.5 py-0.5 rounded text-gray-400">HEADER / QUERY</span>
                  </label>
                  <div className="relative">
                    {/* මෙතන තමයි ලොග් වෙච්ච යූසර්ගේ API Key එක එන්නේ */}
                    <input type="text" readOnly value={user ? user.apiKey : "Please login"} 
                      className={`w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-sm outline-none ${user ? 'text-green-400 font-mono' : 'text-red-400'}`} />
                    {user && <CheckCircle2 size={16} className="absolute right-3 top-3 text-green-500" />}
                  </div>
                </div>
              </div>

              <button onClick={sendRequest} disabled={loading || !user} 
                className="w-full mt-6 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-all btn-press">
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Live Request'}
              </button>

              {response && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className={response.error ? "text-red-400 text-xs font-bold" : "text-green-400 text-xs font-bold"}>{response.error ? "✗ Error" : "✓ HTTP 200"}</span>
                    <button onClick={() => navigator.clipboard.writeText(JSON.stringify(response, null, 2))} className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-300 hover:text-white flex items-center gap-1 btn-press"><Copy size={12}/> Copy</button>
                  </div>
                  <pre className="bg-black/50 p-4 rounded-xl border border-white/5 text-green-300 text-xs overflow-auto max-h-64 font-mono custom-scrollbar">
                    {JSON.stringify(response, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
