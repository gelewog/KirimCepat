'use client'

import { useState } from 'react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Code, 
  Copy, 
  Check, 
  Terminal, 
  BookOpen, 
  Key, 
  Shield, 
  Zap, 
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Play,
  Download,
  Mail,
  MessageCircle,
  FileText,
  Github,
  Twitter,
  Bookmark,
  Search,
  Filter,
  Lock,
  Globe,
  Server,
  Cpu,
  Layers,
  Database,
  Cloud,
  Users,
  Package,
  Truck
} from 'lucide-react'

// Enhanced endpoints dengan lebih banyak detail
const endpoints = [
  {
    method: 'GET',
    path: '/api/deliveries',
    desc: 'Get all deliveries',
    category: 'deliveries',
    auth: true,
    rate: '1000/min',
    params: [
      { name: 'page', type: 'number', required: false, desc: 'Page number' },
      { name: 'limit', type: 'number', required: false, desc: 'Items per page' },
      { name: 'status', type: 'string', required: false, desc: 'Filter by status' }
    ],
    response: {
      '200': 'List of deliveries',
      '401': 'Unauthorized',
      '403': 'Forbidden'
    },
    example: {
      curl: 'curl -X GET https://api.kirimcepat.com/v1/deliveries -H "Authorization: Bearer YOUR_API_KEY"',
      response: {
        data: [
          {
            id: 'DEL-123',
            status: 'delivered',
            customer: 'John Doe'
          }
        ],
        total: 100,
        page: 1
      }
    }
  },
  {
    method: 'POST',
    path: '/api/deliveries',
    desc: 'Create new delivery',
    category: 'deliveries',
    auth: true,
    rate: '100/min',
    body: [
      { name: 'customer_id', type: 'string', required: true, desc: 'Customer ID' },
      { name: 'pickup_address', type: 'string', required: true, desc: 'Pickup location' },
      { name: 'delivery_address', type: 'string', required: true, desc: 'Delivery location' },
      { name: 'package_weight', type: 'number', required: true, desc: 'Weight in kg' },
      { name: 'package_description', type: 'string', required: false, desc: 'Description' }
    ],
    response: {
      '201': 'Delivery created',
      '400': 'Invalid input',
      '401': 'Unauthorized'
    },
    example: {
      curl: 'curl -X POST https://api.kirimcepat.com/v1/deliveries -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d \'{"customer_id":"CUST-123","pickup_address":"Jl. Sudirman No.1","delivery_address":"Jl. Thamrin No.2","package_weight":2.5}\'',
      response: {
        id: 'DEL-124',
        status: 'pending',
        tracking_code: 'KC123456789'
      }
    }
  },
  {
    method: 'GET',
    path: '/api/deliveries/[id]',
    desc: 'Get delivery by ID',
    category: 'deliveries',
    auth: true,
    rate: '1000/min',
    params: [
      { name: 'id', type: 'string', required: true, desc: 'Delivery ID' }
    ],
    response: {
      '200': 'Delivery details',
      '404': 'Delivery not found',
      '401': 'Unauthorized'
    },
    example: {
      curl: 'curl -X GET https://api.kirimcepat.com/v1/deliveries/DEL-123 -H "Authorization: Bearer YOUR_API_KEY"',
      response: {
        id: 'DEL-123',
        status: 'delivered',
        customer: 'John Doe',
        pickup_address: 'Jl. Sudirman No.1',
        delivery_address: 'Jl. Thamrin No.2',
        created_at: '2024-01-01T10:00:00Z',
        delivered_at: '2024-01-01T14:30:00Z'
      }
    }
  },
  {
    method: 'PUT',
    path: '/api/deliveries/[id]',
    desc: 'Update delivery',
    category: 'deliveries',
    auth: true,
    rate: '100/min',
    params: [
      { name: 'id', type: 'string', required: true, desc: 'Delivery ID' }
    ],
    body: [
      { name: 'pickup_address', type: 'string', required: false, desc: 'New pickup address' },
      { name: 'delivery_address', type: 'string', required: false, desc: 'New delivery address' },
      { name: 'package_description', type: 'string', required: false, desc: 'New description' }
    ],
    response: {
      '200': 'Delivery updated',
      '400': 'Invalid input',
      '404': 'Delivery not found'
    },
    example: {
      curl: 'curl -X PUT https://api.kirimcepat.com/v1/deliveries/DEL-123 -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d \'{"delivery_address":"Jl. Baru No.5"}\'',
      response: {
        id: 'DEL-123',
        status: 'updated',
        delivery_address: 'Jl. Baru No.5'
      }
    }
  },
  {
    method: 'DELETE',
    path: '/api/deliveries/[id]',
    desc: 'Delete delivery',
    category: 'deliveries',
    auth: true,
    rate: '50/min',
    params: [
      { name: 'id', type: 'string', required: true, desc: 'Delivery ID' }
    ],
    response: {
      '204': 'Delivery deleted',
      '404': 'Delivery not found',
      '401': 'Unauthorized'
    },
    example: {
      curl: 'curl -X DELETE https://api.kirimcepat.com/v1/deliveries/DEL-123 -H "Authorization: Bearer YOUR_API_KEY"'
    }
  },
  {
    method: 'POST',
    path: '/api/deliveries/[id]/assign',
    desc: 'Assign courier',
    category: 'deliveries',
    auth: true,
    rate: '100/min',
    params: [
      { name: 'id', type: 'string', required: true, desc: 'Delivery ID' }
    ],
    body: [
      { name: 'courier_id', type: 'string', required: true, desc: 'Courier ID' }
    ],
    response: {
      '200': 'Courier assigned',
      '400': 'Invalid courier',
      '404': 'Delivery not found'
    },
    example: {
      curl: 'curl -X POST https://api.kirimcepat.com/v1/deliveries/DEL-123/assign -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d \'{"courier_id":"COUR-456"}\'',
      response: {
        id: 'DEL-123',
        courier_id: 'COUR-456',
        status: 'assigned'
      }
    }
  },
  {
    method: 'GET',
    path: '/api/deliveries/track/[code]',
    desc: 'Track delivery by code',
    category: 'tracking',
    auth: false,
    rate: '5000/min',
    params: [
      { name: 'code', type: 'string', required: true, desc: 'Tracking code' }
    ],
    response: {
      '200': 'Tracking information',
      '404': 'Tracking code not found'
    },
    example: {
      curl: 'curl -X GET https://api.kirimcepat.com/v1/deliveries/track/KC123456789',
      response: {
        tracking_code: 'KC123456789',
        status: 'in_transit',
        current_location: 'Jakarta',
        estimated_delivery: '2024-01-02T18:00:00Z',
        history: [
          {
            timestamp: '2024-01-01T10:00:00Z',
            location: 'Jakarta',
            status: 'picked_up'
          },
          {
            timestamp: '2024-01-01T14:00:00Z',
            location: 'Jakarta',
            status: 'in_transit'
          }
        ]
      }
    }
  },
  {
    method: 'GET',
    path: '/api/couriers',
    desc: 'Get all couriers',
    category: 'couriers',
    auth: true,
    rate: '500/min',
    params: [
      { name: 'page', type: 'number', required: false, desc: 'Page number' },
      { name: 'limit', type: 'number', required: false, desc: 'Items per page' },
      { name: 'status', type: 'string', required: false, desc: 'Filter by status' }
    ],
    response: {
      '200': 'List of couriers',
      '401': 'Unauthorized'
    },
    example: {
      curl: 'curl -X GET https://api.kirimcepat.com/v1/couriers -H "Authorization: Bearer YOUR_API_KEY"',
      response: {
        data: [
          {
            id: 'COUR-456',
            name: 'Budi Santoso',
            status: 'available',
            rating: 4.8
          }
        ],
        total: 50,
        page: 1
      }
    }
  },
  {
    method: 'POST',
    path: '/api/couriers/verify',
    desc: 'Verify courier',
    category: 'couriers',
    auth: true,
    rate: '50/min',
    body: [
      { name: 'courier_id', type: 'string', required: true, desc: 'Courier ID' },
      { name: 'verified', type: 'boolean', required: true, desc: 'Verification status' }
    ],
    response: {
      '200': 'Courier verified',
      '400': 'Invalid input',
      '404': 'Courier not found'
    },
    example: {
      curl: 'curl -X POST https://api.kirimcepat.com/v1/couriers/verify -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d \'{"courier_id":"COUR-456","verified":true}\'',
      response: {
        id: 'COUR-456',
        verified: true,
        verified_at: '2024-01-01T10:00:00Z'
      }
    }
  },
  {
    method: 'GET',
    path: '/api/customers',
    desc: 'Get all customers',
    category: 'customers',
    auth: true,
    rate: '500/min',
    params: [
      { name: 'page', type: 'number', required: false, desc: 'Page number' },
      { name: 'limit', type: 'number', required: false, desc: 'Items per page' }
    ],
    response: {
      '200': 'List of customers',
      '401': 'Unauthorized'
    },
    example: {
      curl: 'curl -X GET https://api.kirimcepat.com/v1/customers -H "Authorization: Bearer YOUR_API_KEY"',
      response: {
        data: [
          {
            id: 'CUST-123',
            name: 'John Doe',
            email: 'john@example.com',
            total_orders: 150
          }
        ],
        total: 1000,
        page: 1
      }
    }
  },
  {
    method: 'POST',
    path: '/api/customers',
    desc: 'Create customer',
    category: 'customers',
    auth: true,
    rate: '100/min',
    body: [
      { name: 'name', type: 'string', required: true, desc: 'Customer name' },
      { name: 'email', type: 'string', required: true, desc: 'Customer email' },
      { name: 'phone', type: 'string', required: true, desc: 'Customer phone' },
      { name: 'address', type: 'string', required: true, desc: 'Customer address' }
    ],
    response: {
      '201': 'Customer created',
      '400': 'Invalid input',
      '409': 'Email already exists'
    },
    example: {
      curl: 'curl -X POST https://api.kirimcepat.com/v1/customers -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d \'{"name":"Jane Doe","email":"jane@example.com","phone":"08123456789","address":"Jl. Merdeka No.10"}\'',
      response: {
        id: 'CUST-124',
        name: 'Jane Doe',
        email: 'jane@example.com',
        created_at: '2024-01-01T10:00:00Z'
      }
    }
  }
]

