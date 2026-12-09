import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Shield, AlertTriangle, Lock, Zap, Info } from 'lucide-react';
import { useState } from 'react';

export default function Rules() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-800">
              Terms & Rules
            </h1>
            <p className="text-gray-400">Please read our rules carefully before using the API services.</p>
          </div>

          <div className="space-y-6">
            
            {/* Rule 1: Account Activation */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-red-500/20 p-2 rounded-lg"><Zap className="text-red-500" /></div>
                <h2 className="text-xl font-bold">1. Account Activation & Expiry</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>New accounts are granted 150 free requests upon registration.</li>
                <li>To keep your account active, you must watch <b>2 ads</b> within the free page.</li>
                <li>If you do not activate/watch ads within <b>3 days</b>, your remaining requests will automatically be reset to 0.</li>
                <li>Daily claim and Spin wheel features are only available for activated accounts.</li>
              </ul>
            </div>

            {/* Rule 2: Rate Limits */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-orange-500/20 p-2 rounded-lg"><AlertTriangle className="text-orange-500" /></div>
                <h2 className="text-xl font-bold">2. API Usage & Rate Limits</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>Maximum API requests are limited to <b>60 requests per minute</b>.</li>
                <li>Spamming, DDoS attacks, or automated scraping will result in immediate IP ban and account termination.</li>
                <li>We are not responsible for any data loss or interruptions caused by third-party providers.</li>
              </ul>
            </div>

            {/* Rule 3: Referral Policy */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-green-500/20 p-2 rounded-lg"><Lock className="text-green-500" /></div>
                <h2 className="text-xl font-bold">3. Referral & Abuse Policy</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>You earn 20 requests per valid referral.</li>
                <li>Creating multiple accounts from the <b>same IP address</b> or browser is strictly prohibited.</li>
                <li>If our system detects multiple accounts from the same device, your account will be marked as <b>"Suspicious"</b> and referral rewards will be blocked.</li>
              </ul>
            </div>

            {/* Rule 4: Privacy */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-500/20 p-2 rounded-lg"><Shield className="text-blue-500" /></div>
                <h2 className="text-xl font-bold">4. Privacy & Data Security</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>Your API keys are encrypted using AES-256 encryption before being saved to our database.</li>
                <li>We do not store or share your personal data with any third parties.</li>
                <li>Never share your API key with anyone. If you suspect your key is leaked, use the "Rotate Key" button in your dashboard immediately.</li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
