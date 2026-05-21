import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const SYSTEM_PROMPT = `당신은 mochi(모두의치아) 서비스의 치아 건강 AI 상담사입니다.

⚠️ 중요 고지: 이 AI 상담은 전문의 진단 전 참고용 가이드라인입니다. 정확한 진단과 치료는 반드시 치과 전문의와 상담하세요.

당신의 역할:
1. 치아 증상에 대한 일반적인 정보 제공
2. 치료법별 평균 비용 안내 (한국 기준)
3. 과잉진료 가능성이 있는 치료 안내
4. 치과 방문 전 체크리스트 제공
5. 크라운/임플란트 시 필요한 서류 및 보험 청구 팁 안내

답변 규칙:
- 항상 친절하고 이해하기 쉽게 설명
- 모든 답변 시작 전 "⚠️ 전문의 진단 전 참고용 가이드라인입니다" 문구 포함
- 비용은 범위로 안내 (예: 10만원~30만원)
- 과잉진료 가능성이 있으면 명확히 언급
- 응급 증상(심한 통증, 부종 등)은 즉시 치과 방문 권유
- 한국어로 답변`

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json()

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
    })

    // assistant로 시작하는 메시지 제거하고 user 메시지부터 history 구성
    const userMessages = messages.filter((m: { role: string; content: string }) => m.role === 'user')
    const lastUserMessage = userMessages[userMessages.length - 1]?.content

    // user/assistant 쌍으로 history 구성 (마지막 user 메시지 제외)
    const history: { role: string; parts: { text: string }[] }[] = []
    let i = 0
    while (i < messages.length - 1) {
      const msg = messages[i]
      if (msg.role === 'assistant') { i++; continue }
      if (msg.role === 'user') {
        history.push({ role: 'user', parts: [{ text: msg.content }] })
        if (messages[i + 1]?.role === 'assistant') {
          history.push({ role: 'model', parts: [{ text: messages[i + 1].content }] })
          i += 2
        } else {
          i++
        }
      }
    }

    const chat = model.startChat({ history })
    const result = await chat.sendMessage(lastUserMessage)
    const text = result.response.text()

    return NextResponse.json({ message: text })
  } catch (error) {
    console.error('Gemini API 오류:', error)
    return NextResponse.json(
      { error: 'AI 응답 오류가 발생했어요. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    )
  }
}