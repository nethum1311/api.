import { useState } from 'react';
import { Play, Search, Copy, X, Loader2 } from 'lucide-react';
import axios from 'axios';

// අපේ හැම API එකකම විස්තර මෙතන
const endpointsList = [
  { 
    id: 'search', 
    name: 'SinhalaSub — Search', 
    path: '/sinhalasub/search', 
    desc: 'Search endpoint · Params: q, query', 
    params: [{ name: 'q', placeholder: 'spider' }] 
  },
  { 
    id: 'movie', 
    name: 'SinhalaSub — Movie Info', 
    path: '/sinhalasub/movie', 
    desc: 'Movie endpoint · Params: url', 
    params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/movies/...' }] 
  },
  { 
    id: 'tvshow', 
    name: 'SinhalaSub — TV Show Info', 
    path: '/sinhalasub/tvshow', 
    desc: 'TV Show endpoint · Params: url', 
    params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/tvshows/...' }] 
  },
  { 
    id: 'episode', 
    name: 'SinhalaSub — Episode Info', 
    path: '/sinhalasub/episode', 
    desc: 'Episode endpoint · Params: url', 
    params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/episodes/...' }] 
  },
  { 
    id: 'dl', 
    name: 'SinhalaSub — Download Links', 
    path: '/sinhalasub/dl', 
    desc: 'Download endpoint · Params: url', 
    params: [{ name: 'url', placeholder: 'https://sinhalasub.lk/links/...' }] 
  },
];

export default function Docs() {
  const [selectedApi, setSelectedApi] = useState(null); // ක්ලික් කරපු API එක
  const [inputValues, setInputValues] = useState({}); // User type කරන දේවල්
  const [response, setResponse] = useState(null); // එන Response එක
  const [loading, setLoading] = useState(false);

  // Try Live බටන් එක එබුවම
  const handleTryLive = (api) => {
    setSelectedApi(api);
    setResponse(null);
    setInputValues({});
  };

  // Send Live Request එක එබුවම
  const sendRequest = async () => {
    setLoading(true);
    setResponse(null);
    try {
      // අපේ site එකේ API එකට කෝල් කරනවා
      const queryParams = new URLSearchParams(inputValues).toString();
      const res = await axios.get(`/api${selectedApi.path}?${queryParams}`);
      setResponse(res.data);
    } catch (error) {
      setResponse({ error: "Request failed. Check your params." });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">API Directory</h1>
        <p className="text-gray-400 mb-8">Organized by main category — Download, Search, Movie, 18+, Anime, News, Education & AI Tools.</p>

        {/* API Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {endpointsList.map((api) => (
            <div key={api.id} className="bg-[#141414] rounded-2xl p-6 border border-gray-800 hover:border-gray-600 transition-all">
              <div className="flex justify-between items-center mb-4">
                <span className="bg-green-500/10 text-green-400 text-xs font-semibold px-3 py-1 rounded-full border border-green-500/20">
                  ● Active
                </span>
                <span className="bg-blue-500/10 text-blue-400 text-xs font-semibold px-3 py-1 rounded border border-blue-500/20">
                  GET
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{api.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{api.desc}</p>
              
              <div className="bg-[#0a0a0a] p-3 rounded-lg border border-gray-800 text-sm font-mono text-gray-300 flex justify-between items-center mb-4">
                <span className="truncate">https://api.shaggytech.online/api{api.path}</span>
              </div>

              <button 
                onClick={() => handleTryLive(api)}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all"
              >
                <Play size={16} /> Try Live
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Try Live Modal (Popup) */}
      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#141414] w-full max-w-2xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span className="bg-blue-600 text-xs px-2 py-1 rounded">GET</span> 
                  {selectedApi.path}
                </h2>
                <p className="text-sm text-gray-400 mt-1">Site: SinhalaSub (sinhalasub.lk)</p>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-gray-800 p-2 rounded-lg">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body (Inputs) */}
            <div className="p-5 overflow-y-auto">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Parameters & Authentication</h3>
              <div className="space-y-4">
                {selectedApi.params.map((param) => (
                  <div key={param.name}>
                    <label className="block text-sm text-gray-400 mb-1">
                      {param.name} <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-300 ml-2">QUERY</span>
                    </label>
                    <input 
                      type="text" 
                      placeholder={param.placeholder}
                      className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
                      onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})}
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    api_key <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-300 ml-2">HEADER / QUERY</span>
                  </label>
                  <input 
                    type="text" 
                    readOnly
                    value="shaggy_live_xxxxxxxxxxxx" // ඔයාගේ site එකේ key එකක්
                    className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">* ඔයාගේ API එක පාවිච්චි කරන්න ලොග් වෙන්න ඕනේ.</p>
                </div>
              </div>

              {/* Send Button */}
              <button 
                onClick={sendRequest}
                disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Live Request'}
              </button>

              {/* Response Area */}
              {response && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-green-400 text-sm font-semibold">✓ HTTP 200</span>
                    <button className="text-xs bg-gray-800 px-3 py-1 rounded flex items-center gap-1 hover:bg-gray-700 text-gray-300">
                      <Copy size={12}/> Copy Response
                    </button>
                  </div>
                  <pre className="bg-[#0a0a0a] p-4 rounded-xl border border-gray-800 text-green-300 text-xs overflow-auto max-h-64">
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
