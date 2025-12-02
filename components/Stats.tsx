export default function Stats() {
  const stats = [
    { value: '500+', label: 'Happy Customers' },
    { value: '5+ yrs', label: 'Years of Excellence' },
    { value: '30+', label: 'Vehicles Available' }
  ]

  return (
    <div className="p-6 bg-slate-50 rounded-md">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map(s => (
          <div key={s.label} className="text-center">
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-sm text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}