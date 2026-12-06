import { useState } from 'react';
import { Search, ChevronRight, Play } from 'lucide-react';
import axios from 'axios';

export default function Docs() {
  const [query, setQuery] = useState('spider');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // මේ function එකෙන් අපේම API එකට request එකක් යවලා බලනවා
  const testApi = async () => {
    setLoading(true);
    try {
      // අපේ site එකේ proxy API එකට call කරනවා
      const res = await axios.get(`/api/sinhalasub?type=search&q=${query}`);
      setResult(res.data);
    } catch (error) {
      setResult({ error: "Failed to fetch" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">API Directory</h1>
        
        {/* Search Bar */}
        <div className="bg-[#141414] p-4 rounded-xl border border-gray-800 mb-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-500" size={20} />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg py-3 pl-10 pr-4 outline-none focus:border-blue-500"
                placeholder="Search movies..."
              />
            </div>
            <button 
              onClick={testApi}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition"
            >
              {loading ? 'Testing...' : <><Play size={18} /> Try Live</>}
            </button>
          </div>
          
          <div className="flex gap-2">
            <span className="bg-blue-600 px-3 py-1 rounded-full text-sm">All</span>
            <span className="bg-gray-800 px-3 py-1 rounded-full text-sm text-gray-400">Movie</span>
            <span className="bg-gray-800 px-3 py-1 rounded-full text-sm text-gray-400">TV Show</span>
          </div>
        </div>

        {/* API Route Card */}
        <div className="bg-[#141414] p-6 rounded-xl border border-gray-800">
          <div className="flex justify-between items-center mb-2">
            <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">GET</span>
            <span className="text-gray-500 text-sm">SinhalaSub · API Key</span>
          </div>
          <h3 className="text-lg font-semibold font-mono text-blue-400">/sinhalasub/search</h3>
          <p className="text-gray-400 text-sm mt-2">Search endpoint · Params: q, query</p>
          
          <div className="mt-4 bg-[#0a0a0a] p-3 rounded-lg border border-gray-800 text-sm font-mono text-gray-300 overflow-x-auto">
            {`https://api.shaggytech.online/api/sinhalasub?type=search&q=${query}`}
          </div>
        </div>

        {/* Result Output */}
        {result && (
          <div className="mt-6 bg-[#141414] p-4 rounded-xl border border-gray-800">
            <h4 className="text-sm text-gray-400 mb-2">Response:</h4>
            <pre className="bg-[#0a0a0a] p-4 rounded-lg text-xs overflow-auto max-h-96 text-green-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
