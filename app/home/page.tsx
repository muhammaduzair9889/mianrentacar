"use client"
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Hero from '../../components/Hero'
import RequiredDocuments from '../../components/RequiredDocuments'
import FeaturedCars from '../../components/FeaturedCars'
import TopReviews from '../../components/TopReviews'
import WhyChooseUs from '../../components/WhyChooseUs'
import Stats from '../../components/Stats'
import FloatingContactButtons from '../../components/FloatingContactButtons'

export default function HomePage() {
  const [locations, setLocations] = useState<any[]>([])

  const theme = {
    primary: "#2563eb",
    secondary: "#3b82f6",
    accent: "#60a5fa",
    background: "#f8fafc",
    border: "#dbeafe",
    textPrimary: "#1e293b",
    textSecondary: "#64748b",
  };

  useEffect(() => {
    fetch('/api/locations')
      .then(res => res.json())
      .then(json => setLocations(json.data || []))
      .catch(() => setLocations([]))
  }, [])

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <Hero />
        </motion.section>

        {/* Stats Section */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: "-100px" }}
          className="mt-6 md:mt-10"
        >
          <Stats />
        </motion.section>

        {/* Featured Cars Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-14 md:mt-16 px-4 sm:px-6 lg:px-8"
          id="vehicles"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
              >
                Premium Selection
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-3xl md:text-4xl font-bold mb-3"
                style={{ color: theme.textPrimary }}
              >
                Featured <span style={{ color: theme.primary }}>Cars</span>
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-lg text-gray-600 max-w-2xl mx-auto mb-6"
              >
                Discover our premium collection of well-maintained vehicles for every need
              </motion.p>

              {/* City Filter Buttons */}
              {locations.length > 0 && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  viewport={{ once: true }}
                  className="flex flex-wrap justify-center gap-3 mb-8"
                >
                  <Link
                    href="/vehicles"
                    className="px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg"
                    style={{ 
                      backgroundColor: theme.primary,
                      color: 'white'
                    }}
                  >
                    🚗 All Cities
                  </Link>
                  {locations.map((loc: any) => (
                    <Link
                      key={loc._id}
                      href={`/city/${encodeURIComponent(loc.city)}`}
                      className="px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg border-2"
                      style={{ 
                        backgroundColor: 'white',
                        borderColor: theme.border,
                        color: theme.primary
                      }}
                    >
                      📍 {loc.city}
                    </Link>
                  ))}
                </motion.div>
              )}
            </div>
            <FeaturedCars />
          </div>
        </motion.section>

        {/* Why Choose Us Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <WhyChooseUs />
          </div>
        </motion.section>

        {/* Required Documents Section */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-8 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
              >
                Get Started
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-3xl md:text-4xl font-bold mb-3"
                style={{ color: theme.textPrimary }}
              >
                Required <span style={{ color: theme.primary }}>Documents</span>
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-lg text-gray-600 max-w-2xl mx-auto"
              >
                Everything you need to start your journey with us
              </motion.p>
            </div>
            <RequiredDocuments />
          </div>
        </motion.section>

        {/* Customer Reviews Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-3"
              >
                Testimonials
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-3xl md:text-4xl font-bold mb-3"
                style={{ color: theme.textPrimary }}
              >
                Customer <span style={{ color: theme.primary }}>Reviews</span>
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-lg text-gray-600 max-w-2xl mx-auto"
              >
                See what our satisfied customers have to say about their experience
              </motion.p>
            </div>
            <TopReviews />
          </div>
        </motion.section>

        {/* CTA Banner */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-6 md:p-10 text-center text-white shadow-2xl">
              <motion.h2
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="text-2xl md:text-3xl font-bold mb-3"
              >
                Ready to Hit the Road?
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
                className="text-lg mb-6 text-blue-100 max-w-2xl mx-auto"
              >
                Book your perfect car in just a few clicks. No hidden fees, no hassle.
              </motion.p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/vehicles" className="px-6 py-3 bg-white text-blue-600 font-bold rounded-lg hover:shadow-xl transition-all">Browse All Vehicles</Link>
                <Link href="/contact" className="px-6 py-3 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-all">Contact Our Team</Link>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 px-4 sm:px-6 lg:px-8 pb-8"
        >
          <div className="max-w-7xl mx-auto border-t border-gray-100 pt-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-blue-50 rounded-full mb-3">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-gray-600 text-sm">Live Support Available 24/7</span>
              </div>
              <p className="text-gray-500 text-sm">
                © 2025 Uzair. Powered by innovation. All Rights Reserved. | 
                <span className="mx-2">•</span>
                Best Price Guarantee
                <span className="mx-2">•</span>
                Free Cancellation
              </p>
            </div>
          </div>
        </motion.div>

        {/* Floating Contact Buttons */}
        <FloatingContactButtons />
      </div>

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}