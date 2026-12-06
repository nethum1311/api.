import { useState, useEffect } from 'react';
import { Play, X, Loader2, Key } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

const apiCategories = [
  {
    title: "SinhalaSub - Movie & TV",
    endpoints: [
      { id: 'search', site: 'sinhalasub', name: 'Search', path: '/proxy/sinhalasub/search', params: [{ name: 'q', placeholder: 'spider' }] },
      { id: 'movie', site: 'sinhalasub', name: 'Movie Info', path: '/proxy/sinhalasub/movie', params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/movies/...' }] },
      { id: 'tvshow', site: 'sinhalasub', name: 'TV Show Info', path: '/proxy/sinhalasub/tvshow', params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/tvshows/...' }] },
      { id: 'dl', site: 'sinhalasub', name: 'Download Link', path: '/proxy/sinhalasub/dl', params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/links/...' }] },
    ]
  },
  {
    title: "SinhalaCartoons - Cartoon Movies & Series",
    endpoints: [
      { id: 'search', site: 'sinhalacartoons', name: 'Search', path: '/proxy/sinhalacartoons/search', params: [{ name: 'query', placeholder: 'ben' }, { name: 'page', placeholder: '1' }] },
      { id: 'info', site: 'sinhalacartoons', name: 'Movie/Show Info', path: '/proxy/sinhalacartoons/info', params: [{ name: 'url', placeholder: 'https://sinhalacartoons.com/...' }] },
      { id: 'tvshow', site: 'sinhalacartoons', name: 'TV Show Episodes', path: '/proxy/sinhalacartoons/tvshow', params: [{ name: 'url', placeholder: '...' }, { name: 'ep', placeholder: '1' }] },
      { id: 'dl', site: 'sinhalacartoons', name: 'Download Links', path: '/proxy/sinhalacartoons/dl', params: [{ name: 'url', placeholder: '...' }] },
    ]
  }
];

export default function Docs() {
  const [user, setUser] = useState(null);
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleTryLive = (api) => {
    setSelectedApi(api);
    setResponse(null);
    setInputValues({});
  };

  const sendRequest = async () => {
    if (!user) return alert("Please login first to use the API.");
    setLoading(true);
    setResponse(null);
    try {
      // Auto-fill API Key using logged-in user's key
      const paramsWithKey = { ...inputValues, api_key: user.apiKey };
      const queryParams = new URLSearchParams(paramsWithKey).toString();
      
      const res = await axios.get(`/api${selectedApi.path}?${queryParams}`);
      setResponse(res.data);
    } catch (error) {
      setResponse(error.response?.data || { error: "Request failed" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">API Directory</h1>
          <Link href="/" className="text-blue-400 hover:underline">← Back to Dashboard</Link>
        </div>

        {apiCategories.map((category, idx) => (
          <div key={idx} className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 border-l-4 border-blue-500 pl-3">{category.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.endpoints.map((api, i) => (
                <div key={i} className="bg-[#141414] rounded-2xl p-6 border border-gray-800 hover:border-blue-500/50 transition-all">
                  <div className="flex justify-between items-center mb-4">
                    <span className="bg-green-500/10 text-green-400 text-xs font-semibold px-3 py-1 rounded-full border border-green-500/20">● Active</span>
                    <span className="bg-blue-500/10 text-blue-400 text-xs font-semibold px-3 py-1 rounded border border-blue-500/20">GET</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{api.name}</h3>
                  <div className="bg-[#0a0a0a] p-3 rounded-lg border border-gray-800 text-xs font-mono text-gray-400 truncate mb-4">
                    {api.path}
                  </div>
                  <button onClick={() => handleTryLive(api)} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2">
                    <Play size={16} /> Try Live
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#141414] w-full max-w-2xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5 border-b border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="bg-blue-600 text-xs px-2 py-1 rounded">GET</span> {selectedApi.path}
                </h2>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-gray-800 p-2 rounded-lg"><X size={20} /></button>
            </div>
            
            <div className="p-5 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                {selectedApi.params.map((param) => (
                  <div key={param.name}>
                    <label className="block text-sm text-gray-400 mb-1">{param.name} <span className="text-xs bg-gray-800 px-2 py-0.5 rounded ml-2">QUERY</span></label>
                    <input type="text" placeholder={param.placeholder}
                      className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                      onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm text-gray-400 mb-1 flex items-center gap-2">
                    api_key <span className="text-xs bg-gray-800 px-2 py-0.5 rounded">HEADER / QUERY</span>
                    {user && <span className="text-xs text-green-400 flex items-center gap-1"><Key size={12}/> Auto-filled</span>}
                  </label>
                  <input type="text" readOnly value={user ? user.apiKey : "Please login to auto-fill"} 
                    className={`w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 outline-none ${user ? 'text-green-400' : 'text-gray-500'}`} />
                </div>
              </div>

              <button onClick={sendRequest} disabled={loading || !user} 
                className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Live Request'}
              </button>

              {response && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className={response.error ? "text-red-400 text-sm" : "text-green-400 text-sm"}>{response.error ? "✗ Error" : "✓ HTTP 200"}</span>
                  </div>
                  <pre className="bg-[#0a0a0a] p-4 rounded-xl border border-gray-800 text-green-300 text-xs overflow-auto max-h-64 custom-scrollbar">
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
