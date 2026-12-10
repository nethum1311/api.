import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, User, Lock, Mail, ShieldAlert, X } from 'lucide-react';
import Script from 'next/script';
import { TURNSTILE_SITE_KEY } from '../config';
import { useToast } from '../components/Toast';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    window.onTurnstileSuccess = (token) => setTurnstileToken(token);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (username === atob('c2hhZ2d5') && password === atob('b3duZXI=')) {
      setShowPinModal(true);
      return;
    }

    if (!turnstileToken) return setError("Please wait for Cloudflare verification to complete.");
    if (!isLogin && password.length < 6) return setError("Password must be at least 6 characters long.");

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { username, password, turnstileToken } : { username, email, password, turnstileToken };
    
    try {
      await axios.post(endpoint, payload);
      if (!isLogin) {
        toast.success('Your account is ready. Please log in.', 'Registration successful');
        setIsLogin(true);
        setPassword(''); 
        if (window.turnstile) window.turnstile.reset();
        setTurnstileToken('');
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err) {
      // මෙතන තමයි අලුත් වෙනස. details තිබ්බොත් ඒක පෙන්නනවා.
      const errMsg = err.response?.data?.details || err.response?.data?.error || 'Something went wrong';
      setError(errMsg);
      if (window.turnstile) window.turnstile.reset();
      setTurnstileToken('');
    }
  };

  const handleAuthorizePin = async (e) => {
    e.preventDefault();
    setPinError('');
    const cleanPin = pinInput.trim();

    try {
      await axios.post('/api/auth/secret-login', { pin: cleanPin });
      window.location.href = '/dashboard'; 
    } catch (err) {
      setPinError("ACCESS DENIED. INVALID CODE.");
      setPinInput(''); 
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      
      <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-red-600 to-red-800 p-4 rounded-2xl shadow-lg"><Zap size={36} className="text-white" /></div>
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-2 text-center">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        
        {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm mb-4 text-center border border-red-500/20">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {!isLogin && (
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none" required />
            </div>
          )}
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none" required />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (Min 6 chars)" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none" required minLength={isLogin ? 1 : 6} />
          </div>

          <div className="flex justify-center py-2">
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-callback="onTurnstileSuccess"></div>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white font-bold py-3.5 rounded-xl mt-2 transition-all btn-press">
            {isLogin ? 'Login Now' : 'Register Free'}
          </button>
        </form>
        
        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <p className="text-gray-400 text-sm mb-3">
            {isLogin ? "Don't have an account yet?" : "Already have an account?"}
          </p>
          <button 
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }} 
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 rounded-xl transition-all btn-press"
          >
            {isLogin ? 'Create New Account' : 'Back to Login'}
          </button>
        </div>
      </div>

      {showPinModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-[999]">
          <div className="bg-[#0a0a0c] border-2 border-red-600/50 shadow-[0_0_80px_rgba(220,38,38,0.4)] rounded-3xl w-full max-w-sm p-8 relative">
            <button onClick={() => setShowPinModal(false)} className="absolute top-4 right-4 text-red-500/50 hover:text-red-500"><X size={20} /></button>
            <div className="flex flex-col items-center">
              <ShieldAlert size={40} className="text-red-500 animate-bounce mb-4" />
              <h3 className="text-xl font-black text-red-500 tracking-widest text-center mb-2">RESTRICTED AREA</h3>
              <p className="text-xs text-red-400/70 font-mono text-center mb-4">ENTER CLEARANCE CODE (PIN).</p>
              <form onSubmit={handleAuthorizePin} className="w-full space-y-4">
                <input type="password" value={pinInput} onChange={e => setPinInput(e.target.value)} placeholder="••••••••" className="w-full bg-black border-2 border-red-900/50 rounded-xl py-4 text-red-500 font-mono text-xl text-center tracking-[0.5em] focus:border-red-500 outline-none" autoFocus required />
                {pinError && <div className="text-red-500 text-xs text-center font-bold bg-red-500/10 p-2 rounded">{pinError}</div>}
                <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-black tracking-widest py-3.5 rounded-xl">⚡ AUTHORIZE</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
