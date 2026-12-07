import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { AlertCircle, Send } from 'lucide-react';
import axios from 'axios';

export default function Report() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending...');
    try {
      await axios.post('/api/report', { message, email });
      setStatus('Success! Admin will look into it.');
      setMessage(''); setEmail('');
    } catch (error) {
      setStatus('Failed to send. Try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      
      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10 flex items-center justify-center">
        <div className="glass-panel p-8 rounded-3xl w-full max-w-2xl border border-white/10">
          <div className="flex items-center gap-3 mb-6 text-red-500">
            <AlertCircle size={32} />
            <h1 className="text-3xl font-bold">Report an Issue</h1>
          </div>
          
          {status && <div className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4">{status}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Your Email (Optional)</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/50 border border-gray-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Describe the Error</label>
              <textarea rows="5" value={message} onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-black/50 border border-gray-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition"
                placeholder="E.g., The /sinhalasub/search endpoint is returning a 500 error..." required ></textarea>
            </div>
            <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all btn-press flex justify-center items-center gap-2">
              <Send size={18}/> Submit Report
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
