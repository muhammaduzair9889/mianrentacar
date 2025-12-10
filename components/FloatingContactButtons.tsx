export default function FloatingContactButtons() {
  return (
    <div className="floating-contact">
      <a href="https://wa.me/+923204813073" target="_blank" rel="noreferrer" className="bg-green-500 text-white px-4 py-3 rounded-full shadow-lg inline-flex items-center gap-2">
        <span aria-hidden>💬</span><span className="sr-only">WhatsApp</span>
      </a>
      <a href="tel:+923204813073" className="bg-blue-600 text-white px-4 py-3 rounded-full shadow-lg inline-flex items-center gap-2">
        <span aria-hidden>📞</span><span className="sr-only">Call</span>
      </a>
    </div>
  )
}