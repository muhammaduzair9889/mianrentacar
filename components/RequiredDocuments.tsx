export default function RequiredDocuments() {
  const cards = [
    {
      icon: '🪪',
      title: "Valid Driver’s License",
      desc: "A government-issued license valid for the vehicle category you want to rent."
    },
    {
      icon: '🆔',
      title: "National ID / Passport",
      desc: "Proof of identity — passport for international guests."
    },
    {
      icon: '🏠',
      title: "Proof of Address",
      desc: "Recent utility bill or bank statement with your current address."
    },
    {
      icon: '💳',
      title: "Security Deposit / Credit Card",
      desc: "A valid credit card for deposit or an agreed security amount."
    },
    {
      icon: '🌍',
      title: "International Driving Permit",
      desc: "Required if you're a foreign renter without local license recognition."
    }
  ]

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Required Documents</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.title} className="p-4 border rounded-lg bg-white/60">
            <div className="text-3xl">{c.icon}</div>
            <h3 className="font-medium mt-2">{c.title}</h3>
            <p className="text-sm text-slate-600 mt-1">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}