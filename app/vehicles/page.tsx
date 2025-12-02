'use client'
import { useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import CarCard from '../../components/CarCard'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function VehiclesPage() {
  const [page, setPage] = useState(1)
  const [pageSize] = useState(9)
  const [sort, setSort] = useState('') // '', price_asc, price_desc
  const [fuelType, setFuelType] = useState('')
  const [transmission, setTransmission] = useState('')
  const [tags, setTags] = useState<string[]>([])

  // tag options
  const tagOptions = ['AC', 'Automatic', '5 seats', '7 seats', 'Low Mileage']

  const query = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('pageSize', String(pageSize))
    if (sort) params.set('sort', sort)
    if (fuelType) params.set('fuelType', fuelType)
    if (transmission) params.set('transmission', transmission)
    if (tags.length) params.set('tags', tags.join(','))
    return `/api/vehicles?${params.toString()}`
  }, [page, pageSize, sort, fuelType, transmission, tags])

  const { data, error, mutate } = useSWR(query, fetcher, { revalidateOnFocus: false })

  useEffect(() => {
    // reset page when filters change
    setPage(1)
    // revalidate will be triggered because query changes due to page reset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, fuelType, transmission, tags])

  const vehicles = data?.data || []
  const total = data?.total || 0

  const toggleTag = (t: string) => {
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-4">All Vehicles</h1>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3">
          {/* Filters */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-4">
            <div>
              <label className="text-sm block mb-1">Sort</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="p-2 border rounded">
                <option value="">Newest</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
              </select>
            </div>

            <div>
              <label className="text-sm block mb-1">Fuel</label>
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="p-2 border rounded">
                <option value="">Any</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

            <div>
              <label className="text-sm block mb-1">Transmission</label>
              <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="p-2 border rounded">
                <option value="">Any</option>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div className="mt-3 md:mt-0">
              <label className="text-sm block mb-1">Tags</label>
              <div className="flex gap-2 flex-wrap">
                {tagOptions.map(t => (
                  <button key={t} onClick={() => toggleTag(t)} className={`px-3 py-1 border rounded text-sm ${tags.includes(t) ? 'bg-brand-accent text-white' : 'bg-white'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-1">
          <div className="p-4 border rounded">
            <div className="text-sm text-slate-600">Results</div>
            <div className="text-xl font-bold">{total}</div>
            <div className="mt-3">
              <button onClick={() => { setSort(''); setFuelType(''); setTransmission(''); setTags([]); mutate() }} className="px-3 py-2 bg-slate-100 rounded">Reset</button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="text-red-500">Failed to load vehicles</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {vehicles.length ? vehicles.map((c: any) => (
          <CarCard
            key={c._id}
            id={c._id}
            title={`${c.make} ${c.model}`}
            price={c.pricePerDay}
            image={c.imageUrl || `/placeholder-car.jpg`}
            shortDescription={c.shortDescription}
            tags={c.tags}
          />
        )) : (
          <div className="text-slate-600">No vehicles available yet.</div>
        )}
      </div>

      <div className="mt-6 flex justify-center">
        {vehicles.length > 0 && (page * pageSize) < total ? (
          <button onClick={() => setPage(p => p + 1)} className="px-4 py-2 bg-brand-accent text-white rounded">Load more</button>
        ) : (
          (total === 0) ? null : <div className="text-sm text-slate-500">End of results</div>
        )}
      </div>
    </div>
  )
}