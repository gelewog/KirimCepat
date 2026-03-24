'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="py-8 px-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white">KirimCepat</span>
            </div>
            <p className="text-sm text-slate-400">Professional courier service for modern businesses.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/features" className="hover:text-blue-400 transition">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-blue-400 transition">Pricing</Link></li>
              <li><Link href="/api-doc" className="hover:text-blue-400 transition">API</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/about" className="hover:text-blue-400 transition">About</Link></li>
              <li><Link href="/blog" className="hover:text-blue-400 transition">Blog</Link></li>
              <li><Link href="/careers" className="hover:text-blue-400 transition">Careers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/help" className="hover:text-blue-400 transition">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-blue-400 transition">Contact</Link></li>
              <li><Link href="/faq" className="hover:text-blue-400 transition">FAQ</Link></li>
            </ul>
          </div>
        </div>
        <div className="text-center pt-8 border-t border-white/10">
          <p className="text-sm text-slate-500">© 2026 KirimCepat. All rights reserved. Made with ❤️ for modern logistics.</p>
        </div>
      </div>
    </footer>
  )
}
