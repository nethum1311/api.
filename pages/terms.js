import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Terms() {
  return (
    <div className="min-h-screen bg-[#050505] text-gray-300 font-sans">
      <Navbar />
      <main className="pt-32 pb-16 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 border-b border-red-500/30 pb-4">Terms of Service & Privacy</h1>
        <div className="space-y-6 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl">
          <section>
            <h2 className="text-xl font-bold text-red-400 mb-2">1. Acceptance of Terms</h2>
            <p className="text-sm text-gray-400 leading-relaxed">By accessing Shaggy API, you agree to these terms. Our APIs are provided "as is" without any warranty. We are not responsible for any data loss or issues caused by third-party sources.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-red-400 mb-2">2. API Usage & Limits</h2>
            <p className="text-sm text-gray-400 leading-relaxed">Every account is provided with 150 free starter requests. Abuse of the API (e.g., spamming, DDoS attempts) will result in immediate account termination without a refund.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold text-red-400 mb-2">3. Privacy Policy</h2>
            <p className="text-sm text-gray-400 leading-relaxed">We store only the necessary data (Username, Email, Hashed Password, and API request counts). We do not sell your data to third parties.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
