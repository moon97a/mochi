'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '/dashboard', label: '홈' },
  { href: '/dashboard/tooth-map', label: '치아 맵' },
  { href: '/dashboard/treatments', label: '치료 이력' },
  { href: '/dashboard/calendar', label: '캘린더' },
  { href: '/dashboard/mypage', label: '마이페이지' },
]

type Message = {
  role: 'user' | 'assistant'
  content: string
}

function FloatingChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '안녕하세요! 치아 관련 궁금한 점을 편하게 물어보세요!\n\n⚠️ 전문의 진단 전 참고용 가이드라인입니다.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const sendMessage = async () => {
    const content = input.trim()
    if (!content || loading) return

    const userMessage: Message = { role: 'user', content }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.message ?? data.error ?? '오류가 발생했어요.',
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '네트워크 오류가 발생했어요.',
      }])
    }
    setLoading(false)
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000 }}>
      {/* 채팅창 */}
      {open && (
        <div style={{
          position: 'absolute',
          bottom: 80,
          right: 0,
          width: 360,
          height: 480,
          backgroundColor: 'white',
          borderRadius: 20,
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp 0.25s ease',
        }}>
          {/* 채팅 헤더 */}
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/images/O_logo.png"
                alt="mochi"
                style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', background: 'white' }}
              />
              <div>
                <div style={{ fontWeight: 'bold', fontSize: 14 }}>모찌에게 물어보기</div>
                <div style={{ fontSize: 11, opacity: 0.8 }}>AI 치아 상담사</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', color: 'white', fontSize: 18, cursor: 'pointer', padding: 4 }}
            >
              ✕
            </button>
          </div>

          {/* 경고 배너 */}
          <div style={{
            padding: '8px 16px',
            backgroundColor: '#FEF3C7',
            fontSize: 11,
            color: '#92400E',
            textAlign: 'center',
          }}>
            ⚠️ 전문의 진단 전 참고용 가이드라인입니다
          </div>

          {/* 메시지 목록 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                {msg.role === 'assistant' && (
                  <img
                    src="/images/O_logo.png"
                    alt="mochi"
                    style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', marginRight: 8, alignSelf: 'flex-end', flexShrink: 0 }}
                  />
                )}
                <div style={{
                  maxWidth: '75%',
                  padding: '10px 14px',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  backgroundColor: msg.role === 'user' ? '#4F46E5' : '#F3F4F6',
                  color: msg.role === 'user' ? 'white' : '#111827',
                  fontSize: 13,
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <img src="/images/O_logo.png" alt="mochi" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ padding: '10px 14px', borderRadius: '18px 18px 18px 4px', backgroundColor: '#F3F4F6', fontSize: 13, color: '#6B7280' }}>
                  답변 작성 중...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* 입력창 */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid #E5E7EB', display: 'flex', gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="궁금한 점을 물어보세요..."
              disabled={loading}
              style={{
                flex: 1, padding: '8px 14px', borderRadius: 20,
                border: '1px solid #E5E7EB', fontSize: 13, outline: 'none',
              }}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{
                padding: '8px 16px', borderRadius: 20, border: 'none',
                backgroundColor: loading || !input.trim() ? '#E5E7EB' : '#4F46E5',
                color: loading || !input.trim() ? '#9CA3AF' : 'white',
                fontSize: 13, cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
              }}
            >
              전송
            </button>
          </div>
        </div>
      )}

      {/* 플로팅 버튼 */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          border: 'none',
          background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
          boxShadow: '0 8px 24px rgba(79,70,229,0.4)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.1)'
          e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,70,229,0.5)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,70,229,0.4)'
        }}
      >
        <img
          src="/images/O_logo.png"
          alt="모찌에게 물어보기"
          style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
        />
      </button>

      {/* 툴팁 */}
      {!open && (
        <div style={{
          position: 'absolute',
          bottom: 72,
          right: 0,
          backgroundColor: '#1E1B4B',
          color: 'white',
          padding: '6px 12px',
          borderRadius: 20,
          fontSize: 12,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          animation: 'fadeIn 0.3s ease',
        }}>
          모찌에게 물어보기 💬
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function NavItem({ href, label }: { href: string; label: string }) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px 12px',
        borderRadius: 8,
        marginBottom: 4,
        backgroundColor: isActive ? '#F3F4F6' : 'transparent',
        color: isActive ? '#111111' : '#444444',
        textDecoration: 'none',
        fontSize: 14,
        fontWeight: isActive ? '700' : '400',
        transition: 'font-weight 0.1s ease, color 0.1s ease',
      }}
      onMouseEnter={e => {
        if (!isActive) {
          e.currentTarget.style.fontWeight = '700'
          e.currentTarget.style.color = '#111111'
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          e.currentTarget.style.fontWeight = '400'
          e.currentTarget.style.color = '#444444'
        }
      }}
    >
      {label}
    </Link>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* 사이드바 */}
      <aside style={{
        width: 220,
        backgroundColor: 'white',
        color: '#312E81',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 0',
        position: 'fixed',
        top: 0, left: 0,
        height: '100vh',
        zIndex: 100,
      }}>
        {/* 로고 */}
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid #E5E7EB' }}>
          <h1 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#111111' }}>MOCHI</h1>
          <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>모두의 치아</p>
        </div>

        {/* 네비게이션 */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {NAV_ITEMS.map(item => (
            <NavItem key={item.href} {...item} />
          ))}
        </nav>

        {/* 로그아웃 */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid #E5E7EB' }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 8,
              border: 'none', backgroundColor: 'transparent',
              color: '#444444', fontSize: 14, cursor: 'pointer',
              textAlign: 'left', fontWeight: '400',
              transition: 'font-weight 0.1s ease, color 0.1s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.fontWeight = '700'
              e.currentTarget.style.color = '#111111'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.fontWeight = '400'
              e.currentTarget.style.color = '#444444'
            }}
          >
            로그아웃
          </button>
        </div>
      </aside>

      {/* 메인 콘텐츠 */}
      <main style={{ marginLeft: 220, flex: 1, minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
        {children}
      </main>

      {/* 전역 플로팅 AI 상담창 */}
      <FloatingChat />
    </div>
  )
}