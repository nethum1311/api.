export default function Footer() {
  return (
    <footer className="border-t border-red-500/20 bg-black/60 backdrop-blur-lg mt-20 py-10 text-center relative z-10">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-2">Shaggy API</h3>
          <p className="text-gray-400 text-sm">Powerful API Gateway for Developers.</p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-gray-400">
          <a href="/docs" className="hover:text-red-400">API Documentation</a>
          <a href="/terms" className="hover:text-red-400">Terms of Service</a>
          <a href="/report" className="hover:text-red-400">Report a Bug</a>
        </div>
        <div>
          <p className="text-gray-400 text-sm">Contact: admin@shaggytech.online</p>
          <p className="text-gray-600 text-xs mt-4">© 2026 Shaggy API. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
