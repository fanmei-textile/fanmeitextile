'use client'
import { useEffect } from 'react'
import { analyticsPath } from '@/lib/analytics'

export function InquiryEntry() {
  useEffect(() => {
    try {
      if (!sessionStorage.getItem('fanmei-entry')) sessionStorage.setItem('fanmei-entry', analyticsPath(location.pathname))
      const campaign = new URLSearchParams(location.search)
      const allowed = /^(google|bing|facebook|instagram|linkedin|organic|cpc|social|email|referral)$/i
      for (const key of ['utm_source', 'utm_medium']) {
        const value = campaign.get(key) || ''
        if (allowed.test(value)) sessionStorage.setItem('fanmei-' + key, value.toLowerCase())
      }
    } catch { /* direct submissions are still available */ }
  }, [])
  return null
}
