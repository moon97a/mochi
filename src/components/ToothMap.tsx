'use client'

import { useState } from 'react'

// 치아 상태 타입
export type ToothCondition =
  | 'healthy'      // 정상
  | 'cavity'       // 충치
  | 'crown'        // 크라운
  | 'implant'      // 임플란트
  | 'wisdom'       // 사랑니
  | 'resin'        // 레진
  | 'amalgam'      // 아말감
  | 'gi'           // GI
  | 'crack'        // 균열
  | 'fracture'     // 파절
  | 'inlay'        // 인레이/온레이
  | 'denture'      // 틀니
  | 'missing'      // 발치/없음

export type ToothData = {
  number: number
  conditions: ToothCondition[]
  memo?: string
}

// 상태별 색상
const CONDITION_COLORS: Record<ToothCondition, string> = {
  healthy:  '#4ADE80',
  cavity:   '#EF4444',
  crown:    '#A78BFA',
  implant:  '#60A5FA',
  wisdom:   '#94A3B8',
  resin:    '#FCD34D',
  amalgam:  '#9CA3AF',
  gi:       '#86EFAC',
  crack:    '#FB923C',
  fracture: '#DC2626',
  inlay:    '#C084FC',
  denture:  '#67E8F9',
  missing:  '#374151',
}

const CONDITION_LABELS: Record<ToothCondition, string> = {
  healthy:  '정상',
  cavity:   '충치',
  crown:    '크라운',
  implant:  '임플란트',
  wisdom:   '사랑니',
  resin:    '레진',
  amalgam:  '아말감',
  gi:       'GI',
  crack:    '균열',
  fracture: '파절',
  inlay:    '인레이/온레이',
  denture:  '틀니',
  missing:  '발치',
}

// 치아 번호 배열 (위 왼쪽→오른쪽, 아래 왼쪽→오른쪽)
const UPPER_TEETH = [18,17,16,15,14,13,12,11, 21,22,23,24,25,26,27,28]
const LOWER_TEETH = [48,47,46,45,44,43,42,41, 31,32,33,34,35,36,37,38]
const WISDOM_TEETH = [18,28,38,48]

type Props = {
  teeth: ToothData[]
  onToothClick: (toothNumber: number) => void
  selectedTooth: number | null
  showWisdom: boolean
}

function getToothColor(tooth: ToothData | undefined): string {
  if (!tooth || tooth.conditions.length === 0) return '#E5E7EB'
  if (tooth.conditions.includes('missing')) return CONDITION_COLORS.missing
  // 첫 번째 상태 색상 기준 (복합 상태는 테두리로 표현)
  return CONDITION_COLORS[tooth.conditions[0]]
}

function ToothSVG({
  number,
  toothData,
  isSelected,
  isWisdom,
  showWisdom,
  onClick,
}: {
  number: number
  toothData?: ToothData
  isSelected: boolean
  isWisdom: boolean
  showWisdom: boolean
  onClick: () => void
}) {
  if (isWisdom && !showWisdom) {
    return (
      <div
        onClick={onClick}
        style={{
          width: 36, height: 36,
          borderRadius: '50%',
          border: '2px dashed #94A3B8',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          fontSize: 10, color: '#94A3B8',
          flexShrink: 0,
        }}
        title={`${number}번 사랑니`}
      >
        +
      </div>
    )
  }

  const fill = getToothColor(toothData)
  const hasMultiple = toothData && toothData.conditions.length > 1

  return (
    <div
      onClick={onClick}
      title={`${number}번 치아`}
      style={{
        width: 36, height: 36,
        borderRadius: '6px',
        backgroundColor: fill,
        border: isSelected
          ? '3px solid #1D4ED8'
          : hasMultiple
          ? '2px solid #F59E0B'
          : '2px solid transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        fontSize: 9,
        color: fill === '#374151' ? '#9CA3AF' : '#374151',
        fontWeight: 'bold',
        flexShrink: 0,
        transition: 'transform 0.1s',
        boxShadow: isSelected ? '0 0 0 2px #93C5FD' : undefined,
      }}
      onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.15)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
    >
      {number}
    </div>
  )
}

export default function ToothMap({ teeth, onToothClick, selectedTooth, showWisdom }: Props) {
  const getToothData = (n: number) => teeth.find(t => t.number === n)

  return (
    <div style={{ userSelect: 'none' }}>
      {/* 범례 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {Object.entries(CONDITION_LABELS).map(([key, label]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
            <div style={{
              width: 12, height: 12, borderRadius: 3,
              backgroundColor: CONDITION_COLORS[key as ToothCondition]
            }}/>
            {label}
          </div>
        ))}
      </div>

      {/* 위턱 */}
      <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>위턱 (상악)</p>
      <div style={{ display: 'flex', gap: 4, marginBottom: 8, alignItems: 'center' }}>
        {UPPER_TEETH.map(n => (
          <ToothSVG
            key={n}
            number={n}
            toothData={getToothData(n)}
            isSelected={selectedTooth === n}
            isWisdom={WISDOM_TEETH.includes(n)}
            showWisdom={showWisdom}
            onClick={() => onToothClick(n)}
          />
        ))}
      </div>

      {/* 구분선 */}
      <div style={{ borderTop: '2px dashed #E5E7EB', margin: '8px 0' }}/>

      {/* 아래턱 */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 6, alignItems: 'center' }}>
        {LOWER_TEETH.map(n => (
          <ToothSVG
            key={n}
            number={n}
            toothData={getToothData(n)}
            isSelected={selectedTooth === n}
            isWisdom={WISDOM_TEETH.includes(n)}
            showWisdom={showWisdom}
            onClick={() => onToothClick(n)}
          />
        ))}
      </div>
      <p style={{ fontSize: 12, color: '#6B7280' }}>아래턱 (하악)</p>
    </div>
  )
}