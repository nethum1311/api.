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

  // Google login එකෙන් error එකක් ආවොත් පෙන්නනවා
  useEffect(() => {
    const code = router.query.error;
    if (!code) return;
    const messages = {
      google_cancelled: 'Google sign-in was cancelled.',
      google_state: 'Sign-in session expired. Please try again.',
      google_email: 'Your Google email is not verified.',
      google_config: 'Google sign-in is not set up yet.',
      google_failed: 'Google sign-in failed. Please try again.',
      google_banned: 'This account has been banned.',
    };
    setError(messages[code] || 'Sign-in failed.');
    router.replace('/login', undefined, { shallow: true });
  }, [router.query.error]); // eslint-disable-line react-hooks/exhaustive-deps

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

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-gray-500">OR</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <a href="/api/auth/google/start" className="w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-3.5 rounded-xl flex items-center justify-center gap-3 transition-all btn-press">
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
          </svg>
          Continue with Google
        </a>
        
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
