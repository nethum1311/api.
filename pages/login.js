import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, Shield, User, Lock, Gift } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState(''); // යාළුවගේ කෝඩ් එක
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Register වෙද්දී අලුත් කෙනෙක් නම් අපි යාළුවගේ කෝඩ් එකත් එක්ක යවනවා
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { username, password } : { username, password, refCode };
    
    try {
      const res = await axios.post(endpoint, payload);
      if (!isLogin) {
        alert(`Registration successful! You got 150 free requests.\nYour API Key: ${res.data.apiKey}`);
        setIsLogin(true);
      } else {
        localStorage.setItem('shaggy_user', JSON.stringify(res.data));
        router.push('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]"></div>

      <div className="bg-[#0f0f13]/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-800 w-full max-w-md shadow-2xl relative z-10">
        
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-2xl shadow-lg shadow-blue-500/30">
            <Zap size={36} className="text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2 text-center tracking-tight">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-gray-400 text-sm text-center mb-8">
          {isLogin ? 'Login to access your API dashboard' : 'Join now and get 150 free requests'}
        </p>
        
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6 text-center">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username"
              className="w-full bg-[#050505] border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all" required />
          </div>
          
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password"
              className="w-full bg-[#050505] border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all" required />
          </div>

          {!isLogin && (
            <div className="relative animate-fade-in-up">
              <Gift className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="text" value={refCode} onChange={e => setRefCode(e.target.value)} placeholder="Referral Code (Optional)"
                className="w-full bg-[#050505] border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all" />
            </div>
          )}

          <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl mt-4 transition-all transform hover:scale-[1.02] shadow-lg shadow-blue-600/20">
            {isLogin ? 'Login Now' : 'Register Free'}
          </button>
        </form>
        
        <p className="text-gray-500 text-sm text-center mt-8">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-blue-400 font-semibold hover:text-blue-300 transition">
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
