'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ToothCondition } from '@/components/ToothMap'

// 설문 질문 목록
const QUESTIONS = [
  {
    id: 'cavity',
    question: '충치 치료를 받은 치아가 있나요?',
    sub: '레진, 아말감, GI 등 충전 치료 포함',
    options: [
      { label: '없어요', value: 'none' },
      { label: '1~2개', value: 'few' },
      { label: '3개 이상', value: 'many' },
    ],
  },
  {
    id: 'crown',
    question: '크라운(씌운 치아)이 있나요?',
    sub: '금관, 도자기 크라운 등',
    options: [
      { label: '없어요', value: 'none' },
      { label: '1~2개', value: 'few' },
      { label: '3개 이상', value: 'many' },
    ],
  },
  {
    id: 'implant',
    question: '임플란트가 있나요?',
    options: [
      { label: '없어요', value: 'none' },
      { label: '1~2개', value: 'few' },
      { label: '3개 이상', value: 'many' },
    ],
  },
  {
    id: 'missing',
    question: '발치하거나 빠진 치아가 있나요?',
    sub: '임플란트나 틀니로 대체한 경우 제외',
    options: [
      { label: '없어요', value: 'none' },
      { label: '1~2개', value: 'few' },
      { label: '3개 이상', value: 'many' },
    ],
  },
  {
    id: 'wisdom',
    question: '사랑니는 어떻게 됐나요?',
    options: [
      { label: '아직 있어요', value: 'have' },
      { label: '일부 발치했어요', value: 'partial' },
      { label: '모두 발치했어요', value: 'none' },
      { label: '사랑니가 없어요', value: 'noWisdom' },
    ],
  },
  {
    id: 'sensitivity',
    question: '시린 이가 있나요?',
    sub: '찬 음식이나 음료에 시린 느낌',
    options: [
      { label: '없어요', value: 'none' },
      { label: '가끔 있어요', value: 'sometimes' },
      { label: '자주 있어요', value: 'often' },
    ],
  },
]

const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28]
const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]
const WISDOM_TEETH = [18, 28, 38, 48]
const ALL_TEETH = [...UPPER_TEETH, ...LOWER_TEETH]

type Answers = Record<string, string>

// 설문 결과로 치아 맵 자동 생성
function generateTeethFromAnswers(answers: Answers): { number: number; conditions: ToothCondition[] }[] {
  const teeth: { number: number; conditions: ToothCondition[] }[] = []
  const nonWisdomTeeth = ALL_TEETH.filter(n => !WISDOM_TEETH.includes(n))

  // 사랑니 처리
  const wisdomAnswer = answers['wisdom']
  if (wisdomAnswer === 'none' || wisdomAnswer === 'partial') {
    const count = wisdomAnswer === 'none' ? 4 : 2
    WISDOM_TEETH.slice(0, count).forEach(n => {
      teeth.push({ number: n, conditions: ['missing'] })
    })
  } else if (wisdomAnswer === 'have' || wisdomAnswer === 'partial') {
    WISDOM_TEETH.forEach(n => teeth.push({ number: n, conditions: ['wisdom'] }))
  }

  // 랜덤으로 치아 선택해서 상태 부여 (실제 위치는 모르니까 분산 배치)
  const shuffle = (arr: number[]) => [...arr].sort(() => Math.random() - 0.5)
  const available = shuffle(nonWisdomTeeth)
  let idx = 0

  // 충치
  const cavityCount = answers['cavity'] === 'few' ? 2 : answers['cavity'] === 'many' ? 4 : 0
  for (let i = 0; i < cavityCount && idx < available.length; i++, idx++) {
    teeth.push({ number: available[idx], conditions: ['resin'] })
  }

  // 크라운
  const crownCount = answers['crown'] === 'few' ? 2 : answers['crown'] === 'many' ? 4 : 0
  for (let i = 0; i < crownCount && idx < available.length; i++, idx++) {
    teeth.push({ number: available[idx], conditions: ['crown'] })
  }

  // 임플란트
  const implantCount = answers['implant'] === 'few' ? 2 : answers['implant'] === 'many' ? 4 : 0
  for (let i = 0; i < implantCount && idx < available.length; i++, idx++) {
    teeth.push({ number: available[idx], conditions: ['implant'] })
  }

  // 발치
  const missingCount = answers['missing'] === 'few' ? 2 : answers['missing'] === 'many' ? 4 : 0
  for (let i = 0; i < missingCount && idx < available.length; i++, idx++) {
    teeth.push({ number: available[idx], conditions: ['missing'] })
  }

  // 나머지는 정상
  const usedNumbers = new Set(teeth.map(t => t.number))
  ALL_TEETH.forEach(n => {
    if (!usedNumbers.has(n)) {
      teeth.push({ number: n, conditions: ['healthy'] })
    }
  })

  return teeth
}

