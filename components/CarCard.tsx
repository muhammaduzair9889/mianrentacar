import Link from 'next/link'

export default function CarCard({ id, title, price, image, shortDescription, tags }: { id?: string, title: string, price: number, image?: string, shortDescription?: string, tags?: string[] }) {
  return (
    <div className="border rounded-lg overflow-hidden shadow-sm bg-white flex flex-col">
      <div className="h-44 w-full relative">
        <img src={image || '/placeholder-car.jpg'} alt={title} className="h-44 w-full object-cover" loading="lazy" />
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <h3 className="font-medium">{title}</h3>
        {shortDescription && <p className="text-sm text-slate-600 mt-1 line-clamp-2">{shortDescription}</p>}
        <div className="flex items-center justify-between mt-3">
          <div className="text-lg font-semibold">${price}/day</div>
          {id ? <Link href={`/vehicles/${id}`} className="text-sm text-brand-accent">Details</Link> : <Link href="/vehicles" className="text-sm text-brand-accent">Details</Link>}
        </div>
        {tags && tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="text-xs px-2 py-1 bg-slate-100 rounded">{t}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}