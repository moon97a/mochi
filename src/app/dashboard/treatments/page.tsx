'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { fetchTreatments, addTreatment, deleteTreatment, Treatment } from '@/lib/treatments'

const TREATMENT_TYPES = [
  '스케일링', '충치 치료', '신경 치료', '크라운', '임플란트',
  '발치', '레진', '아말감', 'GI', '인레이/온레이', '틀니', '교정', '미백', '기타'
]

const TOOTH_NUMBERS = [
  11,12,13,14,15,16,17,18,
  21,22,23,24,25,26,27,28,
  31,32,33,34,35,36,37,38,
  41,42,43,44,45,46,47,48,
]

export default function TreatmentsPage() {
  const [treatments, setTreatments] = useState<Treatment[]>([])
  const [profileId, setProfileId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    treatment_type: '스케일링',
    treatment_date: new Date().toISOString().split('T')[0],
    tooth_number: '',
    cost: '',
    clinic_name: '',
    memo: '',
  })

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        window.location.href = '/login'
        return
      }

      let { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .eq('relationship', 'me')
        .single()

      if (!profile) {
        const { data: newProfile } = await supabase
          .from('profiles')
          .insert({
            user_id: session.user.id,
            name: session.user.email?.split('@')[0] ?? '나',
            relationship: 'me',
          })
          .select('id')
          .single()
        profile = newProfile
      }

      if (profile) {
        setProfileId(profile.id)
        const data = await fetchTreatments(profile.id)
        setTreatments(data)
      }
      setLoading(false)
    }
    init()
  }, [])

  const handleSubmit = async () => {
    if (!profileId) return
    if (!form.treatment_type || !form.treatment_date) return

    setSaving(true)
    const success = await addTreatment({
      profile_id: profileId,
      treatment_type: form.treatment_type,
      treatment_date: form.treatment_date,
      tooth_number: form.tooth_number ? parseInt(form.tooth_number) : null,
      cost: form.cost ? parseInt(form.cost) : null,
      clinic_name: form.clinic_name || undefined,
      memo: form.memo || undefined,
    })

    if (success) {
      const data = await fetchTreatments(profileId)
      setTreatments(data)
      setShowForm(false)
      setForm({
        treatment_type: '스케일링',
        treatment_date: new Date().toISOString().split('T')[0],
        tooth_number: '',
        cost: '',
        clinic_name: '',
        memo: '',
      })
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 치료 이력을 삭제할까요?')) return
    const success = await deleteTreatment(id)
    if (success) {
      setTreatments(prev => prev.filter(t => t.id !== id))
    }
  }

  if (loading) {
    return (
      <main style={{ padding: 32, textAlign: 'center', color: '#6B7280' }}>
        📋 치료 이력 불러오는 중...
      </main>
    )
  }

  return (
    <main style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>📋 치료 이력</h1>
          <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>치료 받은 기록을 저장하세요</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 14,
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          {showForm ? '✕ 닫기' : '+ 추가'}
        </button>
      </div>

      {showForm && (
        <div style={{
          background: 'white', border: '1px solid #E5E7EB',
          borderRadius: 16, padding: 24, marginBottom: 24,
        }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: 16 }}>새 치료 이력 추가</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>치료 종류 *</label>
              <select
                value={form.treatment_type}
                onChange={e => setForm(p => ({ ...p, treatment_type: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14 }}
              >
                {TREATMENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>치료 날짜 *</label>
              <input
                type="date"
                value={form.treatment_date}
                onChange={e => setForm(p => ({ ...p, treatment_date: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>치아 번호</label>
              <select
                value={form.tooth_number}
                onChange={e => setForm(p => ({ ...p, tooth_number: e.target.value }))}
                style={{ width: '100%', marginTop: 4, padding: '8px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 14 }}
              >
                <option value="">선택 안함</option>
                {TOOTH_NUMBERS.map(n => <option key={n} value={n}>{n}번</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 'bold' }}>비용 (원)</label>
              <input
                type="number"
                placeholder="예: 150000"
                value={form.cost}
                onChange={e => setForm(p => ({ ...p, cost: e.target.value }))}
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
                placeholder="추가 메모"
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

      {treatments.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 48, color: '#9CA3AF', fontSize: 14,
          border: '1px dashed #E5E7EB', borderRadius: 16,
        }}>
          아직 치료 이력이 없어요<br />
          <span style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
            + 추가 버튼을 눌러 첫 번째 기록을 남겨보세요
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {treatments.map(t => (
            <div
              key={t.id}
              style={{
                background: 'white', border: '1px solid #E5E7EB',
                borderRadius: 12, padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 'bold', fontSize: 15 }}>{t.treatment_type}</span>
                  {t.tooth_number && (
                    <span style={{
                      fontSize: 12, padding: '2px 8px',
                      backgroundColor: '#EEF2FF', color: '#4F46E5', borderRadius: 20,
                    }}>{t.tooth_number}번</span>
                  )}
                </div>
                <div style={{ fontSize: 13, color: '#6B7280', display: 'flex', gap: 12 }}>
                  <span>📅 {t.treatment_date}</span>
                  {t.clinic_name && <span>🏥 {t.clinic_name}</span>}
                  {t.cost && <span>💰 {t.cost.toLocaleString()}원</span>}
                </div>
                {t.memo && <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{t.memo}</p>}
              </div>
              <button
                onClick={() => handleDelete(t.id!)}
                style={{
                  padding: '6px 12px', backgroundColor: 'white',
                  color: '#EF4444', border: '1px solid #FCA5A5',
                  borderRadius: 8, fontSize: 12, cursor: 'pointer',
                }}
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}