'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  MessageCircle,
} from 'lucide-react'
import { API_BASE_URL } from '@/lib/api/config'
import toast from 'react-hot-toast'

/* CONTACT INFO */
const CONTACT_INFO = {
  phone: '+91 9876543210',
  email: 'support@indianarchpedia.com',
  address: 'Nagpur, Maharashtra, India',
  whatsapp: '+919876543210',
}

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const [loading, setLoading] = useState(false)

  /* ✅ REAL BACKEND SUBMIT */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE_URL}/Contacts`, { // API_BASE_URL already includes /api
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch (e) {
        // Not a JSON response (like a 404 or server crash)
      }

      if (!res.ok) {
        // Handle validation errors from backend
        if (data.errors) {
          const errorMessages = Object.values(data.errors).flat().join('\n');
          toast.error(`Validation Failed: ${errorMessages}`);
        } else {
          toast.error(data?.message || `Submission failed (Status: ${res.status})`)
        }
        setLoading(false)
        return
      }

      toast.success('Contact form submitted successfully')

      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
      })
    } catch (err) {
      console.error(err)
      toast.error('Backend not reachable. Please ensure the server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      'Hi, I would like to know more about Indian ArchPedia designs.'
    )
    window.open(
      `https://wa.me/${CONTACT_INFO.whatsapp.replace(/[^0-9]/g, '')}?text=${message}`,
      '_blank'
    )
  }

  return (
    <div className="min-h-screen bg-mesh-gradient">
      {/* HERO */}
      <div className="relative h-80 bg-gradient-to-br from-midnight-950 via-midnight-900 to-indigo-vibrant overflow-hidden">
        <div className="absolute inset-0 bg-blueprint opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/80 to-transparent" />

        <div className="relative max-w-6xl mx-auto px-4 h-full flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            <div className="technical-label text-gold-500 mb-4">COMMUNICATION CHANNEL / v1.0</div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-4 font-outfit tracking-tighter uppercase">
              Get In <span className="text-gold-500">Touch</span>
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Connect with our architectural design specialists
            </p>
          </motion.div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-16">
          {/* LEFT - Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-4xl font-black mb-4 text-midnight-950 font-outfit">Let's Connect</h2>
              <p className="text-lg text-midnight-600">
                Have questions about our architectural designs? We're here to help you find the perfect blueprint.
              </p>
            </div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="hover-lift"
              >
                <InfoItem
                  icon={<Phone className="w-5 h-5" />}
                  title="Phone"
                  value={CONTACT_INFO.phone}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="hover-lift"
              >
                <InfoItem
                  icon={<Mail className="w-5 h-5" />}
                  title="Email"
                  value={CONTACT_INFO.email}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="hover-lift"
              >
                <InfoItem
                  icon={<MapPin className="w-5 h-5" />}
                  title="Location"
                  value={CONTACT_INFO.address}
                />
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                onClick={handleWhatsApp}
                className="flex items-center gap-3 bg-green-500 text-white px-8 py-4 rounded-xl font-bold hover:bg-green-600 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
              >
                <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Chat on WhatsApp
              </motion.button>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex gap-4 mt-10"
            >
              <Social icon={<Facebook />} />
              <Social icon={<Instagram />} />
              <Social icon={<Twitter />} />
              <Social icon={<Linkedin />} />
            </motion.div>
          </motion.div>

          {/* FORM */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="glass-card rounded-2xl p-8 md:p-10 shadow-2xl border border-white/60"
          >
            <h2 className="text-3xl font-black mb-8 text-midnight-950 font-outfit">Send a Message</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Input
                  label="Name"
                  value={formData.name}
                  onChange={(v: string) =>
                    setFormData({ ...formData, name: v })
                  }
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Input
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(v: string) =>
                    setFormData({ ...formData, email: v })
                  }
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Input
                  label="Phone"
                  value={formData.phone}
                  onChange={(v: string) =>
                    setFormData({ ...formData, phone: v })
                  }
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <label className="font-semibold text-midnight-800 block mb-2">Message</label>
                <textarea
                  required
                  rows={5}
                  className="w-full p-4 border-2 border-midnight-100 rounded-xl focus:outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-500/10 transition-all resize-none bg-white/50 backdrop-blur-sm"
                  value={formData.message}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      message: e.target.value,
                    })
                  }
                  placeholder="Tell us about your project..."
                />
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-gold-500 to-gold-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/30 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all duration-300 group"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/* SMALL COMPONENTS */

function InfoItem({ icon, title, value }: any) {
  return (
    <div className="flex gap-4 items-start p-6 bg-white/60 backdrop-blur-md rounded-xl border border-white/80 transition-all duration-300">
      <div className="p-3 bg-gradient-to-br from-gold-500 to-gold-600 text-white rounded-lg shadow-lg">
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-midnight-900 mb-1">{title}</h4>
        <p className="text-midnight-600">{value}</p>
      </div>
    </div>
  )
}

function Social({ icon }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="w-12 h-12 bg-white/60 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-gold-500 hover:text-white cursor-pointer transition-all duration-300 border border-white/80 hover:shadow-lg hover:shadow-gold-500/20"
    >
      {icon}
    </motion.div>
  )
}

function Input({ label, value, onChange, type = 'text' }: any) {
  return (
    <div className="relative">
      <label className="font-semibold text-midnight-800 block mb-2">{label}</label>
      <input
        type={type}
        required
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full p-4 border-2 border-midnight-100 rounded-xl focus:outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-500/10 transition-all bg-white/50 backdrop-blur-sm placeholder:text-midnight-400"
        placeholder={`Enter your ${label.toLowerCase()}...`}
      />
    </div>
  )
}
