'use client' // 애니메이션 구동을 위해 클라이언트 컴포넌트로 선언

import { useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'

interface DashboardHomeClientProps {
  userEmail?: string
}

export default function DashboardHomeClient({ userEmail }: DashboardHomeClientProps) {
  // 꿈틀거리는 모션을 제어하기 위한 제어권
  const wigglingControls = useAnimation()

  useEffect(() => {
    // 페이지가 로드되자마자 5초 주기로 무한 꿈틀거리는 애니메이션 시작
    wigglingControls.start({
      y: [0, -15, 0, -8, 0],
      rotate: [0, 4, -4, 2, 0],
      transition: {
        duration: 1.4,       // 꿈틀거리는 시간 (1.4초 동안 슘파슘파 움직임)
        repeat: Infinity,
        repeatType: "loop",
        repeatDelay: 3.6,    // 대기 시간 3.6초 + 작동 시간 1.4초 = 정확히 '5초에 한 번씩' 실행
        ease: "easeInOut"
      }
    })
  }, [wigglingControls])

  return (
    <main style={{
      position: 'relative',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: '#f7fbf9', // Mochi 고유의 부드럽고 깨끗한 민트빛 화이트
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end', // 캐릭터가 위치할 우측 정렬 기준선
    }}>

      {/* ─── 왼쪽 영역: 서비스 소개 섹션 (왼쪽에서 오른쪽으로 부드럽게 스르륵 등장) ─── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }} // 처음에 투명하고 살짝 왼쪽(-40px)에 위치
        animate={{ opacity: 1, x: 0 }}    // 부드럽게 원래 자리로 등장
        transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }} // 세련된 감속 효과
        style={{
          width: '45%',
          padding: '0 80px',
          zIndex: 2,
        }}
      >
        {/* 브랜드 타이틀 */}
        <div style={{ marginBottom: '32px' }}>
          <span style={{ 
            background: '#e8f5e9', 
            color: '#2e7d32', 
            padding: '6px 12px', 
            borderRadius: '20px', 
            fontSize: '13px', 
            fontWeight: 'bold',
            letterSpacing: '0.5px'
          }}>
             {userEmail ? `${userEmail.split('@')[0]}님 반가워요! ` : ''}내 손안의 똑똑한 치과 메이트
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: '#111', margin: '16px 0 8px 0', letterSpacing: '-1px' }}>
            MOCHI
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#444', fontWeight: '500', lineHeight: '1.4' }}>
            모두의 치아를 위한 가장 쉽고 친근한 케어
          </p>
        </div>

        {/* 서비스 가치 설명 리스트 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', color: '#555' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>🗺️</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>직관적인 치아 관리</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                치과 전용 11번~48번 번호 체계를 한눈에! 내 치아 상태와 치료가 필요한 부위를 정밀한 디지털 맵으로 투명하게 확인하세요.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>🤖</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>실시간 AI 상담 가이드</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                치과 방문 전 두려움을 덜어드립니다. 욱신거리는 통증이나 예후를 무서운 인터넷 검색 대신 친절한 AI 모찌에게 먼저 물어보세요.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>📋</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>치료 이력 & 일정 관리를 한눈에</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                언제 어떤 치료를 받았는지, 다음 스케일링 예약은 언제인지 잊지 않도록 모찌가 꼼꼼하게 기록하고 캘린더로 챙겨드려요.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ─── 오른쪽 영역: 처음부터 우측 안착 상태로 부드럽게 등장하는 캐릭터 ─── */}
      <motion.div 
        // 처음에 아래에서 위로 투명하게 스르륵 올라오며 등장
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute',
          width: '750px',
          height: '750px',
          zIndex: 1,
          transformOrigin: 'center center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          // 원하시던 우측 배치 40vw 라인 고정 (flex-end 기준 좌측으로 5vw 밀어둔 자리가 대략 40vw의 황금 비율 선입니다)
          x: '-20vw', 
        }}
      >
        {/* 캐릭터 이미지 자체에 5초 간격 무한 꿈틀 모션 부여 */}
        <motion.img
          src="/images/O_logo.png"
          alt="Mochi 캐릭터 로고"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          animate={wigglingControls}
        />
      </motion.div>

      {/* 우측 화면 레이아웃 균형용 가상 공간 */}
      <div style={{ width: '55%', height: '100%' }} />

    </main>
  )
}