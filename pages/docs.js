import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Play, X, Loader2, Copy, CheckCircle2, Search, Code, Terminal, FileJson } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const apiEndpoints = [
  // SinhalaSub
  { site: 'sinhalasub', type: 'search', name: 'SinhalaSub Search', path: '/v1/media/search', params: [{ name: 'q', defaultValue: 'spider' }] },
  { site: 'sinhalasub', type: 'movie', name: 'SinhalaSub Movie', path: '/v1/media/movie', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'tvshow', name: 'SinhalaSub TV Show', path: '/v1/media/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'episode', name: 'SinhalaSub Episode', path: '/v1/media/episode', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/episodes/game-of-thrones-s08e01/' }] },
  { site: 'sinhalasub', type: 'dl', name: 'SinhalaSub Download', path: '/v1/media/dl', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/links/dblodnfudz/' }] },

  // CineSubz
  { site: 'cinesubz', type: 'search', name: 'CineSubz Search', path: '/v1/cine/search', params: [{ name: 'q', defaultValue: 'spider' }] },
  { site: 'cinesubz', type: 'movie', name: 'CineSubz Movie', path: '/v1/cine/movie', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/movies/spider-man-brand-new-day-2026-sinhala-subtitles/' }] },
  { site: 'cinesubz', type: 'tvshow', name: 'CineSubz TV Show', path: '/v1/cine/tvshow', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
  { site: 'cinesubz', type: 'episode', name: 'CineSubz Episode', path: '/v1/cine/episode', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/episodes/game-of-thrones-s01-e01/' }] },
  { site: 'cinesubz', type: 'dl', name: 'CineSubz Download', path: '/v1/cine/dl', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/zt-links/okeb01c4os/' }] },

  // CineVibes
  { site: 'cinevibes', type: 'search', name: 'CineVibes Search', path: '/v1/vibes/search', params: [{ name: 'q', defaultValue: 'microstar' }] },
  { site: 'cinevibes', type: 'info', name: 'CineVibes Info', path: '/v1/vibes/info', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
  { site: 'cinevibes', type: 'tvshow', name: 'CineVibes TV Show', path: '/v1/vibes/tvshow', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/tv-show/the-legend-of-korra-2012' }] },
  { site: 'cinevibes', type: 'episode', name: 'CineVibes Episode', path: '/v1/vibes/episode', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/episode/the-legend-of-korra-2012/1x1' }] },
  { site: 'cinevibes', type: 'dl', name: 'CineVibes Download', path: '/v1/vibes/dl', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },

  // Cartoons
  { site: 'sinhalacartoons', type: 'search', name: 'Cartoons Search', path: '/v1/cartoons/search', params: [{ name: 'q', defaultValue: 'ben' }] },
  { site: 'sinhalacartoons', type: 'info', name: 'Cartoons Info', path: '/v1/cartoons/info', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
  { site: 'sinhalacartoons', type: 'tvshow', name: 'Cartoons TV Show', path: '/v1/cartoons/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/ben-10-omniverse-season-8/' }] },
  { site: 'sinhalacartoons', type: 'dl', name: 'Cartoons Download', path: '/v1/cartoons/dl', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },

  // Social & AI (Supun)
  { site: 'api/tiktok', type: 'dl', name: 'TikTok Download', path: '/v1/social/tiktok', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
  { site: 'api/tiktok', type: 'search', name: 'TikTok Search', path: '/v1/social/tiktok-search', params: [{ name: 'q', defaultValue: 'car' }] },
  { site: 'api/download/facebook', type: 'dl', name: 'Facebook Download', path: '/v1/social/fb', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/facebook/videos/10153231379946729/' }] },
  { site: 'api/ai/ai', type: 'openai', name: 'AI Chat', path: '/v1/ai/chat', params: [{ name: 'q', defaultValue: 'Hi' }] },
  { site: 'api/pastpapers', type: 'pastpapers', name: 'Pastpapers Search', path: '/v1/papers/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
  
  // YouTube
  { site: 'api/yt', type: 'search', name: 'YouTube Search', path: '/v1/yt/search', params: [{ name: 'q', defaultValue: 'sinhala song' }] },
  { site: 'api', type: 'ytmp3', name: 'YouTube MP3', path: '/v1/yt/mp3', params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
  { site: 'api/download/ytmp4', type: 'dl', name: 'YouTube MP4', path: '/v1/yt/mp4', params: [{ name: 'url', defaultValue: 'https://youtu.be/rQ56DAQRhNs' }] },
];

export default function Docs() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, mutate } = useAuth(); 
  
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [activeTab, setActiveTab] = useState('response'); 
  const [copiedType, setCopiedType] = useState(null); 

  const handleTryLive = (api) => {
    setSelectedApi(api);
    setResponse(null);
    setActiveTab('response');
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
    setActiveTab('response'); 
    try {
      const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
      const res = await axios.get(`/api/proxy${selectedApi.path}?${queryParams}`);
      setResponse(res.data);
      
      if (!res.data.error) {
        mutate(); 
      }
    } catch (error) {
      setResponse(error.response?.data || { error: "Request failed" });
    }
    setLoading(false);
  };

  const getLiveUrl = () => {
    if (!selectedApi || !user) return '';
    const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://free.shaggytech.online';
    return `${domain}/api/proxy${selectedApi.path}?${queryParams}`;
  };

  const getCurl = () => `curl -X GET "${getLiveUrl()}"`;
  const getFetch = () => `fetch("${getLiveUrl()}")\n  .then(response => response.json())\n  .then(data => console.log(data))\n  .catch(error => console.error(error));`;

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const filteredEndpoints = apiEndpoints.filter(api => 
    api.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    api.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 relative">
        <main className="p-4 md:p-10 max-w-6xl mx-auto relative z-10">
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">API Directory</h1>
              <p className="text-gray-400 text-sm">Select an endpoint to test live. ({filteredEndpoints.length} routes)</p>
            </div>
            {user && (
              <div className="bg-red-500/10 border border-red-500/30 px-4 py-2 rounded-xl flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
                <span className="text-red-500 font-bold">{user.requestsRemaining}</span>
                <span className="text-xs text-gray-400">Requests Left</span>
              </div>
            )}
          </div>
          
          <div className="relative max-w-md mb-8">
            <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" placeholder="Search API..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-[#0f0f11] border border-gray-800 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-colors" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEndpoints.map((api, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl flex flex-col hover:border-red-500/50 transition-colors group">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-green-500/10 text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20">ACTIVE</span>
                  <span className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-500/20">GET</span>
                </div>
                <h3 className="text-lg font-bold mb-1 group-hover:text-red-400 transition-colors">{api.name}</h3>
                <p className="text-xs text-gray-500 font-mono mb-4 flex-1 break-all">{api.path}</p>
                <button onClick={() => handleTryLive(api)} className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white text-sm font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all btn-press shadow-lg shadow-red-900/20">
                  <Play size={14} /> Try Live
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>

      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 md:p-4 z-[100]">
          <div className="bg-[#0a0a0c] w-full max-w-4xl rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(220,38,38,0.15)] flex flex-col max-h-[90vh] overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-[#0f0f11]/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-red-500/20 p-2 rounded-lg"><Code size={18} className="text-red-500"/></div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedApi.name}</h2>
                  <p className="text-xs text-gray-400 font-mono">GET {selectedApi.path}</p>
                </div>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-white/5 p-2 rounded-xl btn-press"><X size={20} /></button>
            </div>
            
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              <div className="w-full md:w-[45%] flex flex-col border-b md:border-b-0 md:border-r border-white/5 bg-[#0f0f11]/30 h-[50vh] md:h-auto overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">REQUEST URL</label>
                    <div className="bg-black/60 border border-gray-800 rounded-xl p-3 flex flex-col gap-3">
                      <code className="text-cyan-400 text-[11px] break-all font-mono">{getLiveUrl() || "Please login"}</code>
                      <button onClick={() => handleCopy(getLiveUrl(), 'url')} className="self-end bg-[#1a1a20] hover:bg-[#25252a] text-gray-300 text-xs font-bold py-1.5 px-4 rounded-lg flex items-center gap-2 btn-press">
                        {copiedType === 'url' ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />} {copiedType === 'url' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4 mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">PARAMETERS</label>
                    {selectedApi.params.map((param) => (
                      <div key={param.name}>
                        <label className="block text-xs font-semibold text-gray-400 mb-1">{param.name}</label>
                        <input type="text" value={inputValues[param.name] || ''} className="w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:border-red-500 outline-none font-mono" onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">API KEY (AUTO)</label>
                    <input type="text" readOnly value={user ? user.apiKey : "Please login"} className="w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm text-red-400 outline-none font-mono" />
                  </div>
                </div>
                <div className="p-6 pt-0 mt-auto shrink-0">
                  <button onClick={sendRequest} disabled={loading || !user} className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 btn-press disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />} Send Request
                  </button>
                </div>
              </div>

              <div className="w-full md:w-[55%] flex flex-col bg-[#050505] h-[50vh] md:h-auto overflow-hidden">
                <div className="p-4 pb-0 shrink-0">
                  <div className="flex gap-2 bg-[#0f0f11] p-1 rounded-xl border border-white/5">
                    {['response', 'curl', 'fetch'].map(tab => (
                      <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg capitalize ${activeTab === tab ? 'bg-red-500/20 text-red-400' : 'text-gray-500'}`}>{tab}</button>
                    ))}
                  </div>
                </div>
                <div className="flex-1 p-4 relative overflow-hidden">
                  <div className="w-full h-full relative rounded-2xl border border-white/10 bg-[#0a0a0c] overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                      <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div><div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div><div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div></div>
                      <span className="text-[10px] text-gray-500 font-mono">{activeTab === 'response' ? 'output.json' : activeTab === 'curl' ? 'request.sh' : 'script.js'}</span>
                      <button onClick={() => handleCopy(activeTab === 'response' ? JSON.stringify(response, null, 2) : activeTab === 'curl' ? getCurl() : getFetch(), activeTab)} className="text-gray-400 hover:text-white btn-press">{copiedType === activeTab ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />}</button>
                    </div>
                    <div className="flex-1 overflow-auto custom-scrollbar p-4">
                      {activeTab === 'response' && (loading ? <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-red-500" size={32} /></div> : response ? <pre className="text-green-400 text-xs font-mono whitespace-pre-wrap break-all">{JSON.stringify(response, null, 2)}</pre> : <div className="text-gray-600 text-center mt-10">Click "Send Request"</div>)}
                      {activeTab === 'curl' && <pre className="text-cyan-400 text-xs font-mono whitespace-pre-wrap break-all">{getCurl()}</pre>}
                      {activeTab === 'fetch' && <pre className="text-yellow-400 text-xs font-mono whitespace-pre-wrap break-all">{getFetch()}</pre>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