// API Statistics
const apiStats = [
  { label: 'Uptime', value: '99.99%', icon: Clock, color: 'from-green-500 to-emerald-400' },
  { label: 'Response Time', value: '<100ms', icon: Zap, color: 'from-yellow-500 to-orange-400' },
  { label: 'Rate Limit', value: '10K/min', icon: Shield, color: 'from-blue-500 to-cyan-400' },
  { label: 'Endpoints', value: '50+', icon: Layers, color: 'from-purple-500 to-pink-400' }
]

// Code examples in different languages
const codeExamples = {
  curl: `curl -X GET https://api.kirimcepat.com/v1/deliveries \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`,
  javascript: `const response = await fetch('https://api.kirimcepat.com/v1/deliveries', {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});
const data = await response.json();`,
  python: `import requests

response = requests.get(
    'https://api.kirimcepat.com/v1/deliveries',
    headers={
        'Authorization': 'Bearer YOUR_API_KEY',
        'Content-Type': 'application/json'
    }
)
data = response.json()`,
  java: `HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://api.kirimcepat.com/v1/deliveries"))
    .header("Authorization", "Bearer YOUR_API_KEY")
    .header("Content-Type", "application/json")
    .GET()
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());`,
  go: `package main

import (
    "fmt"
    "net/http"
)

func main() {
    client := &http.Client{}
    req, _ := http.NewRequest("GET", "https://api.kirimcepat.com/v1/deliveries", nil)
    req.Header.Set("Authorization", "Bearer YOUR_API_KEY")
    req.Header.Set("Content-Type", "application/json")
    
    resp, _ := client.Do(req)
    defer resp.Body.Close()
}`
}

