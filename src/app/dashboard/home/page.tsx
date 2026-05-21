'use client'

import { useState, useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'

export default function HomeTestPage() {
  // 애니메이션 단계를 관리하는 상태 (intro: 인트로 뛰어놀기 ➡️ main: 우측 안착 및 설명 등장)
  const [stage, setStage] = useState<'intro' | 'main'>('intro')
  
  // 꿈틀거리는 애니메이션을 제어하기 위한 Framer Motion AnimationControls
  const wigglingControls = useAnimation()

  useEffect(() => {
    // 3초 동안 크게 중앙에서 움직이다가 메인 화면으로 부드럽게 전환
    const timer = setTimeout(() => {
      setStage('main')
    }, 3000)
    
    // stage가 'main'으로 바뀌면 꿈틀거리기 시작 (5초 간격)
    if (stage === 'main') {
      wigglingControls.start({
        y: [0, -20, 0, -10, 0],
        rotate: [0, 5, -5, 3, 0],
        transition: {
          duration: 1.5,
          repeat: Infinity,
          repeatType: "loop",
          repeatDelay: 3.5, // 5초 주기 (duration 1.5s + delay 3.5s)
          ease: "easeInOut"
        }
      })
    }

    return () => clearTimeout(timer)
  }, [stage, wigglingControls])

  return (
    <main style={{
      position: 'relative',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: '#f7fbf9', // Mochi의 시그니처인 청결하고 부드러운 민트빛 화이트 배경
      display: 'flex',
      alignItems: 'center',
    }}>

      {/* ─── 왼쪽 영역: 서비스 소개 및 가이드 문서 섹션 (안착 후 등장) ─── */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={stage === 'main' ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{
          width: '45%',
          padding: '0 80px',
          zIndex: 2,
          display: stage === 'main' ? 'block' : 'none',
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
            🦷 내 손안의 똑똑한 치과 메이트
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: '#111', margin: '16px 0 8px 0', letterSpacing: '-1px' }}>
            MOCHI
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#444', fontWeight: '500', lineHeight: '1.4' }}>
            모두의 치아를 위한 가장 쉽고 친근한 케어
          </p>
        </div>

        {/* 서비스 핵심 가치 설명 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', color: '#555' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>🗺️</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>직관적인 FDI 치아 맵</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                치과 전용 11번~48번 번호 체계를 한눈에! 내 치아 상태와 치료가 필요한 부위를 정밀한 디지털 맵으로 투명하게 확인하세요.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>🤖</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>실시간 AI 증상 상담 가이드</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                치과 방문 전 두려움을 덜어드립니다. 욱신거리는 통증이나 예후를 무서운 인터넷 검색 대신 친절한 AI 모찌에게 먼저 물어보세요.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '1.5rem', background: '#fff', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>📋</div>
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#111', fontSize: '1.1rem', fontWeight: 'bold' }}>체계적인 치료 이력 & 일정 관리</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5', color: '#666' }}>
                언제 어떤 치료를 받았는지, 다음 스케일링 예약은 언제인지 잊지 않도록 모찌가 꼼꼼하게 기록하고 캘린더로 챙겨드려요.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ─── 오른쪽 영역: 더 커진 거대 로고 캐릭터 애니메이션 ─── */}
      <motion.div 
        style={{
          position: 'absolute',
          width: '800px', // 초기 크기를 더 크게 설정
          height: '800px',
          zIndex: 1,
          transformOrigin: 'center center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        // 스테이지에 따른 캐릭터 위치 및 크기 조절
        animate={stage === 'intro' ? {
          // [인트로] 중앙에서 움직이며 크기 변화
          x: [300, 150, 0, -80, 0], // 중앙에서 좌우로 움직이는 폭을 줄임
          y: [0, -30, -60, -30, 0], // 중앙에서 위아래로 움직이는 폭을 줄임
          scale: [1, 1.1, 1, 0.9, 1], // 초기 크기에서 크게 변화를 줌
        } : {
          // [메인] 화면 오른쪽 지정 지점으로 스르륵 안착하며 크기 축소
          x: '40vw',
          y: 0,
          scale: 0.8, // 묵직하고 거대한 모찌가 부드럽고 고급스럽게 안착하며 크기를 줄임
        }}
        transition={stage === 'intro' ? {
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        } : {
          duration: 1.8, // 묵직하게 움직이는 느낌을 위해 시간을 길게 설정
          ease: [0.22, 1, 0.36, 1] // 고급스럽게 안착하도록 감속 조절
        }}
      >
        {/* 캐릭터 이미지 자체에 무한 '숨쉬기/꿈틀꿈틀' 모션 부여 */}
        <motion.img
          src="/images/O_logo.png"
          alt="Mochi 대형 캐릭터 로고"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          animate={wigglingControls} // 애니메이션 컨트롤을 통해 제어
        />
      </motion.div>

      {/* 우측 화면 레이아웃 균형용 가상 공간 */}
      <div style={{ width: '55%', height: '100%' }} />

    </main>
  )
}