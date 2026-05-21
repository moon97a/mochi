'use client'

import { useState, useRef, useEffect } from 'react'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const QUICK_QUESTIONS = [
  '충치 치료 비용이 얼마나 해요?',
  '임플란트가 꼭 필요한가요?',
  '스케일링은 얼마나 자주 해야 하나요?',
  '크라운 할 때 필요한 서류가 뭔가요?',
  '치과 가기 전 체크리스트 알려주세요',
  '신경치료 꼭 해야 하나요?',
]

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '안녕하세요! 🦷 mochi AI 치아 상담사입니다.\n\n⚠️ 전문의 진단 전 참고용 가이드라인입니다. 치아 관련 궁금한 점을 편하게 물어보세요!',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const content = text ?? input.trim()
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
        content: '네트워크 오류가 발생했어요. 잠시 후 다시 시도해주세요.',
      }])
    }
    setLoading(false)
  }

  return (
    <main style={{ display: 'flex', flexDirection: 'column', height: '100vh', maxWidth: 800, margin: '0 auto' }}>
      {/* 헤더 */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #E5E7EB' }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}> AI 치아 상담</h1>
        <p style={{ fontSize: 12, color: '#EF4444', marginTop: 4 }}>
          ⚠️ 전문의 진단 전 참고용 가이드라인입니다. 정확한 진단은 치과 전문의와 상담하세요.
        </p>
      </div>

      {/* 메시지 목록 */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{
              maxWidth: '75%',
              padding: '12px 16px',
              borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              backgroundColor: msg.role === 'user' ? '#4F46E5' : '#F3F4F6',
              color: msg.role === 'user' ? 'white' : '#111827',
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{
              padding: '12px 16px',
              borderRadius: '18px 18px 18px 4px',
              backgroundColor: '#F3F4F6',
              fontSize: 14,
              color: '#6B7280',
            }}>
              답변 작성 중...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* 빠른 질문 */}
      {messages.length === 1 && (
        <div style={{ padding: '0 24px 12px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {QUICK_QUESTIONS.map(q => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                border: '1px solid #E5E7EB',
                backgroundColor: 'white',
                fontSize: 13,
                cursor: 'pointer',
                color: '#374151',
              }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* 입력창 */}
      <div style={{
        padding: '16px 24px',
        borderTop: '1px solid #E5E7EB',
        display: 'flex',
        gap: 8,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="치아 관련 궁금한 점을 물어보세요..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 24,
            border: '1px solid #E5E7EB',
            fontSize: 14,
            outline: 'none',
          }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{
            padding: '10px 20px',
            borderRadius: 24,
            border: 'none',
            backgroundColor: loading || !input.trim() ? '#E5E7EB' : '#4F46E5',
            color: loading || !input.trim() ? '#9CA3AF' : 'white',
            fontSize: 14,
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
          }}
        >
          전송
        </button>
      </div>
    </main>
  )
}