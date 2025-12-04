import Link from 'next/link'

export default function CarCard({
  id,
  title,
  price,
  image,
  shortDescription,
  tags
}: {
  id?: string
  title: string
  price: number
  image?: string
  shortDescription?: string
  tags?: string[]
}) {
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
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">

        <h3 className="font-semibold text-lg text-slate-900 leading-tight">
          {title}
        </h3>

        {shortDescription && (
          <p className="text-sm text-slate-600 mt-2 line-clamp-2">
            {shortDescription}
          </p>
        )}

        {/* Price + Details Button */}
        <div className="flex items-center justify-between mt-4">

          {/* Price */}
          <div className="text-xl font-bold text-slate-900">
            PKR{price}
            <span className="text-sm text-slate-500 font-medium"> /day</span>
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
