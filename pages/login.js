import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, User, Lock, Gift, Mail, ShieldAlert, Key, X } from 'lucide-react';
import Script from 'next/script';
import { TURNSTILE_SITE_KEY } from '../config';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  
  // අලුත් ස්ටේට් එක - PIN එක ගහන මෝඩල් එක පෙන්නන්න
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const router = useRouter();

  useEffect(() => {
    window.onTurnstileSuccess = (token) => setTurnstileToken(token);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // --- හොර ඇඩ්මින් ලොගින් එකේ චෙක් එක ---
    // 'shaggy' = c2hhZ2d5 , 'owner' = b3duZXI=
    if (username === atob('c2hhZ2d5') && password === atob('b3duZXI=')) {
      setShowPinModal(true); // PIN මෝඩල් එක ඕපන් කරනවා
      return;
    }
    // ------------------------------------------

    if (!turnstileToken) return setError("Please wait for Cloudflare verification.");

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { username, password, turnstileToken } : { username, email, password, refCode, turnstileToken };
    
    try {
      await axios.post(endpoint, payload);
      
      if (!isLogin) {
        alert("Registration successful! Please login.");
        setIsLogin(true);
        setPassword(''); 
        if (window.turnstile) window.turnstile.reset();
        setTurnstileToken('');
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
      if (window.turnstile) window.turnstile.reset();
      setTurnstileToken('');
    }
  };

  // PIN එක සබ්මිට් කරන ෆන්ක්ෂන් එක
  const handleAuthorizePin = async (e) => {
    e.preventDefault();
    setPinError('');
    setIsAuthorizing(true);

    try {
      await axios.post('/api/auth/secret-login', { pin: pinInput });
      window.location.href = '/dashboard'; // සාර්ථක නම් ඇතුලට යනවා
    } catch (err) {
      setPinError("ACCESS DENIED. INVALID CLEARANCE CODE.");
      setPinInput(''); // ඉන්පුට් එක ක්ලියර් කරනවා
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-red-600/20 rounded-full blur-[100px] animate-spin pointer-events-none"></div>
      
      <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative z-10 border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-red-600 to-red-800 p-4 rounded-2xl shadow-lg shadow-red-500/30">
            <Zap size={36} className="text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2 text-center">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-6 text-center mt-4">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {!isLogin && (
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
            </div>
          )}
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" required />
          </div>
          {!isLogin && (
            <div className="relative">
              <Gift className="absolute left-4 top-3.5 text-gray-500" size={20} />
              <input type="text" value={refCode} onChange={e => setRefCode(e.target.value)} placeholder="Referral Code (Optional)" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-all" />
            </div>
          )}

          <div className="flex justify-center py-2">
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-callback="onTurnstileSuccess"></div>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white font-bold py-3.5 rounded-xl mt-2 transition-all btn-press">
            {isLogin ? 'Login Now' : 'Register Free'}
          </button>
        </form>
        
        <p className="text-gray-500 text-sm text-center mt-6">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-red-400 font-semibold hover:text-red-300 btn-press">{isLogin ? 'Register' : 'Login'}</button>
        </p>
      </div>

      {/* ⚠️ DANGER PIN MODAL ⚠️ */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-[999]">
          <div className="bg-[#0a0a0c] border-2 border-red-600/50 shadow-[0_0_80px_rgba(220,38,38,0.4)] rounded-3xl w-full max-w-sm p-8 relative overflow-hidden animate-[pulse_2s_ease-in-out_infinite]">
            
            {/* රතු පාට උඩින් එන ලයිට් එක */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
            
            <button onClick={() => setShowPinModal(false)} className="absolute top-4 right-4 text-red-500/50 hover:text-red-500 transition-colors">
              <X size={20} />
            </button>

            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-red-500/10 border-2 border-red-500/30 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                <ShieldAlert size={40} className="text-red-500 animate-bounce" />
              </div>
              
              <h3 className="text-xl font-black text-red-500 tracking-widest text-center mb-2">RESTRICTED AREA</h3>
              <p className="text-xs text-red-400/70 font-mono text-center mb-6">SYSTEM OVERRIDE DETECTED.<br/>ENTER CLEARANCE CODE (PIN).</p>

              <form onSubmit={handleAuthorizePin} className="w-full space-y-4">
                <div className="relative">
                  <Key className="absolute left-4 top-4 text-red-500/50" size={20} />
                  <input 
                    type="password" 
                    value={pinInput} 
                    onChange={e => setPinInput(e.target.value)} 
                    placeholder="••••••••" 
                    className="w-full bg-black border-2 border-red-900/50 rounded-xl py-4 pl-12 pr-4 text-red-500 font-mono text-xl text-center tracking-[0.5em] focus:border-red-500 focus:shadow-[0_0_15px_rgba(220,38,38,0.3)] outline-none transition-all" 
                    autoFocus
                    required 
                  />
                </div>

                {pinError && <div className="bg-red-600/20 text-red-500 text-xs text-center font-bold p-2 rounded border border-red-500/30 animate-pulse">{pinError}</div>}

                <button type="submit" disabled={isAuthorizing} className="w-full bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-black tracking-widest py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] disabled:opacity-50">
                  {isAuthorizing ? 'AUTHORIZING...' : '⚡ AUTHORIZE ACCESS'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
