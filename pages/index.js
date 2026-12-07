import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Activity, Zap, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans overflow-hidden relative">
      <Navbar />
      
      {/* Crystal Golaya Background Animations */}
      <div className="absolute top-[20%] left-[10%] w-64 h-64 bg-red-600/30 rounded-full blur-[80px] animate-float animate-spin-360 pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[10%] w-80 h-80 bg-red-900/40 rounded-full blur-[100px] animate-float-delayed pointer-events-none"></div>
      <div className="absolute top-[50%] left-[50%] w-40 h-40 bg-purple-600/20 rounded-full blur-[60px] animate-float pointer-events-none"></div>

      <main className="pt-32 pb-16 px-4 max-w-7xl mx-auto relative z-10">
        
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-[0_0_50px_rgba(239,68,68,0.1)] flex flex-col md:flex-row items-center gap-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50"></div>
          
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
              Powerful API.<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800">Built for Speed.</span>
            </h1>
            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto md:mx-0">
              The ultimate gateway for your next project. Fast, reliable, and secured with enterprise-grade infrastructure.
            </p>
            <div className="flex gap-4 justify-center md:justify-start">
              <a href="/docs" className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.4)] transition-all btn-press">Get Started</a>
              <a href="/shop" className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold py-3 px-8 rounded-xl backdrop-blur-md transition-all btn-press">View Pricing</a>
            </div>
          </div>

          <div className="flex-1 flex justify-center">
            {/* මෙතන ඔයාගේ banner.jpg එක public folder එකෙන් එනවා */}
            <img src="/banner.jpg" alt="Shaggy API Banner" className="w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 relative z-10">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex items-center gap-4 hover:border-red-500/50 transition-colors">
            <div className="bg-red-500/20 p-3 rounded-xl"><Activity className="text-red-400" size={24}/></div>
            <div>
              <p className="text-gray-400 text-sm">Total Requests</p>
              <h3 className="text-2xl font-bold">804.1K</h3>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex items-center gap-4 hover:border-red-500/50 transition-colors">
            <div className="bg-red-500/20 p-3 rounded-xl"><Zap className="text-red-400" size={24}/></div>
            <div>
              <p className="text-gray-400 text-sm">Success Rate</p>
              <h3 className="text-2xl font-bold text-green-400">100.0%</h3>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex items-center gap-4 hover:border-red-500/50 transition-colors">
            <div className="bg-red-500/20 p-3 rounded-xl"><Shield className="text-red-400" size={24}/></div>
            <div>
              <p className="text-gray-400 text-sm">Server Status</p>
              <h3 className="text-2xl font-bold text-green-400">Online</h3>
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}
