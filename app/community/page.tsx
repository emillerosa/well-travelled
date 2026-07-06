'use client'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

type Step = 'splash' | 'code' | 'apply'

const S: Record<string, React.CSSProperties> = {
  sans:   { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif:  { fontFamily: 'var(--font-caslon), Georgia, serif' },
  label:  { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  page:   { backgroundColor: 'var(--background)', minHeight: '100svh', padding: '0 20px 40px' },
  inner:  { maxWidth: 440, margin: '0 auto', paddingTop: 56 },
}

function BackBtn({ onBack, href }: { onBack?: () => void; href?: string }) {
  if (href) return (
    <Link href={href} style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 36 }}>
      <ArrowLeft size={14} /> Back
    </Link>
  )
  return (
    <button onClick={onBack} style={{ ...S.sans, background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 36, padding: 0 }}>
      <ArrowLeft size={14} /> Back
    </button>
  )
}

// ── Step A: Splash ──────────────────────────────────────────────────────────
function StepSplash({ onHaveCode, onWaitlist }: { onHaveCode: () => void; onWaitlist: () => void }) {
  return (
    <div style={S.page}>
      <div style={S.inner}>
        <BackBtn href="/discover" />
        <p style={{ ...S.label, marginBottom: 10 }}>Community</p>
        <h1 style={{ ...S.serif, fontSize: 34, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 16px', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
          well travelled<br />is in closed beta
        </h1>
        <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 36px' }}>
          If a member sent you a code, enter it below. Otherwise, join the waitlist — we&apos;ll email you when a spot opens.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={onHaveCode}
            style={{ backgroundColor: 'var(--surface)', borderRadius: 12, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}
          >
            <div>
              <p style={{ ...S.sans, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>I have a code</p>
              <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>Skip the waitlist with a member invite.</p>
            </div>
            <ChevronRight size={18} color="var(--text-tertiary)" style={{ flexShrink: 0, marginLeft: 12 }} />
          </button>

          <button
            onClick={onWaitlist}
            style={{ backgroundColor: 'var(--surface)', borderRadius: 12, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}
          >
            <div>
              <p style={{ ...S.sans, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>Join the waitlist</p>
              <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>We&apos;ll be in touch when a spot opens.</p>
            </div>
            <ChevronRight size={18} color="var(--text-tertiary)" style={{ flexShrink: 0, marginLeft: 12 }} />
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Step B: Enter Code ──────────────────────────────────────────────────────
function StepCode({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  const [code, setCode] = useState('')
  const valid = code.replace(/[^A-Z0-9]/gi, '').length >= 8

  return (
    <div style={S.page}>
      <div style={S.inner}>
        <BackBtn onBack={onBack} />
        <p style={{ ...S.label, marginBottom: 10 }}>Invite Code</p>
        <h1 style={{ ...S.serif, fontSize: 34, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 12px', letterSpacing: '-0.02em' }}>
          Enter your code
        </h1>
        <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 36px' }}>
          Then complete a short application so we can get to know you.
        </p>

        <div style={{ marginBottom: 28 }}>
          <p style={{ ...S.label, marginBottom: 8 }}>Code</p>
          <div style={{ backgroundColor: 'var(--surface)', borderRadius: 12, padding: '20px 20px' }}>
            <input
              className="wt-input"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="X X X X - X X X X"
              maxLength={9}
              style={{
                backgroundColor: 'transparent',
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: '0.18em',
                textAlign: 'center',
                color: 'var(--text-primary)',
                borderRadius: 0,
                padding: 0,
              }}
            />
          </div>
        </div>

        <button
          onClick={onContinue}
          disabled={!valid}
          className="wt-btn-primary"
          style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999 }}
        >
          Continue
        </button>
      </div>
    </div>
  )
}

// ── Step C: Application Form ────────────────────────────────────────────────
function StepApply({ onBack }: { onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface)',
    border: 'none',
    borderRadius: 8,
    width: '100%',
    padding: '14px 16px',
    fontSize: 15,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-inter), system-ui, sans-serif',
    outline: 'none',
  }

  const fieldLabel = (text: string) => (
    <p style={{ ...S.label, marginBottom: 6 }}>{text}</p>
  )

  if (submitted) {
    return (
      <div style={{ ...S.page, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div>
          <p style={{ ...S.serif, fontSize: 32, color: 'var(--text-primary)', margin: '0 0 12px' }}>Application sent ✓</p>
          <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 28px', maxWidth: 280 }}>
            We read every application personally. You&apos;ll hear from us soon.
          </p>
          <Link href="/discover">
            <button className="wt-btn-primary" style={{ ...S.sans, padding: '14px 32px', borderRadius: 999, fontSize: 15, fontWeight: 600 }}>
              Back to Discover
            </button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={S.page}>
      <div style={S.inner}>
        <BackBtn onBack={onBack} />
        <p style={{ ...S.label, marginBottom: 10 }}>Application · Waitlist</p>
        <h1 style={{ ...S.serif, fontSize: 32, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
          Tell us about you
        </h1>
        <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 32px' }}>
          We read every application personally.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              {fieldLabel('First Name')}
              <input required placeholder="Emille" style={inputStyle} />
            </div>
            <div>
              {fieldLabel('Last Name')}
              <input required placeholder="Rosa" style={inputStyle} />
            </div>
          </div>

          {/* Email */}
          <div>
            {fieldLabel('Email')}
            <input type="email" required placeholder="you@example.com" style={inputStyle} />
          </div>

          {/* Why join */}
          <div>
            {fieldLabel('Why would you like to join the Well Travelled community?')}
            <textarea required rows={4} placeholder="I travel slowly, deeply..." style={{ ...inputStyle, lineHeight: 1.6 }} />
          </div>

          {/* Unforgettable experience */}
          <div>
            {fieldLabel("What's your most unforgettable travel experience?")}
            <textarea required rows={4} placeholder="A night in..." style={{ ...inputStyle, lineHeight: 1.6 }} />
          </div>

          {/* Languages */}
          <div>
            {fieldLabel('What languages do you speak?')}
            <input placeholder="Type and press enter" style={inputStyle} />
          </div>

          {/* Instagram */}
          <div>
            {fieldLabel('Instagram Handle')}
            <input placeholder="@yourhandle" style={inputStyle} />
          </div>

          <button
            type="submit"
            className="wt-btn-primary"
            style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999, marginTop: 8 }}
          >
            Apply now
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Root: Community flow ────────────────────────────────────────────────────
function CommunityFlow() {
  const searchParams = useSearchParams()
  const initialStep: Step = searchParams.get('step') === 'code' ? 'code' : 'splash'
  const [step, setStep] = useState<Step>(initialStep)

  if (step === 'code')   return <StepCode   onBack={() => setStep('splash')} onContinue={() => setStep('apply')} />
  if (step === 'apply')  return <StepApply  onBack={() => setStep('code')} />

  return (
    <StepSplash
      onHaveCode={() => setStep('code')}
      onWaitlist={() => setStep('apply')}
    />
  )
}

export default function CommunityPage() {
  return (
    <Suspense fallback={null}>
      <CommunityFlow />
    </Suspense>
  )
}
