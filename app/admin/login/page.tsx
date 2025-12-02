'use client'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const { register, handleSubmit } = useForm()
  const router = useRouter()

  const onSubmit = async (data: any) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (res.ok) {
      router.push('/admin/dashboard')
    } else {
      const json = await res.json()
      alert(json?.message || 'Login failed')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold">Admin Login</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <input {...register('email', { required: true })} placeholder="Email" className="w-full p-3 border rounded" />
        <input {...register('password', { required: true })} type="password" placeholder="Password" className="w-full p-3 border rounded" />
        <button className="bg-brand-accent text-white px-4 py-2 rounded">Login</button>
      </form>
      <div className="text-sm text-slate-500 mt-4">Use provided admin credentials for first login.</div>
    </div>
  )
}