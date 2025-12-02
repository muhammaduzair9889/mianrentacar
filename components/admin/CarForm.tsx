"use client"
import { useForm } from 'react-hook-form'
import { useState, useEffect } from 'react'

export default function CarForm({ car = {}, onSaved, onCancel }: any) {
  const { register, handleSubmit, setValue, watch } = useForm({ defaultValues: car })
  const [uploading, setUploading] = useState(false)
  const [imageUrl, setImageUrl] = useState(car.imageUrl || '')
  const [featureInput, setFeatureInput] = useState('')
  const features = watch('features') || []

  useEffect(() => {
    setValue('imageUrl', imageUrl)
  }, [imageUrl, setValue])

  // ensure features field exists
  useEffect(() => {
    if (!Array.isArray(car.features) && !watch('features')) setValue('features', car.features || [])
  }, [])

  const addFeature = () => {
    const v = (featureInput || '').trim()
    if (!v) return
    const next = Array.isArray(features) ? [...features, v] : [v]
    setValue('features', next)
    setFeatureInput('')
  }

  const removeFeature = (idx: number) => {
    const next = (features || []).slice()
    next.splice(idx, 1)
    setValue('features', next)
  }

  const handleFile = async (file: File | null) => {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload/cloudinary', { method: 'POST', body: fd })
      const json = await res.json()
      if (res.ok && json.success && json.data?.secure_url) {
        setImageUrl(json.data.secure_url)
        setValue('imageUrl', json.data.secure_url)
      } else {
        const errorMsg = json?.message || 'Upload failed'
        alert(errorMsg)
      }
    } catch (err: any) {
      alert(`Upload error: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (data: any) => {
    // align pricePerDay and rentPerDay
    if (!data.rentPerDay && data.pricePerDay) data.rentPerDay = data.pricePerDay
    if (!data.pricePerDay && data.rentPerDay) data.pricePerDay = data.rentPerDay
    const payload = { ...data, imageUrl }
    try {
      const url = car && car._id ? `/api/admin/cars/${car._id}` : '/api/admin/cars'
      const method = car && car._id ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const json = await res.json()
      if (res.ok && json.success) {
        onSaved && onSaved()
        alert('Car saved successfully!')
      } else {
        const errorMsg = json?.message || 'Save failed'
        alert(errorMsg)
      }
    } catch (err: any) {
      alert(`Save error: ${err.message}`)
    }
  }

  return (
    <div className="p-4 border rounded bg-white">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-3">
        <div className="grid md:grid-cols-2 gap-2">
          <input {...register('name')} placeholder="Name (display)" className="p-2 border rounded" />
          <input {...register('make')} placeholder="Make" className="p-2 border rounded" />
          <input {...register('model')} placeholder="Model" className="p-2 border rounded" />
          <input {...register('year')} placeholder="Year" className="p-2 border rounded" type="number" />
        </div>

        <textarea {...register('shortDescription')} placeholder="Short Description" className="p-2 border rounded" />
        <textarea {...register('description')} placeholder="Full Description" className="p-2 border rounded" />

        <div className="grid md:grid-cols-3 gap-2">
          <input {...register('pricePerDay')} placeholder="Price per day" className="p-2 border rounded" type="number" />
          <input {...register('rentPerWeek')} placeholder="Weekly rate (optional)" className="p-2 border rounded" type="number" />
          <input {...register('rentPerMonth')} placeholder="Monthly rate (optional)" className="p-2 border rounded" type="number" />
        </div>

        <div className="grid md:grid-cols-3 gap-2">
          <input {...register('seats')} placeholder="Seats" className="p-2 border rounded" type="number" />
          <input {...register('transmission')} placeholder="Transmission" className="p-2 border rounded" />
          <input {...register('fuelType')} placeholder="Fuel Type" className="p-2 border rounded" />
        </div>

        <div className="grid md:grid-cols-3 gap-2">
          <input {...register('mileage')} placeholder="Mileage" className="p-2 border rounded" />
          <input {...register('color')} placeholder="Color" className="p-2 border rounded" />
          <input {...register('engineCapacity')} placeholder="Engine (e.g. 2.0L)" className="p-2 border rounded" />
        </div>

        <div className="grid md:grid-cols-2 gap-2">
          <input {...register('phoneNumber')} placeholder="Phone number" className="p-2 border rounded" />
          <input {...register('whatsappNumber')} placeholder="WhatsApp number" className="p-2 border rounded" />
        </div>

        <div>
          <label className="text-sm block mb-1">Features</label>
          <div className="flex gap-2 mb-2">
            <input value={featureInput} onChange={(e) => setFeatureInput(e.target.value)} placeholder="Add a feature (e.g. GPS, Child seat)" className="p-2 border rounded flex-1" />
            <button type="button" onClick={addFeature} className="px-3 py-2 bg-slate-700 text-white rounded">Add</button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {(features || []).map((f: string, i: number) => (
              <div key={i} className="px-2 py-1 bg-slate-100 rounded inline-flex items-center gap-2">
                <span className="text-sm">{f}</span>
                <button type="button" onClick={() => removeFeature(i)} className="text-red-500">×</button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm block mb-1">Upload Image</label>
          <input type="file" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          <div className="mt-2">{uploading ? 'Uploading...' : (imageUrl ? <img src={imageUrl} alt="uploaded" className="h-28 object-cover rounded" /> : null)}</div>
          <div className="mt-2 text-sm">Or paste URL</div>
          <input value={imageUrl} onChange={(e) => { setImageUrl(e.target.value); setValue('imageUrl', e.target.value) }} placeholder="Image URL" className="p-2 border rounded mt-1 w-full" />
        </div>

        <div className="flex gap-2">
          <button type="submit" className="px-3 py-2 bg-brand-accent text-white rounded">Save</button>
          <button type="button" onClick={onCancel} className="px-3 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  )
}