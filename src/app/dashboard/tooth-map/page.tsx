'use client'

import { useState, useEffect } from 'react'
import ToothMap, { ToothCondition, ToothData } from '@/components/ToothMap'
import { fetchTeeth, saveTooth } from '@/lib/teeth'
import { createClient } from '@/lib/supabase'

const ALL_CONDITIONS: { value: ToothCondition; label: string }[] = [
    { value: 'healthy', label: '✅ 정상' },
    { value: 'cavity', label: '🔴 충치' },
    { value: 'crown', label: '👑 크라운' },
    { value: 'implant', label: '🔩 임플란트' },
    { value: 'wisdom', label: '🦷 사랑니' },
    { value: 'resin', label: '🟡 레진' },
    { value: 'amalgam', label: '⚫ 아말감' },
    { value: 'gi', label: '🟢 GI' },
    { value: 'crack', label: '🟠 균열' },
    { value: 'fracture', label: '🔴 파절' },
    { value: 'inlay', label: '🟣 인레이/온레이' },
    { value: 'denture', label: '🔵 틀니' },
    { value: 'missing', label: '⬛ 발치' },
]

export default function ToothMapPage() {
    const [teeth, setTeeth] = useState<ToothData[]>([])
    const [selectedTooth, setSelectedTooth] = useState<number | null>(null)
    const [showWisdom, setShowWisdom] = useState(false)
    const [profileId, setProfileId] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)

    // 로그인 유저의 기본 프로필 가져오기
    useEffect(() => {
        const init = async () => {
            const supabase = createClient()

            // 세션 먼저 확인
            const { data: { session } } = await supabase.auth.getSession()
            console.log('세션 확인:', session?.user?.id)

            if (!session?.user) {
                window.location.href = '/login'
                return
            }

            const user = session.user

            // 기본 프로필 조회 또는 생성
            // 기본 프로필 조회 또는 생성
            const { data: profile_check, error: profile_error } = await supabase
                .from('profiles')
                .select('id')
                .eq('user_id', user.id)
                .eq('relationship', 'me')
                .single()

            console.log('프로필 조회 결과:', profile_check)
            console.log('프로필 조회 에러:', profile_error)

            let profile = profile_check

            if (!profile) {
                const { data: newProfile } = await supabase
                    .from('profiles')
                    .insert({
                        user_id: user.id,
                        name: user.email?.split('@')[0] ?? '나',
                        relationship: 'me',
                    })
                    .select('id')
                    .single()
                profile = newProfile
            }

            if (profile) {
                setProfileId(profile.id)
                const teethData = await fetchTeeth(profile.id)
                setTeeth(teethData)
            }
            setLoading(false)
        }
        init()
    }, [])

    const selectedToothData = teeth.find(t => t.number === selectedTooth)

    const toggleCondition = async (condition: ToothCondition) => {
        if (!selectedTooth || !profileId) return

        const existing = teeth.find(t => t.number === selectedTooth)
        let updatedTooth: ToothData

        if (existing) {
            const hasCondition = existing.conditions.includes(condition)
            const newConditions = hasCondition
                ? existing.conditions.filter(c => c !== condition)
                : [...existing.conditions, condition]
            updatedTooth = { ...existing, conditions: newConditions }
            setTeeth(prev => prev.map(t => t.number === selectedTooth ? updatedTooth : t))
        } else {
            updatedTooth = { number: selectedTooth, conditions: [condition] }
            setTeeth(prev => [...prev, updatedTooth])
        }

        // DB 저장
        setSaving(true)
        await saveTooth(profileId, updatedTooth)
        setSaving(false)
    }


const updateMemo = async (memo: string) => {
    if (!selectedTooth || !profileId) return

    let updatedTooth: ToothData

    setTeeth(prev => {
        const existing = prev.find(t => t.number === selectedTooth)
        if (existing) {
            updatedTooth = { ...existing, memo }
            return prev.map(t => t.number === selectedTooth ? updatedTooth : t)
        } else {
            updatedTooth = { number: selectedTooth, conditions: [], memo }
            return [...prev, updatedTooth]
        }
    })

    setSaving(true)
    await saveTooth(profileId, updatedTooth!)
    setSaving(false)
}

if (loading) {
    return (
        <main style={{ padding: 32, textAlign: 'center', color: '#6B7280' }}>
            🦷 치아 데이터 불러오는 중...
        </main>
    )
}

return (
    <main style={{ padding: '32px', maxWidth: '900px', margin: '0 auto' }}>
        {/* 헤더 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>🦷 치아 맵</h1>
                <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>
                    치아를 클릭해서 상태를 기록하세요
                    {saving && <span style={{ marginLeft: 8, color: '#4F46E5' }}>저장 중...</span>}
                    {!saving && teeth.length > 0 && <span style={{ marginLeft: 8, color: '#10B981' }}>✓ 저장됨</span>}
                </p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                <input
                    type="checkbox"
                    checked={showWisdom}
                    onChange={e => setShowWisdom(e.target.checked)}
                />
                사랑니 표시
            </label>
        </div>

        {/* 치아 맵 */}
        <div style={{
            background: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: 16,
            padding: 24,
            marginBottom: 24,
            overflowX: 'auto',
        }}>
            <ToothMap
                teeth={teeth}
                onToothClick={setSelectedTooth}
                selectedTooth={selectedTooth}
                showWisdom={showWisdom}
            />
        </div>

        {/* 선택된 치아 상태 편집 */}
        {selectedTooth && (
            <div style={{
                background: 'white',
                border: '1px solid #E5E7EB',
                borderRadius: 16,
                padding: 24,
            }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: 16 }}>
                    {selectedTooth}번 치아 상태
                </h2>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                    {ALL_CONDITIONS.map(({ value, label }) => {
                        const isSelected = selectedToothData?.conditions.includes(value)
                        return (
                            <button
                                key={value}
                                onClick={() => toggleCondition(value)}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: 20,
                                    border: '1px solid',
                                    borderColor: isSelected ? '#4F46E5' : '#E5E7EB',
                                    backgroundColor: isSelected ? '#EEF2FF' : 'white',
                                    color: isSelected ? '#4F46E5' : '#374151',
                                    fontSize: 13,
                                    cursor: 'pointer',
                                    fontWeight: isSelected ? 'bold' : 'normal',
                                }}
                            >
                                {label}
                            </button>
                        )
                    })}
                </div>

                <textarea
                    placeholder="메모 (선택사항)"
                    value={selectedToothData?.memo ?? ''}
                    onChange={e => updateMemo(e.target.value)}
                    rows={2}
                    style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 8,
                        border: '1px solid #E5E7EB',
                        fontSize: 14,
                        resize: 'vertical',
                        boxSizing: 'border-box',
                    }}
                />

                {selectedToothData && selectedToothData.conditions.length > 0 && (
                    <p style={{ marginTop: 12, fontSize: 13, color: '#6B7280' }}>
                        현재 상태: {selectedToothData.conditions.map(c =>
                            ALL_CONDITIONS.find(a => a.value === c)?.label
                        ).join(', ')}
                    </p>
                )}
            </div>
        )}

        {!selectedTooth && (
            <div style={{
                textAlign: 'center',
                padding: 32,
                color: '#9CA3AF',
                fontSize: 14,
            }}>
                위의 치아를 클릭하면 상태를 기록할 수 있어요
            </div>
        )}
    </main>
)
}