// SDKs available
const sdks = [
  { language: 'JavaScript', icon: '📦', url: '#' },
  { language: 'Python', icon: '🐍', url: '#' },
  { language: 'Java', icon: '☕', url: '#' },
  { language: 'Go', icon: '🔷', url: '#' },
  { language: 'PHP', icon: '🐘', url: '#' },
  { language: 'Ruby', icon: '💎', url: '#' }
]

export default function ApiPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [copied, setCopied] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('curl')
  const [showApiKey, setShowApiKey] = useState(false)

  const categories = ['all', 'deliveries', 'couriers', 'customers', 'tracking']
  
  const filteredEndpoints = endpoints.filter(ep => {
    const matchesSearch = ep.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ep.desc.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || ep.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-white/10 mb-8"
          >
            <Code className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Developer First API
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            API{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Documentation
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Integrasikan sistem Anda dengan KirimCepat API. 
            Dokumentasi lengkap, contoh kode, dan dukungan 24/7 untuk developer.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="#endpoints"
              className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
            >
              Lihat Endpoints
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 backdrop-blur-sm flex items-center gap-2"
            >
              <Key className="w-4 h-4" />
              Dapatkan API Key
            </Link>
          </div>
        </motion.div>
      </section>

      {/* API Stats */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {apiStats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 text-center">
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${stat.color} bg-opacity-10 mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                    <div className="text-sm text-slate-400">{stat.label}</div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Quick Start Guide */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-blue-500/10 to-cyan-400/10 rounded-3xl p-8 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl">
                <Terminal className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Quick Start</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">1. Dapatkan API Key</h3>
                <div className="bg-slate-900/50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-400">Your API Key</span>
                    <button
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="text-sm text-cyan-400 hover:text-cyan-300"
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-green-400 flex-1">
                      {showApiKey ? 'kc_live_xxxxxxxxxxxxxx' : '••••••••••••••••••••••'}
                    </code>
                    <button
                      onClick={() => copyToClipboard('kc_live_xxxxxxxxxxxxxx')}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-white mb-4">2. Authentication</h3>
                <div className="bg-slate-900/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm text-slate-400">Bearer Token Authentication</span>
                  </div>
                  <code className="text-green-400">Authorization: Bearer YOUR_API_KEY</code>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-4">3. Choose Language</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {Object.keys(codeExamples).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                        selectedLanguage === lang
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                          : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={() => copyToClipboard(codeExamples[selectedLanguage])}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                  <pre className="bg-slate-900/50 rounded-xl p-4 overflow-x-auto">
                    <code className="text-sm text-green-400">
                      {codeExamples[selectedLanguage]}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SDKs Section */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-slate-800/30 rounded-3xl p-8 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-400 rounded-xl">
                <Download className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Official SDKs</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {sdks.map((sdk, index) => (
                <a
                  key={index}
                  href={sdk.url}
                  className="group p-4 bg-slate-900/50 rounded-xl text-center hover:bg-white/5 transition-all duration-300"
                >
                  <div className="text-3xl mb-2">{sdk.icon}</div>
                  <div className="text-white font-medium">{sdk.language}</div>
                  <div className="text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Download →
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search and Filter */}
      <section id="endpoints" className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search endpoints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-800/40 border border-white/5 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-colors"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Endpoints List */}
          <div className="space-y-3">
            {filteredEndpoints.map((ep, index) => {
              const Icon = ep.method === 'GET' ? BookOpen :
                          ep.method === 'POST' ? FileText :
                          ep.method === 'PUT' ? Terminal :
                          ep.method === 'DELETE' ? Shield : Code

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
                    <div
                      className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
                      onClick={() => setSelectedEndpoint(selectedEndpoint === index ? null : index)}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                          ep.method === 'GET' ? 'bg-green-500/20 text-green-400 border border-green-500/20' :
                          ep.method === 'POST' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                          ep.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20' :
                          'bg-red-500/20 text-red-400 border border-red-500/20'
                        }`}>
                          {ep.method}
                        </span>
                        <code className="text-white font-mono text-sm">{ep.path}</code>
                        <span className="text-slate-400 text-sm flex-1">{ep.desc}</span>
                        <div className="flex items-center gap-3">
                          {ep.auth && <Lock className="w-4 h-4 text-slate-400" />}
                          <span className="text-xs text-slate-500">{ep.rate}</span>
                          {selectedEndpoint === index ? (
                            <ChevronUp className="w-5 h-5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {selectedEndpoint === index && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-white/5 p-4 bg-slate-900/30"
                      >
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Parameters */}
                          {(ep.params || ep.body) && (
                            <div>
                              <h4 className="text-sm font-semibold text-white mb-3">
                                {ep.params ? 'Query Parameters' : 'Request Body'}
                              </h4>
                              <div className="space-y-2">
                                {(ep.params || ep.body)?.map((param, i) => (
                                  <div key={i} className="flex items-start gap-2 text-sm">
                                    <code className="text-cyan-400">{param.name}</code>
                                    <span className="text-xs text-slate-500">({param.type})</span>
                                    {param.required && (
                                      <span className="text-xs text-red-400">required</span>
                                    )}
                                    <span className="text-slate-400 text-xs ml-auto">{param.desc}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Responses */}
                          {ep.response && (
                            <div>
                              <h4 className="text-sm font-semibold text-white mb-3">Responses</h4>
                              <div className="space-y-2">
                                {Object.entries(ep.response).map(([code, desc], i) => (
                                  <div key={i} className="flex items-center gap-2 text-sm">
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                      code.startsWith('2') ? 'bg-green-500/20 text-green-400' :
                                      code.startsWith('4') ? 'bg-yellow-500/20 text-yellow-400' :
                                      'bg-red-500/20 text-red-400'
                                    }`}>
                                      {code}
                                    </span>
                                    <span className="text-slate-400">{desc}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Example */}
                        {ep.example && (
                          <div className="mt-4">
                            <h4 className="text-sm font-semibold text-white mb-3">Example</h4>
                            <div className="relative">
                              <button
                                onClick={() => copyToClipboard(ep.example.curl)}
                                className="absolute top-2 right-2 p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Copy className="w-4 h-4 text-slate-400" />
                              </button>
                              <pre className="bg-slate-900/50 rounded-xl p-4 overflow-x-auto">
                                <code className="text-xs text-green-400">{ep.example.curl}</code>
                              </pre>
                            </div>
                            {ep.example.response && (
                              <div className="mt-2">
                                <pre className="bg-slate-900/50 rounded-xl p-4 overflow-x-auto">
                                  <code className="text-xs text-blue-400">
                                    {JSON.stringify(ep.example.response, null, 2)}
                                  </code>
                                </pre>
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Try it Out Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-400 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center">
              <div className="inline-flex p-4 bg-gradient-to-r from-purple-500 to-pink-400 rounded-2xl mb-6">
                <Play className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Coba Langsung</h2>
              <p className="text-lg text-slate-300 mb-8">
                Gunakan API Playground kami untuk mencoba endpoint secara langsung
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="/playground"
                  className="group px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300 flex items-center gap-2"
                >
                  Buka API Playground
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Resources Section */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            <motion.a
              href="#"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300"
            >
              <Github className="w-8 h-8 text-white mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">GitHub Examples</h3>
              <p className="text-slate-400 text-sm mb-4">Lihat contoh kode lengkap di repository GitHub kami</p>
              <span className="text-cyan-400 text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                View on GitHub <ArrowRight className="w-3 h-3" />
              </span>
            </motion.a>

            <motion.a
              href="#"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
              className="group p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300"
            >
              <MessageCircle className="w-8 h-8 text-white mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Developer Forum</h3>
              <p className="text-slate-400 text-sm mb-4">Diskusikan dengan sesama developer dan tim kami</p>
              <span className="text-cyan-400 text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                Join Forum <ArrowRight className="w-3 h-3" />
              </span>
            </motion.a>

            <motion.a
              href="#"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="group p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300"
            >
              <Bookmark className="w-8 h-8 text-white mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Release Notes</h3>
              <p className="text-slate-400 text-sm mb-4">Lihat perubahan dan update terbaru API</p>
              <span className="text-cyan-400 text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                Read Updates <ArrowRight className="w-3 h-3" />
              </span>
            </motion.a>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-6">Butuh Bantuan?</h2>
          <p className="text-slate-300 mb-8">Tim developer kami siap membantu 24/7</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Hubungi Developer Support
            </Link>
            <Link
              href="/docs"
              className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Baca Dokumentasi Lengkap
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}