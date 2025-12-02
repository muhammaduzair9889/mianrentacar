"use client";
import React from "react";
import Link from 'next/link'
// lightweight shim to avoid requiring `framer-motion` at runtime in this
// environment while preserving the same JSX shape used in the file.
// The shim strips known animation props so they are not passed to DOM nodes.
const motion: any = new Proxy({}, {
  get(_target, prop: string) {
    return (props: any) => {
      const { children, initial, animate, transition, whileInView, viewport, whileHover, whileTap, whileFocus, whileHoverEnd, whileTapEnd, ...rest } = props || {}
      return React.createElement(String(prop), rest, children)
    }
  }
})
import { 
  FaHandshake, 
  FaShieldAlt, 
  FaCar, 
  FaHeadset, 
  FaStar, 
  FaUsers,
  FaCogs,
  FaAward
} from "react-icons/fa";

export default function AboutPage() {
  const [showVisionMore, setShowVisionMore] = React.useState(false)
  const theme = {
    primary: "#2563eb", // Royal Blue - Primary brand color
    secondary: "#3b82f6", // Lighter Blue - Secondary accents
    accent: "#60a5fa", // Light Blue - Highlights
    background: "#f8fafc", // Very light blue/white for cards
    border: "#dbeafe", // Soft border blue
    textPrimary: "#1e293b", // Dark blue-gray for text
    textSecondary: "#64748b", // Gray for secondary text
    gradient: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)",
  };

  const team = [
    {
      name: "Aisha Khan",
      role: "Founder & CEO",
      photo: `https://res.cloudinary.com/${
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo"
      }/image/upload/v1690000000/samples/people/woman1.jpg`,
      bio: "Founder with 10+ years experience in travel & rental services.",
      icon: <FaStar className="text-yellow-500" />,
    },
    {
      name: "Bilal Ahmed",
      role: "Head of Fleet",
      photo: `https://res.cloudinary.com/${
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo"
      }/image/upload/v1690000000/samples/people/man1.jpg`,
      bio: "Oversees maintenance, safety checks and vehicle acquisition.",
      icon: <FaCogs className="text-blue-500" />,
    },
  ];

  const features = [
    {
      icon: <FaCar className="text-2xl" />,
      title: "Extensive Fleet",
      description: "Wide range of vehicles from economy to luxury",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <FaShieldAlt className="text-2xl" />,
      title: "Full Insurance",
      description: "Comprehensive coverage for peace of mind",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <FaHeadset className="text-2xl" />,
      title: "24/7 Support",
      description: "Round-the-clock customer assistance",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: <FaHandshake className="text-2xl" />,
      title: "Flexible Rentals",
      description: "Daily, weekly, monthly rental options",
      color: "from-orange-500 to-red-500",
    },
  ];

  const stats = [
    { value: "500+", label: "Happy Customers" },
    { value: "50+", label: "Vehicles" },
    { value: "24/7", label: "Support"},
    { value: "98%", label: "Satisfaction"},
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-white" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm mb-6"
            >
              About CarRental
            </motion.span>
            
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-5xl md:text-6xl font-bold mb-6"
              style={{ color: theme.textPrimary }}
            >
              Driving <span style={{ color: theme.primary }}>Excellence</span> in 
              <span className="block">Car Rentals</span>
            </motion.h1>
            
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl text-gray-600 max-w-3xl mx-auto"
            >
              Your trusted partner for reliable, affordable, and comfortable 
              car rental experiences since 2010.
            </motion.p>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-20"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10, transition: { duration: 0.2 } }}
              className="bg-white p-6 min-h-[140px] rounded-2xl shadow-lg border border-gray-100 text-center flex flex-col items-center justify-center"
            >
              <div className="text-3xl md:text-4xl font-bold leading-tight break-words" style={{ color: theme.primary }}>
                {stat.value}
              </div>
              <div className="text-gray-600 mt-2">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Features Grid */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20"
      >
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 20px 40px rgba(37, 99, 235, 0.1)"
              }}
              className="group bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:border-blue-200 transition-all duration-300"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: theme.textPrimary }}>
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Our Story Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6" style={{ color: theme.textPrimary }}>
              Our <span style={{ color: theme.primary }}>Story</span>
            </h2>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              Founded in 2010, Main Rent A Cars started as a small local rental agency with just 
              5 vehicles and a big dream. Today, we've grown into a trusted name in car rentals, 
              serving thousands of satisfied customers with our commitment to reliability, 
              transparency, and exceptional service.
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex-1 h-px bg-gradient-to-r from-blue-500 to-transparent" />
              <FaAward className="text-3xl" style={{ color: theme.primary }} />
              <div className="flex-1 h-px bg-gradient-to-l from-blue-500 to-transparent" />
            </div>
          </motion.div>
          
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-black/20" />
              <div className="p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                <p className="text-lg mb-6">
                  To revolutionize car rental experiences through innovation,
                  customer-centric services, and sustainable practices.
                </p>
                <motion.button
                  onClick={() => setShowVisionMore(prev => !prev)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:shadow-lg transition-shadow"
                >
                  {showVisionMore ? 'See Less' : 'See More'}
                </motion.button>
              </div>
            </div>

            {showVisionMore && (
              <div className="p-6 bg-white rounded-b-2xl text-gray-700 mt-4">
                <p className="mb-4">
                  We continuously invest in our fleet and people to make sure you get the
                  most reliable vehicles and the friendliest service. Our teams work around the
                  clock to ensure each booking experience is seamless and tailored to your needs.
                </p>
                <p>
                  Additional services include personalized corporate plans, loyalty discounts,
                  and eco-friendly vehicle options. Contact our support team to learn about
                  long-term rental pricing and custom packages.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </motion.section>

      {/* Mission & Values Section */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20"
      >
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-3xl p-8 md:p-12 shadow-xl">
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h3 className="text-3xl font-bold mb-6" style={{ color: theme.textPrimary }}>
                Our Mission & Values
              </h3>
              <ul className="space-y-4">
                {[
                  "Customer-first approach in everything we do",
                  "Transparency in pricing and policies",
                  "Commitment to vehicle safety and maintenance",
                  "Environmental responsibility through eco-friendly practices",
                  "Continuous innovation for better service"
                ].map((item, index) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-gray-700">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h3 className="text-2xl font-semibold mb-4" style={{ color: theme.primary }}>
                Services We Offer
              </h3>
              <div className="space-y-4">
                {[
                  { service: "Daily / Weekly / Monthly Rentals"},
                  { service: "Airport Pickup & Dropoff"},
                  { service: "Long-term Corporate Rentals"},
                  { service: "24/7 Roadside Assistance"},
                  { service: "One-Way Rentals"},
                  { service: "Luxury & Premium Vehicles"}
                ].map((item) => (
                  <div key={item.service} className="flex items-center gap-3 p-3 hover:bg-blue-50 rounded-lg transition-colors">
                    <span className="text-xl"></span>
                    <span className="text-gray-700">{item.service}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Team Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20"
      >
        <div className="text-center mb-12">
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-4xl font-bold mb-4"
            style={{ color: theme.textPrimary }}
          >
            Meet Our <span style={{ color: theme.primary }}>Leadership</span>
          </motion.h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Dedicated professionals committed to providing you with the best car rental experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {team.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="group bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300"
            >
              <div className="p-8">
                <div className="flex items-start gap-6">
                  <motion.div
                    whileHover={{ rotate: 5 }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl opacity-20 group-hover:opacity-30 transition-opacity" />
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-28 h-28 object-cover rounded-xl shadow-lg relative z-10"
                    />
                  </motion.div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold" style={{ color: theme.textPrimary }}>
                          {member.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
                            {member.role}
                          </span>
                          {member.icon}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 mt-4 leading-relaxed">{member.bio}</p>
                    
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "100%" }}
                      transition={{ duration: 1, delay: 0.5 }}
                      viewport={{ once: true }}
                      className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mt-6"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20"
      >
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <motion.h2
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-4xl font-bold mb-4"
          >
            Ready for Your Next Adventure?
          </motion.h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Join thousands of satisfied customers who trust us for their transportation needs
          </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/vehicles" className="px-8 py-4 bg-white text-blue-600 font-bold rounded-xl hover:shadow-2xl transition-all">Book Your Car Now</Link>
              <Link href="/contact" className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-all">Contact Us</Link>
            </div>
        </div>
      </motion.section>
    </div>
  );
}