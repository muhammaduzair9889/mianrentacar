'use client'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-white rounded-2xl shadow-md">
      
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://res.cloudinary.com/dfifdk8if/image/upload/v1762011707/MianRentACar/qiidfz4smrit06tdqm6z.jpg"   // <-- ADD IMAGE LINK HERE
          alt="Car Rental Hero"
          className="w-full h-full object-cover opacity-90"
        />
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent z-10"></div>

      {/* Content */}
      <div className="relative z-20 max-w-6xl mx-auto px-6 py-24 md:py-32">
        <div className="max-w-xl">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight drop-shadow-lg">
            Drive Your Journey With Comfort & Confidence
          </h1>

          <p className="mt-4 text-slate-200 text-lg md:text-xl drop-shadow-md">
            Premium cars, smooth booking process, trusted service, and unbeatable prices — all in one place.
          </p>

          <div className="mt-8 flex items-center gap-4">
            <Link
              href="#vehicles"
              className="px-6 py-3 bg-brand-accent text-white font-semibold rounded-xl shadow-lg hover:opacity-90 transition-all"
            >
              Book Now
            </Link>

            <Link
              href="/vehicles"
              className="px-6 py-3 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-xl hover:bg-white/30 transition-all"
            >
              Browse Cars
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
