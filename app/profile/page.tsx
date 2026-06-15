import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckInForm } from '@/components/CheckInForm'
import { CheckInList } from '@/components/CheckInList'
import { fonts, colors } from '@/styles/tokens'

async function logout() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export default async function ProfilePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: checkIns } = await supabase
    .from('checkins')
    .select('id, city, country, created_at')
    .order('created_at', { ascending: false })

  return (
    <main
      style={{
        maxWidth: 600,
        margin: '0 auto',
        padding: '80px 24px',
        color: colors.primary,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 48 }}>
        <div>
          <h1
            style={{
              fontFamily: fonts.heading,
              fontSize: '2rem',
              fontWeight: 400,
              margin: '0 0 4px',
            }}
          >
            Well Travelled
          </h1>
          <p style={{ fontFamily: fonts.ui, fontSize: '0.875rem', margin: 0, opacity: 0.5 }}>
            {user.email}
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            style={{
              fontFamily: fonts.ui,
              fontSize: '0.875rem',
              padding: '8px 14px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              cursor: 'pointer',
              opacity: 0.6,
            }}
          >
            Log out
          </button>
        </form>
      </div>

      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontFamily: fonts.ui, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20, opacity: 0.5 }}>
          Add a place
        </h2>
        <CheckInForm />
      </section>

      <section>
        <h2 style={{ fontFamily: fonts.ui, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20, opacity: 0.5 }}>
          Places visited
        </h2>
        <CheckInList checkIns={checkIns ?? []} />
      </section>
    </main>
  )
}
