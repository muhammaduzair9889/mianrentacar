'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

export default function SplashPage() {
  const [show, setShow] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShow(false)
      router.push("/home")
    }, 3000)

    return () => clearTimeout(timeout)
  }, [router])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-gray-950 via-slate-950 to-gray-900 text-white relative overflow-hidden"
        >

          {/* PROFESSIONAL BACKGROUND WITH SUBTLE TEXTURE */}
          <div className="absolute inset-0">
            {/* SUBTLE NOISE TEXTURE - Fixed encoding */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='256' height='256' viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.02'/%3E%3C/svg%3E")`
              }}
            />
            
            {/* GEOMETRIC GRID LINES */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px] md:bg-[size:80px_80px]" />
            
            {/* RESTRAINED GLOW EFFECTS */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.1 }}
              transition={{ duration: 1.5 }}
              className="absolute w-[300px] h-[300px] md:w-[400px] md:h-[400px] bg-blue-600/15 blur-[100px] md:blur-[120px] top-1/4 left-1/4"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.1 }}
              transition={{ duration: 1.5, delay: 0.5 }}
              className="absolute w-[250px] h-[250px] md:w-[350px] md:h-[350px] bg-cyan-500/10 blur-[80px] md:blur-[100px] bottom-1/4 right-1/4"
            />
          </div>

          {/* MAIN CONTENT CONTAINER */}
          <div className="relative z-10 flex flex-col items-center w-full max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* PREMIUM LOGO CONTAINER */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="p-6 sm:p-8 rounded-2xl md:rounded-3xl bg-gradient-to-br from-white/5 via-white/3 to-white/[0.02] border border-white/10 backdrop-blur-2xl shadow-2xl shadow-black/40 relative overflow-hidden"
            >
              {/* SHIMMER EFFECT */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shimmer" />
              
              {/* PROFESSIONAL LOGO MARK */}
              <div className="relative">
                <motion.div
                  initial={{ rotateY: 90 }}
                  animate={{ rotateY: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="flex items-center justify-center"
                >
                  {/* MODERN CAR LOGO WITH BADGE */}
                  <div className="relative">
                    {/* OUTER CIRCLE */}
                    <div className="absolute inset-0 rounded-full border border-blue-400/20 animate-ping-slow" />
                    
                    {/* MAIN LOGO */}
                    <svg
                      width="100"
                      height="100"
                      viewBox="0 0 100 100"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24"
                    >
                      {/* SHIELD BACKGROUND FOR PREMIUM LOOK */}
                      <path
                        d="M50 15 L85 30 V70 L50 85 L15 70 V30 Z"
                        fill="url(#shieldGradient)"
                        stroke="url(#shieldBorder)"
                        strokeWidth="1.5"
                      />
                      
                      {/* CAR SILHOUETTE */}
                      <path
                        d="M35 45 L40 35 C42 32 46 30 50 30 L60 30 C64 30 68 32 70 35 L75 45"
                        stroke="white"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      
                      {/* WHEELS */}
                      <circle cx="40" cy="52" r="4" fill="white" />
                      <circle cx="70" cy="52" r="4" fill="white" />
                      
                      {/* ROOF LINE */}
                      <path
                        d="M45 35 L55 35"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      
                      {/* BADGE DETAIL */}
                      <circle cx="50" cy="40" r="2" fill="#60A5FA" />
                      
                      <defs>
                        <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#1E40AF" stopOpacity="0.3" />
                          <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.3" />
                        </linearGradient>
                        <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#60A5FA" />
                          <stop offset="100%" stopColor="#22D3EE" />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* VERIFIED BADGE */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.8, type: "spring" }}
                      className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-1"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white" className="w-3 h-3">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* BRAND IDENTITY */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-8 sm:mt-10 text-center space-y-2"
            >
              {/* MAIN BRAND NAME */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-light tracking-wider text-gray-100">
                MIAN
              </h1>
              
              {/* DIVIDER WITH ANIMATION */}
              <div className="flex items-center justify-center gap-3 px-4">
                <div className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-blue-400/30" />
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-1 h-1 rounded-full bg-blue-400"
                />
                <p className="text-xs sm:text-sm font-medium tracking-[0.2em] text-gray-400 uppercase px-2">
                  Rent & Tours
                </p>
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  className="w-1 h-1 rounded-full bg-blue-400"
                />
                <div className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-blue-400/30" />
              </div>
              
              {/* TAGLINE */}
              <p className="text-gray-500 text-xs sm:text-sm tracking-wide font-light pt-2">
                Premium Mobility & Executive Travel
              </p>
            </motion.div>

            {/* PROGRESS INDICATOR */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="w-full max-w-xs sm:max-w-sm mt-10 sm:mt-12 md:mt-16 relative"
            >
              {/* PROGRESS TRACK */}
              <div className="relative h-0.5 bg-gray-800/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                  className="absolute h-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400"
                >
                  {/* GLOW EFFECT ON PROGRESS */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400/30 to-cyan-400/30 blur-sm" />
                </motion.div>
              </div>
              
              {/* ANIMATED MARKER */}
              <motion.div
                animate={{ x: ["0%", "100%"] }}
                transition={{ duration: 2, ease: "easeInOut" }}
                className="absolute -top-1 w-3 h-3 rounded-full bg-gradient-to-br from-white to-blue-200 shadow-lg border border-blue-300/50"
              />
              
              {/* STATUS TEXT */}
              {/* <div className="mt-6 text-center">
                <p className="text-xs text-gray-500 tracking-widest uppercase mb-1">
                  Initializing System
                </p>
                <p className="text-xs text-gray-600 font-light">
                  Securing your premium experience
                </p>
              </div> */}
            </motion.div>

            {/* BOTTOM INFO */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="absolute bottom-6 sm:bottom-8 w-full text-center"
            >
              <div className="space-y-1">
                <p className="text-xs text-gray-600 tracking-wide">
                  © {new Date().getFullYear()} Initializing System
                </p>
                <p className="text-[10px] text-gray-700 tracking-wider">
                  ISO 9001:2015 Certified
                </p>
              </div>
            </motion.div>

            {/* RESPONSIVE GRID LINES (VISIBLE ON DESKTOP) */}
            <div className="hidden lg:block absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />
            <div className="hidden lg:block absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}