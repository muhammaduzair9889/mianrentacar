export default function WhyChooseUs() {
  const items = [
    {
      title: "24/7 Support",
      desc: "We are available round the clock to assist you anytime.",
      // icon: "🕑",
    },
    {
      title: "Maintained Vehicles",
      desc: "All cars are regularly inspected and kept in top condition.",
      // icon: "🚗",
    },
    {
      title: "Transparent Pricing",
      desc: "No hidden fees — you get honest and predictable pricing.",
      // icon: "💰",
    },
    {
      title: "Free Roadside Assistance",
      desc: "Roadside assistance included with most rentals.",
      // icon: "🛠️",
    },
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-blue-50/40 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2
            className="text-3xl md:text-4xl font-bold"
            style={{ color: "#1e293b" }}
          >
            Why Choose <span className="text-[#2563eb]">Us</span>
          </h2>
          <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
            We provide an exceptional rental experience backed by
            trust, comfort, and reliability.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.title}
              className="group p-6 bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Icon
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                {item.icon}
              </div> */}

              {/* Title */}
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "#1e293b" }}
              >
                {item.title}
              </h3>

              {/* Description */}
              <p className="text-slate-600 text-sm leading-relaxed">
                {item.desc}
              </p>

              {/* Accent line */}
              <div className="h-1 w-0 group-hover:w-12 bg-[#2563eb] mt-4 rounded-full transition-all duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
