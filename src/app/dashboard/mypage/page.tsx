'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function MyPage() {
  const [user, setUser] = useState<{ email: string; id: string } | null>(null)
  const [nickname, setNickname] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // 비밀번호 변경
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('')
  const [pwMessage, setPwMessage] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/login'); return }

      setUser({ email: session.user.email ?? '', id: session.user.id })

      // 프로필 불러오기
      const { data: profile } = await supabase
        .from('profiles').select('name')
        .eq('user_id', session.user.id).eq('relationship', 'me').single()

      if (profile) setNickname(profile.name)

      // 아바타 불러오기
      const { data } = await supabase.storage
        .from('avatars')
        .getPublicUrl(`${session.user.id}/avatar`)
      if (data?.publicUrl) setAvatarUrl(data.publicUrl + '?t=' + Date.now())

      setLoading(false)
    }
    init()
  }, [router])

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    const supabase = createClient()
    setSaving(true)
    setMessage('')
    setError('')

    const { error } = await supabase.storage
      .from('avatars')
      .upload(`${user.id}/avatar`, file, { upsert: true })

    if (error) {
      setError('프로필 사진 업로드에 실패했어요.')
    } else {
      const { data } = supabase.storage.from('avatars').getPublicUrl(`${user.id}/avatar`)
      setAvatarUrl(data.publicUrl + '?t=' + Date.now())
      setMessage('프로필 사진이 변경됐어요!')
    }
    setSaving(false)
  }

  const handleSaveNickname = async () => {
    if (!user || !nickname.trim()) { setError('닉네임을 입력해주세요.'); return }
    setSaving(true); setMessage(''); setError('')

    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .update({ name: nickname.trim() })
      .eq('user_id', user.id)
      .eq('relationship', 'me')

    if (error) {
      setError('닉네임 변경에 실패했어요.')
    } else {
      setMessage('닉네임이 변경됐어요!')
    }
    setSaving(false)
  }

  const handleChangePassword = async () => {
    if (!newPassword || !newPasswordConfirm) { setPwError('새 비밀번호를 입력해주세요.'); return }
    if (newPassword !== newPasswordConfirm) { setPwError('새 비밀번호가 일치하지 않아요.'); return }
    if (newPassword.length < 6) { setPwError('비밀번호는 6자 이상이어야 해요.'); return }

    setPwSaving(true); setPwMessage(''); setPwError('')
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })

    if (error) {
      setPwError('비밀번호 변경에 실패했어요. 다시 로그인 후 시도해주세요.')
    } else {
      setPwMessage('비밀번호가 변경됐어요!')
      setCurrentPassword(''); setNewPassword(''); setNewPasswordConfirm('')
    }
    setPwSaving(false)
  }

  const handleDeleteAccount = async () => {
    if (!confirm('정말 탈퇴하시겠어요? 모든 데이터가 삭제되고 복구할 수 없어요.')) return
    if (!confirm('마지막 확인이에요. 정말로 탈퇴하시겠어요?')) return

    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <main style={{ padding: 32, textAlign: 'center', color: '#6B7280' }}>
      불러오는 중...
    </main>
  )

  return (
    <main style={{ padding: '32px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#111', marginBottom: 32 }}>마이페이지</h1>

      {/* 프로필 사진 + 닉네임 */}
      <section style={{
        backgroundColor: 'white', borderRadius: 16,
        padding: 28, marginBottom: 20,
        border: '1px solid #E5E7EB',
      }}>
        <h2 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: 20, color: '#111' }}>프로필</h2>

        {/* 아바타 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: 72, height: 72, borderRadius: '50%',
              backgroundColor: '#F3F4F6',
              backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none',
              backgroundSize: 'cover', backgroundPosition: 'center',
              cursor: 'pointer', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, border: '2px solid #E5E7EB',
              position: 'relative', overflow: 'hidden',
            }}
          >
            {!avatarUrl && '👤'}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              color: 'white', fontSize: 10, textAlign: 'center', padding: '3px 0',
            }}>
              변경
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
          <div>
            <p style={{ fontSize: 14, color: '#111', fontWeight: '600' }}>{user?.email}</p>
            <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>프로필 사진을 클릭해서 변경하세요</p>
          </div>
        </div>

        {/* 닉네임 */}
        <div>
          <label style={{ fontSize: 13, fontWeight: '600', color: '#374151' }}>닉네임</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <input
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="닉네임 입력"
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 10,
                border: '1px solid #E5E7EB', fontSize: 14, outline: 'none',
              }}
              onFocus={e => e.currentTarget.style.borderColor = '#111'}
              onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
            />
            <button
              onClick={handleSaveNickname}
              disabled={saving}
              style={{
                padding: '10px 20px', borderRadius: 10,
                backgroundColor: saving ? '#9CA3AF' : '#111',
                color: 'white', border: 'none',
                fontSize: 14, fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              저장
            </button>
          </div>
        </div>

        {message && <p style={{ marginTop: 12, fontSize: 13, color: '#10B981' }}>{message}</p>}
        {error && <p style={{ marginTop: 12, fontSize: 13, color: '#EF4444' }}>{error}</p>}
      </section>

      {/* 비밀번호 변경 */}
      <section style={{
        backgroundColor: 'white', borderRadius: 16,
        padding: 28, marginBottom: 20,
        border: '1px solid #E5E7EB',
      }}>
        <h2 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: 20, color: '#111' }}>비밀번호 변경</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="password"
            placeholder="새 비밀번호 (6자 이상)"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            style={{
              padding: '10px 14px', borderRadius: 10,
              border: '1px solid #E5E7EB', fontSize: 14, outline: 'none',
            }}
            onFocus={e => e.currentTarget.style.borderColor = '#111'}
            onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
          />
          <input
            type="password"
            placeholder="새 비밀번호 확인"
            value={newPasswordConfirm}
            onChange={e => setNewPasswordConfirm(e.target.value)}
            style={{
              padding: '10px 14px', borderRadius: 10,
              border: '1px solid #E5E7EB', fontSize: 14, outline: 'none',
            }}
            onFocus={e => e.currentTarget.style.borderColor = '#111'}
            onBlur={e => e.currentTarget.style.borderColor = '#E5E7EB'}
          />
        </div>
        {pwError && <p style={{ marginTop: 10, fontSize: 13, color: '#EF4444' }}>{pwError}</p>}
        {pwMessage && <p style={{ marginTop: 10, fontSize: 13, color: '#10B981' }}>{pwMessage}</p>}
        <button
          onClick={handleChangePassword}
          disabled={pwSaving}
          style={{
            marginTop: 14, width: '100%', padding: '11px',
            backgroundColor: pwSaving ? '#9CA3AF' : '#111',
            color: 'white', border: 'none', borderRadius: 10,
            fontSize: 14, fontWeight: '600', cursor: pwSaving ? 'not-allowed' : 'pointer',
          }}
        >
          {pwSaving ? '변경 중...' : '비밀번호 변경'}
        </button>
      </section>

      {/* 회원탈퇴 */}
      <section style={{
        backgroundColor: 'white', borderRadius: 16,
        padding: 28, border: '1px solid #FCA5A5',
      }}>
        <h2 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: 8, color: '#EF4444' }}>회원탈퇴</h2>
        <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 16, lineHeight: 1.6 }}>
          탈퇴 시 모든 치아 데이터, 치료 이력, 예약 정보가 삭제되며 복구할 수 없어요.
        </p>
        <button
          onClick={handleDeleteAccount}
          style={{
            padding: '10px 20px', borderRadius: 10,
            backgroundColor: 'white', color: '#EF4444',
            border: '1px solid #FCA5A5', fontSize: 14,
            fontWeight: '600', cursor: 'pointer',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = '#FEF2F2'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'white'
          }}
        >
          탈퇴하기
        </button>
      </section>
    </main>
  )
}