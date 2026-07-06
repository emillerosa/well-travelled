import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TripsView } from '@/components/TripsView'

export default async function TripsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: checkIns } = await supabase
    .from('checkins')
    .select('id, city, country, created_at')
    .order('created_at', { ascending: false })

  return <TripsView checkIns={checkIns ?? []} />
}
