'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Twitter, Linkedin, Github, Globe } from 'lucide-react'
import type { Author } from '../types'

interface AuthorBioProps {
  author: Author
}

export default function AuthorBio({ author }: AuthorBioProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="mt-8"
    >
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <Link href={`/blog/author/${author.id}`} className="flex-shrink-0">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden hover:ring-2 hover:ring-cyan-400/50 transition-all">
              {author.avatar && !author.avatar.startsWith('/') ? (
                <span>{author.avatar}</span>
              ) : author.avatar && author.avatar.startsWith('/') ? (
                <img 
                  src={author.avatar} 
                  alt={author.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`
                  }}
                />
              ) : (
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`}
                  alt={author.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </Link>
          <div className="flex-1">
            <Link href={`/blog/author/${author.id}`} className="hover:opacity-80 transition-opacity">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-white">{author.name}</h3>
                <span className="text-cyan-400 text-sm"> - {author.role}</span>
              </div>
            </Link>
            {author.bio && (
              <p className="text-slate-400 text-sm mb-3">{author.bio}</p>
            )}
            
            <div className="flex flex-wrap gap-4 mb-3">
              {author.followers && (
                <span className="text-xs text-slate-500">{author.followers.toLocaleString()} followers</span>
              )}
              {author.posts && (
                <span className="text-xs text-slate-500">{author.posts} articles</span>
              )}
              {author.joinedDate && (
                <span className="text-xs text-slate-500">Joined {new Date(author.joinedDate).getFullYear()}</span>
              )}
            </div>

            {author.expertise && author.expertise.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-slate-500 mb-1">Keahlian:</p>
                <div className="flex flex-wrap gap-2">
                  {author.expertise.map((skill, index) => (
                    <span key={index} className="px-2 py-1 bg-white/5 text-xs text-slate-300 rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {author.social && (
              <div className="flex items-center gap-3">
                {author.social.twitter && (
                  <a href={`https://twitter.com/${author.social.twitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                    <Twitter className="w-4 h-4" />
                  </a>
                )}
                {author.social.linkedin && (
                  <a href={`https://linkedin.com/in/${author.social.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-500 transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {author.social.github && (
                  <a href={`https://github.com/${author.social.github}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {author.social.website && (
                  <a href={author.social.website} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
