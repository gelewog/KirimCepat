'use client'

import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { BookOpen } from 'lucide-react'

export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-40 left-20 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-20 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* Reading Progress Bar Skeleton */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-slate-700/50 z-50">
        <div className="h-full w-1/3 bg-gradient-to-r from-blue-500 to-cyan-400" />
      </div>

      <Header />
      
      {/* Breadcrumb Skeleton */}
      <div className="pt-24 pb-4 px-6">
        <div className="max-w-7xl mx-auto pt-4">
          <nav className="flex items-center gap-2">
            <div className="h-4 w-16 bg-slate-700/50 rounded animate-pulse" />
            <div className="w-4 h-4 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-4 w-12 bg-slate-700/50 rounded animate-pulse" />
            <div className="w-4 h-4 bg-slate-700/50 rounded animate-pulse" />
            <div className="h-4 w-32 bg-slate-700/50 rounded animate-pulse" />
          </nav>
        </div>
      </div>

      {/* Article Header Skeleton */}
      <article className="px-6 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            {/* Category & Tags */}
            <div className="flex flex-wrap gap-3">
              <div className="h-6 w-20 bg-slate-700/50 rounded-full" />
              <div className="h-6 w-24 bg-slate-700/50 rounded-full" />
              <div className="h-6 w-16 bg-slate-700/50 rounded-full" />
            </div>

            {/* Title */}
            <div className="space-y-3">
              <div className="h-10 bg-slate-700/50 rounded w-3/4" />
              <div className="h-10 bg-slate-700/50 rounded w-1/2" />
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-700/50 rounded-full" />
                <div className="space-y-2">
                  <div className="h-4 w-24 bg-slate-700/50 rounded" />
                  <div className="h-3 w-16 bg-slate-700/50 rounded" />
                </div>
              </div>
              <div className="h-4 w-20 bg-slate-700/50 rounded" />
              <div className="h-4 w-24 bg-slate-700/50 rounded" />
              <div className="h-4 w-28 bg-slate-700/50 rounded" />
            </div>

            {/* Featured Image */}
            <div className="h-80 bg-slate-700/50 rounded-2xl" />

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-20 bg-slate-700/50 rounded-xl" />
                <div className="h-10 w-24 bg-slate-700/50 rounded-xl" />
                <div className="h-10 w-20 bg-slate-700/50 rounded-xl" />
              </div>
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-700/30 rounded-xl">
                <div className="h-6 w-8 bg-slate-600/50 rounded-lg" />
                <div className="h-6 w-8 bg-slate-600/50 rounded-lg" />
                <div className="h-6 w-8 bg-slate-600/50 rounded-lg" />
                <div className="h-6 w-8 bg-slate-600/50 rounded-lg" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-10 w-28 bg-slate-700/50 rounded-xl flex items-center justify-center px-2">
                  <div className="h-4 w-4 bg-slate-600/50 rounded mr-2" />
                  <div className="h-3 w-8 bg-slate-600/50 rounded mr-2" />
                  <div className="h-4 w-4 bg-slate-600/50 rounded" />
                </div>
                <div className="h-10 w-10 bg-slate-700/50 rounded-xl" />
                <div className="h-10 w-10 bg-slate-700/50 rounded-xl" />
                <div className="h-10 w-10 bg-slate-700/50 rounded-xl" />
                <div className="h-10 w-10 bg-slate-700/50 rounded-xl lg:hidden" />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Article Content Skeleton */}
      <section className="px-6 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar - Artikel Terbaru */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="sticky top-24 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-4 h-4 bg-cyan-500/50 rounded" />
                  <div className="h-5 w-32 bg-slate-700/50 rounded" />
                </div>
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-12 bg-slate-700/30 rounded-lg" />
                  ))}
                </div>
                <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                  <div className="flex justify-between">
                    <div className="h-3 w-10 bg-slate-700/30 rounded" />
                    <div className="h-3 w-12 bg-slate-700/30 rounded" />
                  </div>
                  <div className="flex justify-between">
                    <div className="h-3 w-14 bg-slate-700/30 rounded" />
                    <div className="h-3 w-8 bg-slate-700/30 rounded" />
                  </div>
                  <div className="flex justify-between">
                    <div className="h-3 w-12 bg-slate-700/30 rounded" />
                    <div className="h-3 w-10 bg-slate-700/30 rounded" />
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-8 animate-pulse">
                {/* Excerpt */}
                <div className="mb-8 pb-8 border-b border-white/10">
                  <div className="h-6 bg-slate-700/50 rounded w-full mb-2" />
                  <div className="h-6 bg-slate-700/50 rounded w-5/6 mb-2" />
                  <div className="h-6 bg-slate-700/50 rounded w-4/5" />
                </div>

                {/* Content */}
                <div className="space-y-4">
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-3/4" />
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-5/6" />
                  
                  {/* Heading */}
                  <div className="h-8 bg-slate-700/50 rounded w-1/2 mt-8 mb-4" />
                  
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-2/3" />
                  
                  {/* List */}
                  <div className="space-y-2 mt-4">
                    <div className="h-4 bg-slate-700/50 rounded w-5/6 ml-4" />
                    <div className="h-4 bg-slate-700/50 rounded w-4/5 ml-4" />
                    <div className="h-4 bg-slate-700/50 rounded w-5/6 ml-4" />
                    <div className="h-4 bg-slate-700/50 rounded w-3/4 ml-4" />
                  </div>

                  {/* Heading */}
                  <div className="h-8 bg-slate-700/50 rounded w-1/3 mt-8 mb-4" />
                  
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-4/5" />

                  {/* Blockquote */}
                  <div className="h-20 bg-slate-700/30 rounded-lg border-l-4 border-cyan-500/50 mt-6" />

                  {/* Heading */}
                  <div className="h-8 bg-slate-700/50 rounded w-1/2 mt-8 mb-4" />
                  
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-full" />
                  <div className="h-4 bg-slate-700/50 rounded w-3/4" />

                  {/* Table */}
                  <div className="mt-6 space-y-2">
                    <div className="h-10 bg-slate-700/30 rounded flex">
                      <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                        <div className="h-3 w-16 bg-slate-600/50 rounded" />
                      </div>
                      <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                        <div className="h-3 w-12 bg-slate-600/50 rounded" />
                      </div>
                      <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                        <div className="h-3 w-14 bg-slate-600/50 rounded" />
                      </div>
                      <div className="flex-1 h-full flex items-center px-4">
                        <div className="h-3 w-12 bg-slate-600/50 rounded" />
                      </div>
                    </div>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-12 bg-slate-700/20 rounded flex">
                        <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                          <div className="h-3 w-20 bg-slate-600/30 rounded" />
                        </div>
                        <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                          <div className="h-3 w-10 bg-slate-600/30 rounded" />
                        </div>
                        <div className="flex-1 h-full border-r border-white/5 flex items-center px-4">
                          <div className="h-3 w-12 bg-slate-600/30 rounded" />
                        </div>
                        <div className="flex-1 h-full flex items-center px-4">
                          <div className="h-3 w-14 bg-slate-600/30 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tags */}
                  <div className="mt-8 pt-8 border-t border-white/10">
                    <div className="flex flex-wrap gap-2">
                      <div className="h-6 w-16 bg-slate-700/50 rounded-full" />
                      <div className="h-6 w-20 bg-slate-700/50 rounded-full" />
                      <div className="h-6 w-14 bg-slate-700/50 rounded-full" />
                      <div className="h-6 w-18 bg-slate-700/50 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Author Bio Skeleton */}
              <div className="mt-8">
                <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 animate-pulse">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-16 h-16 bg-slate-700/50 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-3">
                      <div className="h-5 w-32 bg-slate-700/50 rounded" />
                      <div className="h-4 w-full bg-slate-700/30 rounded" />
                      <div className="h-4 w-3/4 bg-slate-700/30 rounded" />
                      <div className="flex gap-4 mt-3">
                        <div className="h-3 w-20 bg-slate-700/30 rounded" />
                        <div className="h-3 w-16 bg-slate-700/30 rounded" />
                        <div className="h-3 w-24 bg-slate-700/30 rounded" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Series Navigation Skeleton */}
              <div className="mt-8">
                <div className="bg-gradient-to-r from-blue-500/10 to-cyan-400/10 rounded-2xl border border-white/5 p-6 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-slate-700/50 rounded-lg" />
                    <div>
                      <div className="h-5 w-40 bg-slate-700/50 rounded mb-2" />
                      <div className="h-3 w-56 bg-slate-700/30 rounded" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <div className="h-3 w-24 bg-slate-700/30 rounded" />
                      <div className="h-3 w-12 bg-slate-700/30 rounded" />
                    </div>
                    <div className="h-2 bg-slate-700/30 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Comments Section Skeleton */}
              <div className="mt-8">
                <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 animate-pulse">
                  <div className="flex items-center justify-between mb-6">
                    <div className="h-6 w-32 bg-slate-700/50 rounded" />
                    <div className="h-8 w-24 bg-slate-700/50 rounded-lg" />
                  </div>
                  
                  {/* Comment Form */}
                  <div className="mb-8 pb-8 border-b border-white/10">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 bg-slate-700/50 rounded-full" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 w-48 bg-slate-700/30 rounded" />
                        <div className="h-24 bg-slate-700/30 rounded-xl" />
                        <div className="h-10 w-32 bg-slate-700/50 rounded-xl ml-auto" />
                      </div>
                    </div>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-6">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex gap-4">
                        <div className="w-10 h-10 bg-slate-700/50 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-24 bg-slate-700/50 rounded" />
                            <div className="h-3 w-16 bg-slate-700/30 rounded" />
                          </div>
                          <div className="h-4 w-full bg-slate-700/30 rounded" />
                          <div className="h-4 w-5/6 bg-slate-700/30 rounded" />
                          <div className="flex gap-4 mt-2">
                            <div className="h-3 w-12 bg-slate-700/30 rounded" />
                            <div className="h-3 w-10 bg-slate-700/30 rounded" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Related Posts Skeleton */}
              <div className="mt-12">
                <div className="h-8 w-40 bg-slate-700/50 rounded mb-6" />
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
                      <div className="h-32 bg-slate-700/50" />
                      <div className="p-4 space-y-3">
                        <div className="flex gap-2">
                          <div className="h-3 w-16 bg-slate-700/30 rounded" />
                          <div className="h-3 w-12 bg-slate-700/30 rounded" />
                        </div>
                        <div className="h-4 w-full bg-slate-700/50 rounded" />
                        <div className="h-4 w-3/4 bg-slate-700/50 rounded" />
                        <div className="h-3 w-1/2 bg-slate-700/30 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Skeleton */}
              <div className="mt-12 flex justify-between items-center">
                <div className="h-12 w-32 bg-slate-700/50 rounded-xl" />
                <div className="flex gap-2">
                  <div className="h-10 w-10 bg-slate-700/50 rounded-xl" />
                  <div className="h-10 w-10 bg-slate-700/50 rounded-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
