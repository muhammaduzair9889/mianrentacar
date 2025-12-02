'use client'
import useSWR from 'swr'
const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function TopReviews() {
  const { data } = useSWR('/api/reviews?top=3', fetcher)
  const fallback = [
    { name: 'Sara L', rating: 5, comment: 'Amazing service and clean car.' },
    { name: 'Ahmed R', rating: 5, comment: 'On-time pickup and great support.' },
    { name: 'John D', rating: 4, comment: 'Smooth booking process.' }
  ]
  const reviews = (data?.data && data.data.length > 0) ? data.data : fallback

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Top Reviews</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reviews.map((r: any, i: number) => (
          <div key={i} className="p-4 border rounded-lg bg-white">
            <div className="flex items-center justify-between">
              <div className="font-medium">{r.name}</div>
              <div className="text-yellow-500">{'★'.repeat(r.rating)}</div>
            </div>
            <p className="text-sm text-slate-600 mt-2">{r.comment}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center">
        <a href="/reviews" className="inline-block px-4 py-2 bg-slate-800 text-white rounded">More reviews</a>
      </div>
    </div>
  )
}