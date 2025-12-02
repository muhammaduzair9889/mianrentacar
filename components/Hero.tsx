'use client'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative w-full bg-slate-50 rounded-lg overflow-hidden shadow-sm">
      <div className="md:flex">
        <div className="md:w-1/2 p-6 flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-bold">Reliable Cars. Fair Prices. Ready When You Are.</h1>
          <p className="mt-4 text-slate-600">Convenient online booking, wide selection of well-maintained vehicles, and 24/7 support.</p>
          <div className="mt-6">
            <Link href="#vehicles" className="inline-block bg-brand-accent text-white px-5 py-3 rounded-md">Book Now</Link>
            <Link href="/vehicles" className="ml-3 text-slate-700">Browse Vehicles</Link>
          </div>
        </div>

        <div className="md:w-1/2">
          <img
            alt="Car hero"
            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo'}/image/upload/v1690000000/samples/car.jpg`}
            className="w-full h-64 md:h-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  )
}