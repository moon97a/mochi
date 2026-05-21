'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function WelcomePage() {
  const router = useRouter()

  useEffect(() => {
    // 3초 후 자동으로 온보딩으로 이동
    const timer = setTimeout(() => {
      router.push('/onboarding')
    }, 3000)
    return () => clearTimeout(timer)
  }, [router])

  return (
    <main style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#F9FAFB',
    }}>
      <div style={{
        width: '100%', maxWidth: 420,
        backgroundColor: 'white', borderRadius: 20,
        padding: '56px 40px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
        textAlign: 'center',
      }}>
        {/* 체크 애니메이션 */}
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          backgroundColor: '#111',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          fontSize: 32,
          animation: 'popIn 0.4s ease',
        }}>
          ✓
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#111', marginBottom: 12 }}>
          회원가입 완료!
        </h2>
        <p style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.8, marginBottom: 32 }}>
          MOCHI에 오신 걸 환영해요.<br />
          지금 바로 치아 맵을 만들어볼까요?
        </p>

        {/* 로딩 바 */}
        <div style={{ height: 3, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{
            height: '100%', backgroundColor: '#111', borderRadius: 4,
            animation: 'progress 3s linear forwards',
          }} />
        </div>
        <p style={{ marginTop: 12, fontSize: 12, color: '#9CA3AF' }}>
          잠시 후 자동으로 이동해요...
        </p>

        <button
          onClick={() => router.push('/onboarding')}
          style={{
            marginTop: 24, width: '100%', padding: '13px',
            backgroundColor: '#111', color: 'white',
            border: 'none', borderRadius: 10,
            fontSize: 15, fontWeight: 'bold', cursor: 'pointer',
          }}
        >
          지금 바로 시작하기
        </button>
      </div>

      <style>{`
        @keyframes popIn {
          from { transform: scale(0); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </main>
  )
}