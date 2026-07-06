'use server'

import { createClient } from '@/lib/supabase/server'

export type CheckInResult = { ok: boolean; error?: string }

export async function createCheckInAction(formData: FormData): Promise<CheckInResult> {
  const city = ((formData.get('city') as string) ?? '').trim()
  const country = ((formData.get('country') as string) ?? '').trim()

  if (!city || !country) return { ok: false, error: 'City and country are required.' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Not signed in.' }

  const { error } = await supabase.from('checkins').insert({ city, country, user_id: user.id })
  if (error) return { ok: false, error: error.message }

  return { ok: true }
}
