import Link from 'next/link'

interface CarCardProps {
  id?: string
  title: string
  price: number
  image?: string
  shortDescription?: string
  tags?: string[]
  year?: number
  mileage?: number
  fuelType?: string
  transmission?: string
  seats?: number
}

export default function CarCard({
  id,
  title,
  price,
  image,
  shortDescription,
  tags,
  year,
  mileage,
  fuelType,
  transmission,
  seats
}: CarCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow border border-slate-200 overflow-hidden flex flex-col">

      {/* Car Image */}
      <div className="h-44 w-full relative">
        <img
          src={image || '/placeholder-car.jpg'}
          alt={title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        {/* Price Badge */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm">
          <span className="text-lg font-bold text-blue-600">PKR {price}</span>
          <span className="text-xs text-slate-500 font-medium"> /day</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">

        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-slate-900 leading-tight">
            {title}
          </h3>
          {year && (
            <span className="text-sm font-medium bg-slate-100 text-slate-700 px-2 py-1 rounded">
              {year}
            </span>
          )}
        </div>

        {/* Car Specifications */}
        {(mileage || fuelType || transmission || seats) && (
          <div className="mb-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              {mileage && (
                <span className="flex items-center gap-1">
                  <span className="text-slate-400">📊</span>
                  {mileage.toLocaleString()} km
                </span>
              )}
              {fuelType && (
                <span className="flex items-center gap-1">
                  <span className="text-slate-400">⛽</span>
                  {fuelType}
                </span>
              )}
              {transmission && (
                <span className="flex items-center gap-1">
                  <span className="text-slate-400">⚙️</span>
                  {transmission}
                </span>
              )}
              {seats && (
                <span className="flex items-center gap-1">
                  <span className="text-slate-400">👥</span>
                  {seats} seats
                </span>
              )}
            </div>
          </div>
        )}

        {shortDescription && (
          <p className="text-sm text-slate-600 mt-2 mb-3 line-clamp-2">
            {shortDescription}
          </p>
        )}

        {/* Price + Details Button */}
        <div className="flex items-center justify-between mt-auto pt-3">

          {/* Additional Info */}
          <div className="text-sm text-slate-500">
            {fuelType && transmission ? `${fuelType} • ${transmission}` : fuelType || transmission}
          </div>

          {/* CLEAR VISIBLE PROFESSIONAL BUTTON */}
          <Link
            href={id ? `/vehicles/${id}` : "/vehicles"}
            className="
              px-4 py-2
              text-sm font-semibold
              rounded-xl
              bg-[#00B8A9]
              text-white
              shadow-md
              hover:bg-[#009C90]
              active:scale-[0.97]
              transition-all
              border border-[#00B8A9]
            "
          >
            Details
          </Link>
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="
                  text-xs px-2 py-1
                  bg-slate-100
                  text-slate-700
                  rounded-md
                  border border-slate-200
                "
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}