'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

export default function SplashPage() {
  const [show, setShow] = useState(true)
  const [progress, setProgress] = useState(0)
  const router = useRouter()

  useEffect(() => {
    // SPLASH SCREEN DURATION - You can change this value (in milliseconds)
    // Currently set to 5000ms = 5 seconds
    const splashDuration = 5000; // 👈 Change this value to adjust splash screen duration
    
    // Check if user prefers reduced motion
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    
    // If user prefers reduced motion, show for shorter time
    const actualDuration = prefersReduced ? 2000 : splashDuration
    
    // Calculate progress interval based on duration
    const progressInterval = actualDuration / 100
    
    // Start progress animation
    const progressTimer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressTimer)
          return 100
        }
        return prev + 1
      })
    }, progressInterval)

    // Set timeout to hide splash and navigate
    const t = setTimeout(() => {
      setShow(false)
      router.push('/home')
    }, actualDuration)

    return () => {
      clearTimeout(t)
      clearInterval(progressTimer)
    }
  }, [router])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden"
        >
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
            
            {/* Road lines animation */}
            <div className="absolute bottom-0 left-0 right-0 h-20 overflow-hidden">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent"
                  style={{ 
                    width: '100%', 
                    top: `${i * 40}px`,
                    filter: 'blur(1px)'
                  }}
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                    delay: i * 0.3
                  }}
                />
              ))}
            </div>
          </div>

          {/* Main content */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-8 px-4">
            {/* Animated logo container */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                duration: 1
              }}
              className="relative"
            >
              {/* Outer ring */}
              <motion.div
                className="w-64 h-64 rounded-full border-4 border-blue-400/30"
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 180, 360]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              {/* Middle ring */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-2 border-cyan-400/40"
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [360, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              {/* Inner logo */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-2xl shadow-blue-500/30">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-center p-4"
                >
                  {/* <div className="text-2xl font-bold mb-1">🚗</div> */}
                  <div className="text-lg font-bold tracking-wider">MAIN RENT</div>
                  <div className="text-sm font-medium opacity-90">A CARS</div>
                </motion.div>
              </div>
            </motion.div>

            {/* Tagline with animation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-center space-y-2"
            >
              <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent animate-gradient-x">
                Premium Car Rentals
              </h2>
              <p className="text-lg text-slate-300 max-w-md">
                Experience luxury, comfort, and reliability in every journey
              </p>
            </motion.div>

            {/* Features animation */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 1 }}
              className="flex flex-wrap justify-center gap-6 mt-4"
            >
              {[
                // { icon: '⚡', text: 'Instant Booking' },
                // { icon: '🎯', text: 'Best Prices' },
                // { icon: '🛡️', text: 'Fully Insured' },
                // { icon: '⭐', text: '5-Star Service' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1 + index * 0.1, type: "spring" }}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="flex flex-col items-center gap-2 px-4 py-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <div className="text-2xl">{feature.icon}</div>
                  <div className="text-sm font-medium text-slate-300">{feature.text}</div>
                </motion.div>
              ))}
            </motion.div>

            {/* Progress bar */}
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 300 }}
              transition={{ delay: 1.5, duration: 0.5 }}
              className="mt-8"
            >
              <div className="w-full max-w-md space-y-2">
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Loading your experience</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <div className="text-xs text-slate-500 text-center">
                  Preparing premium vehicles for you...
                </div>
              </div>
            </motion.div>

            {/* Bottom text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2, duration: 1 }}
              className="absolute bottom-8 text-center text-slate-500 text-sm"
            >
              <div className="flex items-center gap-2 justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full"
                />
                <span>Your journey begins in a moment...</span>
              </div>
            </motion.div>
          </div>

          {/* Particle effects */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}