export default function OnboardingPage() {
  const [step, setStep] = useState<'intro' | 'survey' | 'done'>('intro')
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  const handleAllHealthy = async () => {
    setSaving(true)
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) { router.push('/login'); return }

    // 프로필 가져오거나 생성
    let { data: profile } = await supabase
      .from('profiles').select('id')
      .eq('user_id', session.user.id).eq('relationship', 'me').single()
    if (!profile) {
      const { data: newProfile } = await supabase
        .from('profiles')
        .insert({ user_id: session.user.id, name: session.user.email?.split('@')[0] ?? '나', relationship: 'me' })
        .select('id').single()
      profile = newProfile
    }
    if (!profile) { setSaving(false); return }

    // 모든 치아 정상으로 저장
    const healthyTeeth = ALL_TEETH.map(n => ({
      profile_id: profile!.id,
      tooth_number: n,
      conditions: ['healthy'],
      memo: '',
      updated_at: new Date().toISOString(),
    }))

    await supabase.from('teeth').upsert(healthyTeeth, { onConflict: 'profile_id,tooth_number' })
    setSaving(false)
    router.push('/dashboard/tooth-map')
  }

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value }
    setAnswers(newAnswers)

    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(q => q + 1), 300)
    } else {
      setStep('done')
    }
  }

  const handleSurveyComplete = async () => {
    setSaving(true)
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) { router.push('/login'); return }

    let { data: profile } = await supabase
      .from('profiles').select('id')
      .eq('user_id', session.user.id).eq('relationship', 'me').single()
    if (!profile) {
      const { data: newProfile } = await supabase
        .from('profiles')
        .insert({ user_id: session.user.id, name: session.user.email?.split('@')[0] ?? '나', relationship: 'me' })
        .select('id').single()
      profile = newProfile
    }
    if (!profile) { setSaving(false); return }

    const generatedTeeth = generateTeethFromAnswers(answers)
    const toSave = generatedTeeth.map(t => ({
      profile_id: profile!.id,
      tooth_number: t.number,
      conditions: t.conditions,
      memo: '',
      updated_at: new Date().toISOString(),
    }))

    await supabase.from('teeth').upsert(toSave, { onConflict: 'profile_id,tooth_number' })
    setSaving(false)
    router.push('/dashboard/tooth-map')
  }

  // 인트로 화면
  if (step === 'intro') {
    return (
      <main style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F9FAFB',
      }}>
        <div style={{
          width: '100%', maxWidth: 480,
          backgroundColor: 'white', borderRadius: 20,
          padding: '48px 40px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
          textAlign: 'center',
        }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#111', marginBottom: 12 }}>
            처음 오셨군요!
          </h1>
          <p style={{ color: '#6B7280', fontSize: 15, lineHeight: 1.7, marginBottom: 40 }}>
            지금 치아 상태를 간단히 알려주시면<br />
            나만의 치아 맵을 자동으로 만들어드려요.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              onClick={handleAllHealthy}
              disabled={saving}
              style={{
                padding: '16px', borderRadius: 12,
                border: '1px solid #E5E7EB',
                backgroundColor: 'white', color: '#111',
                fontSize: 15, fontWeight: '600', cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
            >
              내 치아는 모두 건강해요
            </button>
            <button
              onClick={() => setStep('survey')}
              style={{
                padding: '16px', borderRadius: 12,
                border: 'none',
                backgroundColor: '#111', color: 'white',
                fontSize: 15, fontWeight: '600', cursor: 'pointer',
              }}
            >
              설문하고 치아 맵 만들기
            </button>
          </div>
        </div>
      </main>
    )
  }

  // 설문 화면
  if (step === 'survey') {
    const q = QUESTIONS[currentQ]
    const progress = ((currentQ) / QUESTIONS.length) * 100

    return (
      <main style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F9FAFB',
      }}>
        <div style={{
          width: '100%', maxWidth: 480,
          backgroundColor: 'white', borderRadius: 20,
          padding: '48px 40px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
        }}>
          {/* 진행 바 */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: '#9CA3AF' }}>
                {currentQ + 1} / {QUESTIONS.length}
              </span>
              <span style={{ fontSize: 13, color: '#9CA3AF' }}>
                {Math.round(progress)}%
              </span>
            </div>
            <div style={{ height: 4, backgroundColor: '#F3F4F6', borderRadius: 4 }}>
              <div style={{
                height: '100%', borderRadius: 4,
                backgroundColor: '#111',
                width: `${progress}%`,
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>

          {/* 질문 */}
          <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#111', marginBottom: 8 }}>
            {q.question}
          </h2>
          {q.sub && (
            <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 28 }}>{q.sub}</p>
          )}

          {/* 선택지 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: q.sub ? 0 : 28 }}>
            {q.options.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleAnswer(q.id, opt.value)}
                style={{
                  padding: '14px 20px', borderRadius: 12,
                  border: '1px solid #E5E7EB',
                  backgroundColor: answers[q.id] === opt.value ? '#111' : 'white',
                  color: answers[q.id] === opt.value ? 'white' : '#111',
                  fontSize: 14, fontWeight: '500',
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  if (answers[q.id] !== opt.value) e.currentTarget.style.backgroundColor = '#F9FAFB'
                }}
                onMouseLeave={e => {
                  if (answers[q.id] !== opt.value) e.currentTarget.style.backgroundColor = 'white'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* 이전으로 */}
          {currentQ > 0 && (
            <button
              onClick={() => setCurrentQ(q => q - 1)}
              style={{
                marginTop: 24, background: 'none', border: 'none',
                color: '#9CA3AF', fontSize: 13, cursor: 'pointer',
              }}
            >
              이전으로
            </button>
          )}
        </div>
      </main>
    )
  }

  // 완료 화면
  return (
    <main style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#F9FAFB',
    }}>
      <div style={{
        width: '100%', maxWidth: 480,
        backgroundColor: 'white', borderRadius: 20,
        padding: '48px 40px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#111', marginBottom: 12 }}>
          설문 완료!
        </h2>
        <p style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.7, marginBottom: 36 }}>
          답변을 바탕으로 초기 치아 맵을 만들었어요.<br />
          치아 맵에서 직접 수정할 수 있어요.
        </p>
        <button
          onClick={handleSurveyComplete}
          disabled={saving}
          style={{
            width: '100%', padding: '16px', borderRadius: 12,
            border: 'none', backgroundColor: saving ? '#9CA3AF' : '#111',
            color: 'white', fontSize: 15, fontWeight: '700',
            cursor: saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? '치아 맵 생성 중...' : '내 치아 맵 보러 가기'}
        </button>
      </div>
    </main>
  )
}