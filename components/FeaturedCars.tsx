'use client'
import { useState } from 'react'
import useSWR from 'swr'
import CarCard from './CarCard'
import CarDetailsModal from './CarDetailsModal'

const fetcher = (url: string) => fetch(url).then(r => r.json())

interface Car {
  _id: string
  make: string
  model: string
  year: number
  type: string
  transmission: string
  fuelType: string
  seats: number
  pricePerDay: number
  mileage?: number
  engine?: string
  color?: string
  features?: string[]
  description?: string
  imageUrl?: string
  imagePublicId?: string
  available: boolean
}

export default function FeaturedCars() {
  const { data, error } = useSWR('/api/vehicles?limit=6', fetcher, { 
    revalidateOnFocus: false,
    dedupingInterval: 60000 // Cache for 1 minute
  })
  
  const [selectedCar, setSelectedCar] = useState<Car | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const cars: Car[] = data?.data || []

  const handleViewDetails = (car: Car) => {
    setSelectedCar(car)
    setShowDetails(true)
  }

  const closeDetails = () => {
    setShowDetails(false)
    setTimeout(() => setSelectedCar(null), 300)
  }

  if (error) return (
    <div className="text-center py-10">
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg mb-3">
        <span className="text-lg">⚠️</span>
        <span>Failed to load cars</span>
      </div>
      <p className="text-gray-600">Please refresh the page or try again later</p>
    </div>
  )

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.length === 0 ? (
          // Professional fallback sample cards WITHOUT description/features
          <>
            <CarCard 
              id="1"
              title="Toyota Camry LE Hybrid"
              price={45000}
              image="/placeholder-car.jpg"
              year={2023}
              type="Premium Sedan"
              mileage={25000}
              fuelType="Hybrid"
              transmission="Automatic"
              seats={5}
              onViewDetails={() => handleViewDetails({
                _id: "1",
                make: "Toyota",
                model: "Camry LE Hybrid",
                year: 2023,
                type: "Premium Sedan",
                transmission: "Automatic",
                fuelType: "Hybrid",
                seats: 5,
                pricePerDay: 45000,
                mileage: 25000,
                engine: "2.5L 4-Cylinder Hybrid",
                color: "Pearl White",
                features: ["Sunroof", "Navigation", "Leather Seats", "Safety Plus", "Apple CarPlay", "Android Auto"],
                description: "Luxury sedan with premium features and excellent fuel economy",
                available: true
              })}
            />
            
            <CarCard 
              id="2"
              title="Honda Civic RS"
              price={35000}
              image="/placeholder-car.jpg"
              year={2023}
              type="Sport Sedan"
              mileage={18000}
              fuelType="Petrol"
              transmission="CVT"
              seats={5}
              onViewDetails={() => handleViewDetails({
                _id: "2",
                make: "Honda",
                model: "Civic RS",
                year: 2023,
                type: "Sport Sedan",
                transmission: "CVT",
                fuelType: "Petrol",
                seats: 5,
                pricePerDay: 35000,
                mileage: 18000,
                engine: "1.5L Turbo VTEC",
                color: "Rally Red",
                features: ["Sport Mode", "LED Lights", "Wireless Charging", "Honda Sensing", "Sunroof", "Digital Cluster"],
                description: "Sporty sedan with turbocharged performance and advanced safety",
                available: true
              })}
            />
            
            <CarCard 
              id="3"
              title="BMW X5 xDrive40i"
              price={95000}
              image="/placeholder-car.jpg"
              year={2023}
              type="Luxury SUV"
              mileage={12000}
              fuelType="Petrol"
              transmission="Automatic"
              seats={7}
              onViewDetails={() => handleViewDetails({
                _id: "3",
                make: "BMW",
                model: "X5 xDrive40i",
                year: 2023,
                type: "Luxury SUV",
                transmission: "Automatic",
                fuelType: "Petrol",
                seats: 7,
                pricePerDay: 95000,
                mileage: 12000,
                engine: "3.0L Turbo I6",
                color: "Mineral White",
                features: ["Panoramic Roof", "Premium Sound", "Heated Seats", "4WD", "Leather Interior", "Sport Package"],
                description: "Luxury SUV with premium comfort and powerful performance",
                available: true
              })}
            />
          </>
        ) : cars.map((car: Car) => {
          const image = car.imageUrl || 
            (car.imagePublicId ? 
              `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_600,h_400,c_fill/${car.imagePublicId}` : 
              '/placeholder-car.jpg'
            )
          
          // Only passing basic specifications to CarCard
          return (
            <CarCard 
              key={car._id}
              id={car._id}
              title={`${car.make} ${car.model}`}
              price={car.pricePerDay}
              image={image}
              year={car.year}
              type={car.type}
              mileage={car.mileage}
              fuelType={car.fuelType}
              transmission={car.transmission}
              seats={car.seats}
              onViewDetails={() => handleViewDetails(car)}
            />
          )
        })}
      </div>

      {/* Car Details Modal */}
      {selectedCar && (
        <CarDetailsModal 
          car={selectedCar}
          isOpen={showDetails}
          onClose={closeDetails}
        />
      )}
    </>
  )
}