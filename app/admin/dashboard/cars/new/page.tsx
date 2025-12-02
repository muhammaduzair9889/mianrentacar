'use client'
import { useRouter } from 'next/navigation'
import CarForm from '../../../../../components/admin/CarForm'
import ProtectedAdmin from '../../../../../components/ProtectedAdmin'

function NewCarPage() {
  const router = useRouter()
  return (
    <ProtectedAdmin>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <a href="/admin/dashboard/cars" className="text-slate-600 hover:text-slate-900">← Back</a>
          <h1 className="text-2xl font-semibold">Add New Car</h1>
        </div>
        <CarForm onSaved={() => router.push('/admin/dashboard/cars')} onCancel={() => router.push('/admin/dashboard/cars')} />
      </div>
    </ProtectedAdmin>
  )
}

export default NewCarPage
