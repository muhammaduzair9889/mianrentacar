export default function WhyChooseUs() {
  const items = [
    { title: '24/7 Support', desc: 'We are here to help any time of day.' },
    { title: 'Maintained Vehicles', desc: 'Regular servicing and inspections.' },
    { title: 'Transparent Pricing', desc: 'No hidden fees — honest rates.' },
    { title: 'Free Roadside Assistance', desc: 'Assistance included in most rentals.' }
  ]

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Why Choose Us</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {items.map(item => (
          <div key={item.title} className="p-4 border rounded-lg bg-white">
            <h3 className="font-medium">{item.title}</h3>
            <p className="text-sm text-slate-600 mt-2">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}