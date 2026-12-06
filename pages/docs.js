import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Play, X, Loader2, Key, Search, Copy, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { useRouter } from 'next/router';

// ඔයාගේ හැම API endpoint එකක්ම සහ ඒවායේ default අගයන් මෙතන
const apiEndpoints = [
  // SinhalaSub
  { site: 'sinhalasub', type: 'search', name: 'SinhalaSub — Search', path: '/sinhalasub/search', 
    params: [{ name: 'q', defaultValue: 'spider' }, { name: 'query', defaultValue: 'spider' }] },
  { site: 'sinhalasub', type: 'movie', name: 'SinhalaSub — Movie Info', path: '/sinhalasub/movie', 
    params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'tvshow', name: 'SinhalaSub — TV Show Info', path: '/sinhalasub/tvshow', 
    params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'episode', name: 'SinhalaSub — Episode Info', path: '/sinhalasub/episode', 
    params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/episodes/game-of-thrones-s08e01/' }] },
  { site: 'sinhalasub', type: 'dl', name: 'SinhalaSub — Download Links', path: '/sinhalasub/dl', 
    params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/links/dblodnfudz/' }] },

  // SinhalaCartoons
  { site: 'sinhalacartoons', type: 'search', name: 'SinhalaCartoons — Search', path: '/sinhalacartoons/search', 
    params: [{ name: 'query', defaultValue: 'ben' }, { name: 'q', defaultValue: 'ben' }, { name: 'page', defaultValue: '1' }] },
  { site: 'sinhalacartoons', type: 'info', name: 'SinhalaCartoons — Info', path: '/sinhalacartoons/info', 
    params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
  { site: 'sinhalacartoons', type: 'tvshow', name: 'SinhalaCartoons — TV Show', path: '/sinhalacartoons/tvshow', 
    params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/ben-10-omniverse-season-8/' }, { name: 'ep', defaultValue: '1' }, { name: 'episode', defaultValue: '1' }] },
  { site: 'sinhalacartoons', type: 'dl', name: 'SinhalaCartoons — Download', path: '/sinhalacartoons/dl', 
    params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }, { name: 'ep', defaultValue: '1' }, { name: 'episode', defaultValue: '1' }] },

  // Facebook (Meta)
  { site: 'api/facebook', type: 'dl', name: 'Facebook — Download (V1)', path: '/api/facebook/dl', 
    params: [{ name: 'url', defaultValue: 'https://www.facebook.com/share/v/14ySVDL7DRH/' }] },
  { site: 'api/facebook', type: 'dl', name: 'Facebook — Download (V2)', path: '/api/facebook/dl/v2', 
    params: [{ name: 'url', defaultValue: 'https://www.facebook.com/share/v/14ySVDL7DRH/' }] },

  // TikTok
  { site: 'api/tiktok', type: 'dl', name: 'TikTok — Download', path: '/api/tiktok/dl', 
    params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
  { site: 'api/tiktok', type: 'search', name: 'TikTok — Search', path: '/api/tiktok/search', 
    params: [{ name: 'query', defaultValue: 'car' }, { name: 'q', defaultValue: 'car' }, { name: 'count', defaultValue: '5' }, { name: 'cursor', defaultValue: '0' }, { name: 'limit', defaultValue: '10' }] },

  // YouTube
  { site: 'api/yt', type: 'search', name: 'YouTube — Search', path: '/api/yt/search', 
    params: [{ name: 'q', defaultValue: 'sinhala song' }, { name: 'query', defaultValue: 'sinhala song' }, { name: 'limit', defaultValue: '10' }] },
  { site: 'api', type: 'ytmp3', name: 'YouTube — MP3', path: '/api/ytmp3', 
    params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
];

export default function Docs() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); // Search Bar එකට
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('shaggy_user');
    setUser(null);
    router.push('/login');
  };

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

  // Search කරන වචනයට ගැලපෙන API එකක් විතරක් පෙන්නන්න
  const filteredEndpoints = apiEndpoints.filter(api => 
    api.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    api.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      <div className="flex-1 lg:ml-[280px] w-full overflow-hidden">
        <nav className="border-b border-gray-800/50 p-4 flex justify-between items-center bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu size={24} /></button>
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">API Directory</h2>
          </div>
        </nav>

        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2">API Directory <span className="text-blue-500 text-lg">({apiEndpoints.length} Routes)</span></h1>
            <p className="text-gray-400 text-sm mb-6">Organized by main category. Select an endpoint to test live.</p>
            
            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input 
                type="text"
                placeholder="Search by category, route, title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0f0f13] border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-blue-500 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEndpoints.map((api, i) => (
              <div key={i} className="bg-[#0f0f13] rounded-2xl p-5 border border-gray-800 hover:border-gray-600 transition-colors flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <span className="bg-green-500/10 text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20 uppercase tracking-wider">Active</span>
                  <span className="bg-blue-500/10 text-blue-400 text-[10px] font-bold px-2 py-1 rounded border border-blue-500/20">GET</span>
                </div>
                <h3 className="text-md font-bold text-gray-100 mb-1">{api.name}</h3>
                <p className="text-xs text-gray-500 font-mono mb-4 flex-1">{api.path}</p>
                
                <div className="bg-[#050505] p-2 rounded-lg border border-gray-800 text-[10px] font-mono text-gray-400 truncate mb-4 flex items-center justify-between">
                  <span>https://api.shaggytech.online/api/proxy{api.path}</span>
                  <Copy size={12} className="text-gray-500 cursor-pointer hover:text-white" />
                </div>
                
                <button onClick={() => handleTryLive(api)} className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors">
                  <Play size={14} /> Try Live
                </button>
              </div>
            ))}
            {filteredEndpoints.length === 0 && (
               <div className="col-span-full text-center py-10 text-gray-500">
                 No API endpoints found for "{searchTerm}"
               </div>
            )}
          </div>
        </main>
      </div>

      {/* TRY LIVE MODAL */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-[#0f0f13] w-full max-w-2xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            
            <div className="flex justify-between items-center p-5 border-b border-gray-800 bg-[#121216]">
              <div className="flex items-center gap-3">
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                <h2 className="text-lg font-bold font-mono text-gray-200">{selectedApi.path}</h2>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-gray-800 p-1.5 rounded-lg transition-colors"><X size={18} /></button>
            </div>
            
            <div className="p-5 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Parameters & Authentication</h3>
                
                {selectedApi.params.map((param) => (
                  <div key={param.name}>
                    <label className="block text-xs text-gray-400 mb-1 flex items-center justify-between">
                      {param.name} <span className="bg-gray-800 text-[10px] px-1.5 py-0.5 rounded text-gray-400">QUERY</span>
                    </label>
                    <input 
                      type="text" 
                      value={inputValues[param.name] || ''} 
                      className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 text-sm text-white focus:border-blue-500 outline-none transition-colors"
                      onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                    />
                  </div>
                ))}
                
                <div>
                  <label className="block text-xs text-gray-400 mb-1 flex items-center justify-between">
                    api_key <span className="bg-gray-800 text-[10px] px-1.5 py-0.5 rounded text-gray-400">HEADER / QUERY</span>
                  </label>
                  <div className="relative">
                    <input type="text" readOnly value={user ? user.apiKey : "Please login"} 
                      className={`w-full bg-[#050505] border border-gray-700 rounded-lg p-3 text-sm outline-none ${user ? 'text-green-400 font-mono' : 'text-red-400'}`} />
                    {user && <CheckCircle2 size={16} className="absolute right-3 top-3 text-green-500" />}
                  </div>
                </div>
              </div>

              {/* URL Preview */}
              <div className="mt-5 bg-[#050505] p-3 rounded-lg border border-gray-800 text-xs font-mono text-gray-400 truncate flex justify-between items-center">
                <span>https://api.shaggytech.online/api/proxy{selectedApi.path}?{new URLSearchParams(inputValues).toString()}&api_key=...</span>
                <button className="bg-gray-800 px-3 py-1.5 rounded text-gray-300 hover:text-white ml-2 whitespace-nowrap">Copy URL</button>
              </div>

              <button onClick={sendRequest} disabled={loading || !user} 
                className="w-full mt-6 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Live Request'}
              </button>

              {/* Response Area */}
              {response && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className={response.error ? "text-red-400 text-xs font-bold" : "text-green-400 text-xs font-bold"}>{response.error ? "✗ Error" : "✓ HTTP 200"}</span>
                    <button onClick={() => navigator.clipboard.writeText(JSON.stringify(response, null, 2))} className="text-[10px] bg-gray-800 px-2 py-1 rounded text-gray-300 hover:text-white flex items-center gap-1 transition-colors"><Copy size={12}/> Copy Response</button>
                  </div>
                  <pre className="bg-[#050505] p-4 rounded-xl border border-gray-800 text-green-300 text-xs overflow-auto max-h-64 font-mono custom-scrollbar">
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
