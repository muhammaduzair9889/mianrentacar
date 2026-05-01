'use client'

import React, { createContext, useState, useContext, useEffect } from 'react'

interface CityContextType {
  selectedCity: any | null
  cities: any[]
  setSelectedCity: (cityNameOrEmpty: string) => void
  isLoading: boolean
}

const CityContext = createContext<CityContextType | undefined>(undefined)

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [selectedCity, setSelectedCityState] = useState<any | null>(null)
  const [cities, setCities] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Fetch cities
    fetch('/api/locations')
      .then(res => res.json())
      .then(data => {
        const locs = data.data || []
        setCities(locs)

        // Load from localStorage (city name)
        const saved = localStorage.getItem('selectedCity')
        if (saved) {
          const found = locs.find((l: any) => (l.city || l.name) === saved)
          if (found) setSelectedCityState(found)
          else setSelectedCityState(null)
        } else {
          // default to All Cities (null)
          setSelectedCityState(null)
        }
      })
      .catch(err => {
        console.error('Error fetching cities:', err)
        setCities([])
        setSelectedCityState(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const handleSelectCity = (cityNameOrEmpty: string) => {
    if (!cityNameOrEmpty) {
      // All cities selected
      setSelectedCityState(null)
      localStorage.setItem('selectedCity', '')
      return
    }

    const found = cities.find((c: any) => (c.city || c.name) === cityNameOrEmpty)
    if (found) {
      setSelectedCityState(found)
      localStorage.setItem('selectedCity', cityNameOrEmpty)
    } else {
      // if a name was provided but not found, clear selection
      setSelectedCityState(null)
      localStorage.setItem('selectedCity', '')
    }
  }

  return (
    <CityContext.Provider value={{ selectedCity, cities, setSelectedCity: handleSelectCity, isLoading }}>
      {children}
    </CityContext.Provider>
  )
}

export function useCity() {
  const context = useContext(CityContext)
  if (!context) {
    throw new Error('useCity must be used within CityProvider')
  }
  return context
}
