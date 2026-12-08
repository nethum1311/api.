import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Play, X, Loader2, Copy, CheckCircle2, Search, Code, Terminal, FileJson } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const apiEndpoints = [
  // SinhalaSub
  { site: 'sinhalasub', type: 'search', name: 'SinhalaSub Search', path: '/sinhalasub/search', params: [{ name: 'q', defaultValue: 'spider' }, { name: 'query', defaultValue: 'spider' }] },
  { site: 'sinhalasub', type: 'movie', name: 'SinhalaSub Movie Info', path: '/sinhalasub/movie', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/movies/spider-man-2002-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'tvshow', name: 'SinhalaSub TV Show Info', path: '/sinhalasub/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
  { site: 'sinhalasub', type: 'episode', name: 'SinhalaSub Episode Info', path: '/sinhalasub/episode', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/episodes/game-of-thrones-s08e01/' }] },
  { site: 'sinhalasub', type: 'dl', name: 'SinhalaSub Download Link', path: '/sinhalasub/dl', params: [{ name: 'url', defaultValue: 'https://sinhalasub.lk/links/dblodnfudz/' }] },
  
  // CineSubz
  { site: 'cinesubz', type: 'search', name: 'CineSubz Search', path: '/cinesubz/search', params: [{ name: 'q', defaultValue: 'spider' }, { name: 'query', defaultValue: 'spider' }] },
  { site: 'cinesubz', type: 'movie', name: 'CineSubz Movie Info', path: '/cinesubz/movie', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/movies/spider-man-brand-new-day-2026-sinhala-subtitles/' }] },
  { site: 'cinesubz', type: 'tvshow', name: 'CineSubz TV Show Info', path: '/cinesubz/tvshow', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/tvshows/game-of-thrones-2011-sinhala-subtitles/' }] },
  { site: 'cinesubz', type: 'episode', name: 'CineSubz Episode Info', path: '/cinesubz/episode', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/episodes/game-of-thrones-s01-e01/' }] },
  { site: 'cinesubz', type: 'dl', name: 'CineSubz Download Links', path: '/cinesubz/dl', params: [{ name: 'url', defaultValue: 'https://cinesubz.lk/zt-links/okeb01c4os/' }] },

  // CineVibes
  { site: 'cinevibes', type: 'search', name: 'CineVibes Search', path: '/cinevibes/search', params: [{ name: 'q', defaultValue: 'microstar' }, { name: 'query', defaultValue: 'microstar' }, { name: 'type', defaultValue: 'all' }, { name: 'limit', defaultValue: '10' }] },
  { site: 'cinevibes', type: 'info', name: 'CineVibes Info', path: '/cinevibes/info', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },
  { site: 'cinevibes', type: 'tvshow', name: 'CineVibes TV Show', path: '/cinevibes/tvshow', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/tv-show/the-legend-of-korra-2012' }] },
  { site: 'cinevibes', type: 'episode', name: 'CineVibes Episode', path: '/cinevibes/episode', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/episode/the-legend-of-korra-2012/1x1' }] },
  { site: 'cinevibes', type: 'dl', name: 'CineVibes Download', path: '/cinevibes/dl', params: [{ name: 'url', defaultValue: 'https://cinevibes.lk/movie/microstar-2026' }] },

  // SinhalaCartoons
  { site: 'sinhalacartoons', type: 'search', name: 'SinhalaCartoons Search', path: '/sinhalacartoons/search', params: [{ name: 'query', defaultValue: 'ben' }, { name: 'q', defaultValue: 'ben' }, { name: 'page', defaultValue: '1' }] },
  { site: 'sinhalacartoons', type: 'info', name: 'SinhalaCartoons Info', path: '/sinhalacartoons/info', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },
  { site: 'sinhalacartoons', type: 'tvshow', name: 'SinhalaCartoons TV Show', path: '/sinhalacartoons/tvshow', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/ben-10-omniverse-season-8/' }, { name: 'ep', defaultValue: '1' }] },
  { site: 'sinhalacartoons', type: 'dl', name: 'SinhalaCartoons Download', path: '/sinhalacartoons/dl', params: [{ name: 'url', defaultValue: 'https://sinhalacartoons.com/the-bad-guys-2-sinhala-dubbed/' }] },

  // Facebook & AI
  { site: 'api/download/facebook', type: 'dl', name: 'Facebook Download V3', path: '/api/download/facebook/dl', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/facebook/videos/10153231379946729/' }] },
  { site: 'api/ai/ai', type: 'openai', name: 'Open AI Chat', path: '/api/ai/ai/openai', params: [{ name: 'q', defaultValue: 'Hi' }] },

  // Pastpapers (අලුතෙන් එකතු කළා)
  { site: 'api/pastpapers', type: 'pastpapers-lk', name: 'Pastpaper Lk Search', path: '/api/pastpapers/pastpapers-lk/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
  { site: 'api/pastpapers', type: 'pastpapers-lk', name: 'Pastpapers Details', path: '/api/pastpapers/pastpapers-lk/details', params: [{ name: 'url', defaultValue: 'https://pastpaper.lk/a-l/advanced-level-ict-2019-past-paper/' }] },
  { site: 'api/pastpapers', type: 'pastpapers', name: 'Pastpaper Wiki Search', path: '/api/pastpapers/pastpapers/search', params: [{ name: 'q', defaultValue: 'Ict' }] },
  { site: 'api/pastpapers', type: 'pastpapers', name: 'Pastpaper Wiki Download', path: '/api/pastpapers/pastpapers/dl', params: [{ name: 'url', defaultValue: 'https://pastpapers.wiki/2025-grade-11-ict-2nd-term-test-paper-north-western-province/' }] },

  // TikTok
  { site: 'api/tiktok', type: 'dl', name: 'TikTok Download', path: '/api/tiktok/dl', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
  { site: 'api/tiktok', type: 'search', name: 'TikTok Search', path: '/api/tiktok/search', params: [{ name: 'query', defaultValue: 'car' }, { name: 'q', defaultValue: 'car' }, { name: 'count', defaultValue: '5' }] },

  // YouTube
  { site: 'api/yt', type: 'search', name: 'YouTube Search', path: '/api/yt/search', params: [{ name: 'q', defaultValue: 'sinhala song' }, { name: 'limit', defaultValue: '10' }] },
  { site: 'api', type: 'ytmp3', name: 'YouTube MP3', path: '/api/ytmp3', params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
  { site: 'api/download/ytmp4', type: 'dl', name: 'Youtube Mp4 Download', path: '/api/download/ytmp4/dl', params: [{ name: 'url', defaultValue: 'https://youtu.be/rQ56DAQRhNs' }, { name: 'quality', defaultValue: '240p' }] },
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
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://api.shaggytech.online';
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
        <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-red-600/10 rounded-full blur-[100px] pointer-events-none"></div>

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
            <input 
              type="text"
              placeholder="Search API..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0f0f11] border border-gray-800 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-colors"
            />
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

      {/* API PLAYGROUND MODAL */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 md:p-4 z-[100]">
          <div className="bg-[#0a0a0c] w-full max-w-4xl rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(220,38,38,0.15)] flex flex-col max-h-[90vh] md:max-h-[85vh] overflow-hidden relative">
            
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>

            <div className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-[#0f0f11]/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-red-500/20 p-2 rounded-lg"><Code size={18} className="text-red-500"/></div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedApi.name}</h2>
                  <p className="text-xs text-gray-400 font-mono">GET {selectedApi.path}</p>
                </div>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-white/5 p-2 rounded-xl btn-press transition-colors"><X size={20} /></button>
            </div>
            
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              
              <div className="w-full md:w-[45%] flex flex-col border-b md:border-b-0 md:border-r border-white/5 bg-[#0f0f11]/30 h-[50vh] md:h-auto overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">REQUEST URL</label>
                    <div className="bg-black/60 border border-gray-800 rounded-xl p-3 flex flex-col gap-3 group hover:border-red-500/30 transition-colors">
                      <code className="text-cyan-400 text-[11px] break-all font-mono leading-relaxed">
                        {getLiveUrl() || "Please login to generate URL"}
                      </code>
                      <button onClick={() => handleCopy(getLiveUrl(), 'url')} className="self-end bg-[#1a1a20] hover:bg-[#25252a] border border-gray-700 text-gray-300 text-xs font-bold py-1.5 px-4 rounded-lg flex items-center gap-2 btn-press transition-colors">
                        {copiedType === 'url' ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />} 
                        {copiedType === 'url' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">PARAMETERS</label>
                    {selectedApi.params.map((param) => (
                      <div key={param.name}>
                        <label className="block text-xs font-semibold text-gray-400 mb-1">
                          {param.name} <span className="text-red-500">*</span>
                        </label>
                        <input type="text" value={inputValues[param.name] || ''} 
                          className="w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:border-red-500 outline-none transition-colors font-mono"
                          onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mb-2">
                    <label className="block text-xs font-bold text-gray-400 mb-2">API KEY (AUTO)</label>
                    <div className="relative">
                      <input type="text" readOnly value={user ? user.apiKey : "Please login"} 
                        className={`w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm outline-none font-mono ${user ? 'text-red-400' : 'text-red-600'}`} />
                      {user && <CheckCircle2 size={16} className="absolute right-3 top-3 text-green-500" />}
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 mt-auto shrink-0">
                  <button onClick={sendRequest} disabled={loading || !user} 
                    className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all btn-press shadow-[0_0_20px_rgba(220,38,38,0.3)] disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />} Send Request
                  </button>
                </div>
              </div>

              <div className="w-full md:w-[55%] flex flex-col bg-[#050505] h-[50vh] md:h-auto overflow-hidden">
                <div className="p-4 pb-0 shrink-0">
                  <div className="flex gap-2 bg-[#0f0f11] p-1 rounded-xl border border-white/5">
                    <button onClick={() => setActiveTab('response')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors ${activeTab === 'response' ? 'bg-red-500/20 text-red-400' : 'text-gray-500 hover:text-gray-300'}`}>
                      <FileJson size={14} /> Response
                    </button>
                    <button onClick={() => setActiveTab('curl')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors ${activeTab === 'curl' ? 'bg-red-500/20 text-red-400' : 'text-gray-500 hover:text-gray-300'}`}>
                      <Terminal size={14} /> cURL
                    </button>
                    <button onClick={() => setActiveTab('fetch')} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors ${activeTab === 'fetch' ? 'bg-red-500/20 text-red-400' : 'text-gray-500 hover:text-gray-300'}`}>
                      <Code size={14} /> fetch
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-4 relative overflow-hidden">
                  <div className="w-full h-full relative rounded-2xl border border-white/10 bg-[#0a0a0c] shadow-inner overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                      </div>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {activeTab === 'response' ? 'output.json' : activeTab === 'curl' ? 'request.sh' : 'script.js'}
                      </span>
                      <button onClick={() => handleCopy(activeTab === 'response' ? JSON.stringify(response, null, 2) : activeTab === 'curl' ? getCurl() : getFetch(), activeTab)} className="text-gray-400 hover:text-white transition-colors btn-press">
                        {copiedType === activeTab ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />}
                      </button>
                    </div>

                    <div className="flex-1 overflow-auto custom-scrollbar p-4">
                      {activeTab === 'response' && (
                        <>
                          {loading ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                              <Loader2 className="animate-spin mb-4 text-red-500" size={32} />
                              <p className="text-sm font-mono">Sending request...</p>
                            </div>
                          ) : response ? (
                            <>
                              {response.error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4 font-mono">{response.error}</div>}
                              <pre className="text-green-400 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">
                                {JSON.stringify(response, null, 2)}
                              </pre>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600">
                              <Terminal size={40} className="mb-3 opacity-20" />
                              <p className="text-xs font-mono">Click "Send Request"</p>
                            </div>
                          )}
                        </>
                      )}

                      {activeTab === 'curl' && (
                        <pre className="text-cyan-400 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">
                          {getCurl()}
                        </pre>
                      )}

                      {activeTab === 'fetch' && (
                        <pre className="text-yellow-400 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">
                          {getFetch()}
                        </pre>
                      )}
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
