import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, Key } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await axios.post(endpoint, { username, password });
      if (!isLogin) {
        alert(`Registration successful!\nYour API Key: ${res.data.apiKey}\nPlease login.`);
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
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
      <div className="bg-[#0f0f13] p-8 rounded-3xl border border-gray-800 w-full max-w-md shadow-2xl">
        
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-2xl shadow-lg shadow-blue-500/20">
            <Zap size={32} className="text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2 text-center">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="text-gray-400 text-sm text-center mb-8">{isLogin ? 'Login to access your API keys' : 'Sign up to get 150 free requests'}</p>
        
        {error && <p className="text-red-500 text-xs mb-4 text-center bg-red-500/10 p-2 rounded border border-red-500/20">{error}</p>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 font-semibold mb-1 block">Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} 
              className="w-full bg-[#050505] border border-gray-700 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none transition-colors" required />
          </div>
          <div>
            <label className="text-xs text-gray-400 font-semibold mb-1 block">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} 
              className="w-full bg-[#050505] border border-gray-700 rounded-xl p-3 text-sm text-white focus:border-blue-500 outline-none transition-colors" required />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl mt-4 transition-colors">
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        
        <p className="text-gray-500 text-xs text-center mt-6">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-blue-400 hover:text-blue-300 font-semibold">
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
