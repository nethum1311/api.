import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { Zap, User, Lock, Gift, Mail, ShieldCheck } from 'lucide-react';
import Script from 'next/script';
import { TURNSTILE_SITE_KEY } from '../config';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false); // OTP ගහන තැන
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  
  const [otp, setOtp] = useState(''); // OTP එක
  const [otpEmail, setOtpEmail] = useState(''); // OTP යැව්ව ඊමේල් එක
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const router = useRouter();

  useEffect(() => {
    window.onTurnstileSuccess = (token) => setTurnstileToken(token);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!turnstileToken) return setError("Please wait for Cloudflare verification.");

    if (isVerifying) {
      // OTP චෙක් කිරීම
      try {
        await axios.post('/api/auth/verify', { email: otpEmail, code: otp });
        window.location.href = '/dashboard'; // සාර්ථක නම් ලොග් වෙලා යනවා
      } catch (err) {
        setError(err.response?.data?.error || 'Invalid Code');
        if (window.turnstile) window.turnstile.reset();
        setTurnstileToken('');
      }
      return;
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { username, password, turnstileToken } : { username, email, password, refCode, turnstileToken };
    
    try {
      const res = await axios.post(endpoint, payload);
      
      if (!isLogin) {
        // රෙජිස්ටර් වුණාම OTP ස්ක්‍රීන් එකට මාරු වෙනවා
        setOtpEmail(email);
        setIsVerifying(true);
        setSuccess("Verification code sent to your email!");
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

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-red-600/20 rounded-full blur-[100px] animate-spin"></div>
      
      <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl relative z-10 border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-br from-red-600 to-red-800 p-4 rounded-2xl shadow-lg shadow-red-500/30">
            {isVerifying ? <ShieldCheck size={36} className="text-white" /> : <Zap size={36} className="text-white" />}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2 text-center">
          {isVerifying ? 'Verify Email' : (isLogin ? 'Welcome Back' : 'Create Account')}
        </h2>
        
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4 text-center">{error}</div>}
        {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-lg text-sm mb-4 text-center">{success}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          
          {isVerifying ? (
            // OTP ගහන කොටස
            <div className="space-y-4">
              <p className="text-gray-400 text-sm text-center">We sent a 6-digit code to <b>{otpEmail}</b></p>
              <div className="relative">
                <ShieldCheck className="absolute left-4 top-3.5 text-gray-500" size={20} />
                <input type="text" maxLength="6" value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit Code" className="w-full bg-black/50 border border-gray-700 rounded-xl py-3 pl-12 pr-4 text-white text-center text-xl tracking-widest font-mono focus:border-red-500 outline-none transition-all" required />
              </div>
            </div>
          ) : (
            // ලොගින් / රෙජිස්ටර් කොටස
            <>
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
            </>
          )}

          {/* Cloudflare Turnstile Widget */}
          <div className="flex justify-center py-2">
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-callback="onTurnstileSuccess"></div>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white font-bold py-3.5 rounded-xl mt-2 transition-all btn-press">
            {isVerifying ? 'Verify & Login' : (isLogin ? 'Login Now' : 'Register Free')}
          </button>
        </form>
        
        {!isVerifying && (
          <p className="text-gray-500 text-sm text-center mt-6">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLogin(!isLogin)} className="text-red-400 font-semibold hover:text-red-300 btn-press">{isLogin ? 'Register' : 'Login'}</button>
          </p>
        )}
      </div>
    </div>
  );
}
