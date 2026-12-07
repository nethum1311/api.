import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, User, Lock, Gift, Mail } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { username, password } : { username, email, password, refCode };
    
    try {
      const res = await axios.post(endpoint, payload);
      if (!isLogin) {
        alert(`Registration successful! You got 150 free requests.\nYour API Key: ${res.data.apiKey}`);
        setIsLogin(true);
      } else {
        // ලොග් වුණාම Dashboard එකට යවනවා (කුකී එක API එකෙන් සෙට් වෙලා ඉවරයි)
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      <Navbar />
      
      {/* Crystal Golaya Background Animations */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-red-600/20 rounded-full blur-[100px] animate-slow-spin"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-900/20 rounded-full blur-[100px] animate-slow-float"></div>

      <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative z-10 mt-20 border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-red-600 to-red-800 p-4 rounded-2xl shadow-lg shadow-red-500/30 animate-slow-float">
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
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address"
                className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
            </div>
          )}

          <div className="relative">
            <User className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username"
              className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
          </div>
          
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password"
              className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
          </div>

          {!isLogin && (
            <div className="relative">
              <Gift className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="text" value={refCode} onChange={e => setRefCode(e.target.value)} placeholder="Referral Code (Optional)"
                className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" />
            </div>
          )}

          <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-3.5 rounded-xl mt-4 transition-all shadow-lg shadow-red-600/20 btn-press">
            {isLogin ? 'Login Now' : 'Register Free'}
          </button>
        </form>
        
        <p className="text-gray-500 text-sm text-center mt-8">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-red-400 font-semibold hover:text-red-300 transition btn-press">
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
