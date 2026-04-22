import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Layers, Plus } from "lucide-react";

// Use Outfit for headings for a premium SaaS look, Inter for body
const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const outfit = Outfit({ subsets: ["latin"], variable: '--font-outfit' });

export const metadata: Metadata = {
  title: "DocGen | HIS Invoices",
  description: "Aplikasi Generator Dokumen Premium",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} ${outfit.variable} font-sans`}>
        <div className="min-h-screen flex flex-col relative z-0">
          {/* Top Navigation */}
          <nav className="glass-nav sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                
                {/* Logo & Brand */}
                <div className="flex-shrink-0 flex items-center">
                  <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 shadow-lg shadow-indigo-500/30 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-300">
                      <Layers className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight" style={{ fontFamily: 'var(--font-outfit)' }}>
                      DocGen
                    </span>
                  </Link>
                </div>
                
                {/* Navigation Actions */}
                <div className="flex items-center space-x-3 sm:space-x-5">
                  <Link 
                    href="/" 
                    className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-semibold transition-all hover:bg-slate-50"
                  >
                    Riwayat
                  </Link>
                  <Link 
                    href="/create" 
                    className="group relative overflow-hidden rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-gray-900/20 transition-all hover:shadow-lg hover:shadow-gray-900/30 hover:-translate-y-0.5"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/20 to-indigo-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500"></div>
                    <div className="relative flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      <span className="hidden sm:inline">Buat Dokumen</span>
                    </div>
                  </Link>
                </div>
                
              </div>
            </div>
          </nav>

          {/* Main Content */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
            {children}
          </main>
          
        </div>
      </body>
    </html>
  );
}
