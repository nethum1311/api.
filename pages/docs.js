import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Play, X, Loader2, Copy, CheckCircle2, Search, Download } from 'lucide-react';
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

  // Facebook & TikTok
  { site: 'api/facebook', type: 'dl', name: 'Facebook Download V1', path: '/api/facebook/dl', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/share/v/14ySVDL7DRH/' }] },
  { site: 'api/facebook', type: 'dl', name: 'Facebook Download V2', path: '/api/facebook/dl/v2', params: [{ name: 'url', defaultValue: 'https://www.facebook.com/share/v/14ySVDL7DRH/' }] },
  { site: 'api/tiktok', type: 'dl', name: 'TikTok Download', path: '/api/tiktok/dl', params: [{ name: 'url', defaultValue: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' }] },
  { site: 'api/tiktok', type: 'search', name: 'TikTok Search', path: '/api/tiktok/search', params: [{ name: 'query', defaultValue: 'car' }, { name: 'q', defaultValue: 'car' }, { name: 'count', defaultValue: '5' }] },

  // YouTube
  { site: 'api/yt', type: 'search', name: 'YouTube Search', path: '/api/yt/search', params: [{ name: 'q', defaultValue: 'sinhala song' }, { name: 'limit', defaultValue: '10' }] },
  { site: 'api', type: 'ytmp3', name: 'YouTube MP3', path: '/api/ytmp3', params: [{ name: 'url', defaultValue: 'https://youtu.be/q3QcfUL3O2c' }] },
  
  // YouTube MP4 (Supun API)
  { site: 'api/download/ytmp4', type: 'dl', name: 'Youtube Mp4 Download', path: '/api/download/ytmp4/dl', params: [{ name: 'url', defaultValue: 'https://youtu.be/rQ56DAQRhNs' }, { name: 'quality', defaultValue: '480p' }] },
];

export default function Docs() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, mutate } = useAuth(); 
  
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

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
      
      if (!res.data.error) {
        mutate(); 
      }
    } catch (error) {
      setResponse(error.response?.data || { error: "Request failed" });
    }
    setLoading(false);
  };

  // URL එක ලයිව් හදාගන්න function එක
  const getLiveUrl = () => {
    if (!selectedApi || !user) return '';
    const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
    // මෙතනදි අපි වෙබ් එකේ ඩොමේන් එක ගන්නවා
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://api.shaggytech.online';
    return `${domain}/api/proxy${selectedApi.path}?${queryParams}`;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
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
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">API Directory</h1>
              <p className="text-gray-400 text-sm">Select an endpoint to test live. ({filteredEndpoints.length} routes)</p>
            </div>
            
            {user && (
              <div className="bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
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
              <div key={i} className="glass-panel p-6 rounded-2xl flex flex-col hover:border-red-500/30 transition-colors">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-green-500/10 text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20">ACTIVE</span>
                  <span className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-500/20">GET</span>
                </div>
                <h3 className="text-lg font-bold mb-1">{api.name}</h3>
                <p className="text-xs text-gray-500 font-mono mb-4 flex-1 break-all">{api.path}</p>
                
                <button onClick={() => handleTryLive(api)} className="w-full bg-red-600 hover:bg-red-500 text-white text-sm font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all btn-press">
                  <Play size={14} /> Try Live
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* TRY LIVE MODAL (Terminal Design) */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-[#0f0f11] w-full max-w-3xl rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            
            {/* Terminal Header */}
            <div className="bg-[#1a1a20] px-5 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="ml-4 text-xs font-mono text-gray-400">Terminal — {selectedApi.name}</span>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white btn-press"><X size={18} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar">
              
              {/* Title Area */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-1">{selectedApi.name}</h2>
                <div className="flex items-center gap-2 text-sm text-gray-400 font-mono">
                  <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded text-xs">GET</span>
                  <span>{selectedApi.path}</span>
                </div>
              </div>

              {/* LIVE URL BOX */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-400 mb-2">URL</label>
                <div className="bg-[#050505] border border-gray-800 rounded-xl p-3 flex flex-col gap-3">
                  <code className="text-cyan-400 text-xs break-all font-mono">
                    {getLiveUrl() || "Please login to generate URL"}
                  </code>
                  <button onClick={() => copyToClipboard(getLiveUrl())} className="self-end bg-[#1a1a20] hover:bg-[#25252a] border border-gray-700 text-gray-300 text-xs font-bold py-1.5 px-4 rounded-lg flex items-center gap-2 btn-press transition-colors">
                    {copiedUrl ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />} 
                    {copiedUrl ? 'Copied!' : 'Copy URL'}
                  </button>
                </div>
              </div>

              {/* PARAMETERS */}
              <div className="space-y-4 mb-6">
                <label className="block text-xs font-bold text-gray-400 mb-2">PARAMETERS</label>
                {selectedApi.params.map((param) => (
                  <div key={param.name}>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">
                      {param.name} <span className="text-red-500">*</span>
                    </label>
                    <input type="text" value={inputValues[param.name] || ''} 
                      className="w-full bg-[#050505] border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:border-cyan-500 outline-none transition-colors font-mono"
                      onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                    />
                  </div>
                ))}
              </div>

              {/* API KEY */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-400 mb-2">API KEY</label>
                <div className="relative">
                  <input type="text" readOnly value={user ? user.apiKey : "Please login"} 
                    className={`w-full bg-[#050505] border border-gray-800 rounded-lg p-3 text-sm outline-none font-mono ${user ? 'text-cyan-400' : 'text-red-400'}`} />
                  {user && <CheckCircle2 size={16} className="absolute right-3 top-3 text-green-500" />}
                </div>
                <p className="text-[10px] text-gray-500 mt-1">Key is applied to the request automatically.</p>
              </div>

              {/* BUTTONS */}
              <div className="flex flex-wrap gap-3 mb-6">
                <button onClick={sendRequest} disabled={loading || !user} 
                  className="bg-white hover:bg-gray-200 text-black font-bold py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 transition-all btn-press disabled:opacity-50">
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />} Run
                </button>
                <button onClick={() => copyToClipboard(`curl -X GET "${getLiveUrl()}"`)} className="bg-[#1a1a20] hover:bg-[#25252a] border border-gray-700 text-gray-300 font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 btn-press transition-colors">
                  <Copy size={16} /> Copy cURL
                </button>
                <button onClick={() => copyToClipboard(getLiveUrl())} className="bg-[#1a1a20] hover:bg-[#25252a] border border-gray-700 text-gray-300 font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 btn-press transition-colors">
                  <Copy size={16} /> Copy URL
                </button>
              </div>

              {/* RESPONSE TABS */}
              <div className="flex gap-4 border-b border-gray-800 mb-4">
                <button className="text-cyan-400 font-bold text-sm pb-2 border-b-2 border-cyan-400">Response</button>
                <button className="text-gray-500 font-bold text-sm pb-2 hover:text-gray-300">cURL</button>
                <button className="text-gray-500 font-bold text-sm pb-2 hover:text-gray-300">fetch</button>
              </div>

              {/* RESPONSE AREA */}
              {response && (
                <div>
                  {response.error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm mb-4">{response.error}</div>}
                  
                  {/* විශේෂ UI එක YTMP4 එකට */}
                  {selectedApi.path.includes('/ytmp4') && response.result ? (
                    <div className="bg-[#050505] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row gap-5">
                      {response.info && response.info.thumbnail && (
                        <img src={response.info.thumbnail} alt="Video" className="w-full md:w-48 h-32 object-cover rounded-lg border border-white/10" />
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-1 line-clamp-2">
                          {response.info ? response.info.title : 'Video Info'}
                        </h3>
                        <p className="text-xs text-gray-400 mb-4">
                          {response.info ? response.info.channel : ''} • {response.result.quality || 'N/A'}
                        </p>
                        
                        <div className="flex flex-wrap gap-2">
                          <a href={response.result.downloadUrl} target="_blank" rel="noopener noreferrer" className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-2 btn-press">
                            <Download size={14}/> Download {response.result.quality} ({response.result.sizeFormatted})
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : selectedApi.path === '/api/yt/search' && response.results ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                      {response.results.map((video) => (
                        <a key={video.videoId} href={video.url} target="_blank" rel="noopener noreferrer" className="bg-[#050505] border border-white/10 rounded-xl overflow-hidden group hover:border-red-500/50 transition-all btn-press flex flex-col">
                          <div className="relative aspect-video overflow-hidden">
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <span className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">{video.duration}</span>
                          </div>
                          <div className="p-3 flex flex-col flex-1">
                            <h4 className="text-xs font-bold text-white line-clamp-2 leading-tight mb-1 group-hover:text-red-400 transition-colors">{video.title}</h4>
                            <p className="text-[10px] text-gray-400 mt-auto">{video.author}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : selectedApi.path === '/api/ytmp3' && response.data ? (
                    <div className="bg-[#050505] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row items-center gap-5">
                      <img src={response.data.thumbnail} alt="Thumbnail" className="w-32 h-32 object-cover rounded-lg border border-white/10" />
                      <div className="flex-1 text-center md:text-left">
                        <h3 className="text-lg font-bold text-white mb-1">{response.data.title}</h3>
                        <p className="text-xs text-gray-400 mb-4">{response.data.duration} • {response.data.quality}</p>
                        <a href={response.data.download_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg btn-press transition-colors">
                          <Download size={16} /> Download MP3
                        </a>
                      </div>
                    </div>
                  ) : (
                    /* අමු JSON එක */
                    <pre className="bg-[#050505] p-4 rounded-xl border border-white/5 text-green-300 text-xs overflow-auto max-h-64 font-mono custom-scrollbar">
                      {JSON.stringify(response, null, 2)}
                    </pre>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
