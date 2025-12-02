'use client'
import useSWR from 'swr'
import CarCard from './CarCard'
const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function FeaturedCars() {
  const { data, error } = useSWR('/api/vehicles?limit=6', fetcher, { revalidateOnFocus: false })
  const cars = data?.data || []

  if (error) return <div className="text-red-500">Failed to load cars</div>

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cars.length === 0 ? (
        // Fallback sample cards
        <>
          <CarCard title="Toyota Camry" price={45} image="/placeholder-car.jpg" />
          <CarCard title="Honda Civic" price={40} image="/placeholder-car.jpg" />
          <CarCard title="BMW 3 Series" price={90} image="/placeholder-car.jpg" />
        </>
      ) : cars.map((c: any) => {
        const image = c.imageUrl || (c.imagePublicId ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${c.imagePublicId}` : '/placeholder-car.jpg')
        return <CarCard key={c._id} id={c._id} title={(c.make || '') + ' ' + (c.model || '')} price={c.pricePerDay} image={image} />
      })}
    </div>
  )
}