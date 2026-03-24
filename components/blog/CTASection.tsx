'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, PenTool, Mail, Twitter, Linkedin, Facebook, Instagram, Github, Youtube } from 'lucide-react'

export default function CTASection() {
  const socialLinks = [
    { icon: Twitter, href: '#', color: 'text-blue-400 hover:text-blue-300' },
    { icon: Linkedin, href: '#', color: 'text-blue-600 hover:text-blue-500' },
    { icon: Facebook, href: '#', color: 'text-blue-500 hover:text-blue-400' },
    { icon: Instagram, href: '#', color: 'text-pink-500 hover:text-pink-400' },
    { icon: Github, href: '#', color: 'text-white hover:text-slate-300' },
    { icon: Youtube, href: '#', color: 'text-red-500 hover:text-red-400' }
  ]

  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl blur-2xl opacity-20" />
          <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ingin Menjadi Kontributor?
            </h2>
            <p className="text-lg text-slate-300 mb-8">
              Bagikan pengetahuan dan pengalaman Anda bersama ribuan pembaca KirimCepat
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/contribute"
                className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
              >
                <PenTool className="w-4 h-4" />
                Tulis Artikel
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Hubungi Tim
              </Link>
            </div>

            {/* Social Links */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <p className="text-sm text-slate-400 mb-4">Ikuti kami di media sosial</p>
              <div className="flex items-center justify-center gap-4">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon
                  return (
                    <Link
                      key={index}
                      href={social.href}
                      className={`w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center ${social.color} hover:bg-white/10 transition-all`}
                    >
                      <Icon className="w-5 h-5" />
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
