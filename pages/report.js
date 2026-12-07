import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { AlertCircle } from 'lucide-react';

export default function Report() {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending...');
    setTimeout(() => setStatus('Success! Our team will look into it.'), 1500);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <Navbar />
      <main className="pt-32 pb-16 px-4 max-w-2xl mx-auto">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl">
          <div className="flex items-center gap-3 mb-6 text-red-500">
            <AlertCircle size={32} />
            <h1 className="text-3xl font-bold">Report an Issue</h1>
          </div>
          <p className="text-gray-400 mb-6 text-sm">Found a bug or an API endpoint is not working? Let us know.</p>
          
          {status && <div className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4">{status}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Describe the Error</label>
              <textarea 
                rows="5" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-black/50 border border-gray-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition"
                placeholder="E.g., The /sinhalasub/search endpoint is returning a 500 error..."
                required
              ></textarea>
            </div>
            <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl shadow-[0_0_15px_rgba(220,38,38,0.4)] transition-all">
              Submit Report
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
