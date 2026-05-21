'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

type Appointment = {
  id?: string
  profile_id: string
  appointment_date: string
  clinic_name?: string
  memo?: string
}

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [profileId, setProfileId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())

  const [form, setForm] = useState({
    appointment_date: '',
    appointment_time: '10:00',
    clinic_name: '',
    memo: '',
  })

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { window.location.href = '/login'; return }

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

      if (profile) {
        setProfileId(profile.id)
        const { data } = await supabase
          .from('appointments')
          .select('*')
          .eq('profile_id', profile.id)
          .order('appointment_date', { ascending: true })
        setAppointments(data ?? [])
      }
      setLoading(false)
    }
    init()
  }, [])

  const handleSubmit = async () => {
    if (!profileId || !form.appointment_date) return
    setSaving(true)

    const supabase = createClient()
    const dateTime = `${form.appointment_date}T${form.appointment_time}:00`
    const { data, error } = await supabase
      .from('appointments')
      .insert({
        profile_id: profileId,
        appointment_date: dateTime,
        clinic_name: form.clinic_name || null,
        memo: form.memo || null,
      })
      .select().single()

    if (!error && data) {
      setAppointments(prev => [...prev, data].sort((a, b) =>
        new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime()
      ))
      setShowForm(false)
      setForm({ appointment_date: '', appointment_time: '10:00', clinic_name: '', memo: '' })
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 예약을 삭제할까요?')) return
    const supabase = createClient()
    await supabase.from('appointments').delete().eq('id', id)
    setAppointments(prev => prev.filter(a => a.id !== id))
  }

  // 캘린더 계산
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()

  const appointmentDates = new Set(
    appointments.map(a => new Date(a.appointment_date).toDateString())
  )

  const calendarDays = []
  for (let i = 0; i < firstDay; i++) calendarDays.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d)

  if (loading) return (
    <main style={{ padding: 32, textAlign: 'center', color: '#6B7280' }}>
      📅 캘린더 불러오는 중...
    </main>
  )

  return (
    <main style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
      {/* 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>📅 치과 예약 캘린더</h1>
          <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>치과 방문 일정을 관리하세요</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '10px 20px', backgroundColor: '#4F46E5',
            color: 'white', border: 'none', borderRadius: 8,
            fontSize: 14, cursor: 'pointer', fontWeight: 'bold',
          }}
        >
          {showForm ? '✕ 닫기' : '+ 예약 추가'}
        </button>
      </div>

      {/* 예약 추가 폼 */}
      {showForm && (
        <div style={{
          background: 'white', border: '1px solid #E5E7EB',
          borderRadius: 16, padding: 24, marginBottom: 24,
        }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: 16 }}>새 예약 추가</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>날짜 *</label>
              <input
                type="date"
                value={form.appointment_date}
                onChange={e => setForm(p => ({ ...p, appointment_date: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>시간 *</label>
              <input
                type="time"
                value={form.appointment_time}
                onChange={e => setForm(p => ({ ...p, appointment_time: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>치과명</label>
              <input
                type="text"
                placeholder="예: 서울치과"
                value={form.clinic_name}
                onChange={e => setForm(p => ({ ...p, clinic_name: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>메모</label>
              <textarea
                placeholder="예: 사랑니 발치 상담"
                value={form.memo}
                onChange={e => setForm(p => ({ ...p, memo: e.target.value }))}
                rows={2}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={saving}
            style={{
              marginTop: 16, padding: '10px 24px',
              backgroundColor: saving ? '#9CA3AF' : '#4F46E5',
              color: 'white', border: 'none', borderRadius: 8,
              fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 'bold',
            }}
          >
            {saving ? '저장 중...' : '💾 저장'}
          </button>
        </div>
      )}

      {/* 캘린더 */}
      <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 24, marginBottom: 24 }}>
        {/* 월 네비게이션 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <button
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            style={{ padding: '6px 12px', border: '1px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', background: 'white', fontSize: 14 }}
          >
            ◀
          </button>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
            {year}년 {month + 1}월
          </h2>
          <button
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            style={{ padding: '6px 12px', border: '1px solid #E5E7EB', borderRadius: 8, cursor: 'pointer', background: 'white', fontSize: 14 }}
          >
            ▶
          </button>
        </div>

        {/* 요일 헤더 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
          {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
            <div key={d} style={{
              textAlign: 'center', fontSize: 12, fontWeight: 'bold', padding: '4px 0',
              color: i === 0 ? '#EF4444' : i === 6 ? '#3B82F6' : '#6B7280',
            }}>{d}</div>
          ))}
        </div>

        {/* 날짜 그리드 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {calendarDays.map((day, idx) => {
            if (!day) return <div key={idx} />
            const dateObj = new Date(year, month, day)
            const isToday = dateObj.toDateString() === today.toDateString()
            const hasAppointment = appointmentDates.has(dateObj.toDateString())
            const dayOfWeek = dateObj.getDay()

            return (
              <div
                key={idx}
                style={{
                  textAlign: 'center', padding: '8px 4px', borderRadius: 8,
                  backgroundColor: isToday ? '#4F46E5' : hasAppointment ? '#EEF2FF' : 'transparent',
                  color: isToday ? 'white' : dayOfWeek === 0 ? '#EF4444' : dayOfWeek === 6 ? '#3B82F6' : '#111827',
                  fontSize: 13, fontWeight: isToday ? 'bold' : 'normal',
                  position: 'relative',
                }}
              >
                {day}
                {hasAppointment && !isToday && (
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    backgroundColor: '#4F46E5', margin: '2px auto 0',
                  }} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 예약 목록 */}
      <h2 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: 12 }}>예약 목록</h2>
      {appointments.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 48, color: '#9CA3AF', fontSize: 14,
          border: '1px dashed #E5E7EB', borderRadius: 16,
        }}>
          예약된 치과 방문이 없어요<br />
          <span style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
            + 예약 추가 버튼을 눌러 일정을 등록해보세요
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {appointments.map(a => {
            const date = new Date(a.appointment_date)
            const isPast = date < today
            return (
              <div
                key={a.id}
                style={{
                  background: 'white', border: '1px solid #E5E7EB',
                  borderRadius: 12, padding: '16px 20px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  opacity: isPast ? 0.6 : 1,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 'bold', fontSize: 15 }}>
                      {date.getFullYear()}년 {date.getMonth() + 1}월 {date.getDate()}일
                    </span>
                    <span style={{
                      fontSize: 12, padding: '2px 8px',
                      backgroundColor: isPast ? '#F3F4F6' : '#EEF2FF',
                      color: isPast ? '#9CA3AF' : '#4F46E5', borderRadius: 20,
                    }}>
                      {isPast ? '지난 예약' : '예정'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#6B7280', display: 'flex', gap: 12 }}>
                    <span>🕐 {date.getHours().toString().padStart(2, '0')}:{date.getMinutes().toString().padStart(2, '0')}</span>
                    {a.clinic_name && <span>🏥 {a.clinic_name}</span>}
                  </div>
                  {a.memo && <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{a.memo}</p>}
                </div>
                <button
                  onClick={() => handleDelete(a.id!)}
                  style={{
                    padding: '6px 12px', backgroundColor: 'white',
                    color: '#EF4444', border: '1px solid #FCA5A5',
                    borderRadius: 8, fontSize: 12, cursor: 'pointer',
                  }}
                >
                  삭제
                </button>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}