import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors } from '@/styles/tokens'

async function createCheckIn(formData: FormData) {
  'use server'
  const city = (formData.get('city') as string).trim()
  const country = (formData.get('country') as string).trim()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { error } = await supabase.from('checkins').insert({
  city,
  country,
  user_id: user.id,
})

if (error) {
  console.error('Check-in insert error:', error)
  throw new Error(error.message)
}
  redirect('/profile')
}

export function CheckInForm() {
  return (
    <form
      action={createCheckIn}
      style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 48 }}
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ fontFamily: fonts.ui, fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          City
          <input
            type="text"
            name="city"
            required
            placeholder="Tokyo"
            style={{
              fontFamily: fonts.ui,
              fontSize: '1rem',
              padding: '10px 12px',
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              color: colors.primary,
              minWidth: 140,
            }}
          />
        </label>
        <label style={{ fontFamily: fonts.ui, fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          Country
          <input
            type="text"
            name="country"
            required
            placeholder="Japan"
            style={{
              fontFamily: fonts.ui,
              fontSize: '1rem',
              padding: '10px 12px',
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              color: colors.primary,
              minWidth: 140,
            }}
          />
        </label>
      </div>
      <button
        type="submit"
        style={{
          fontFamily: fonts.ui,
          fontSize: '0.875rem',
          padding: '10px 16px',
          backgroundColor: colors.primary,
          color: '#ffffff',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          alignSelf: 'flex-start',
        }}
      >
        Add check-in
      </button>
    </form>
  )
}
