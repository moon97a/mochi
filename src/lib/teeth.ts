import { createClient } from '@/lib/supabase'
import { ToothData } from '@/components/ToothMap'

// 치아 데이터 불러오기
export async function fetchTeeth(profileId: string): Promise<ToothData[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('teeth')
    .select('*')
    .eq('profile_id', profileId)

  if (error) {
    console.error('치아 데이터 불러오기 실패:', error)
    return []
  }

  return data.map(row => ({
    number: row.tooth_number,
    conditions: row.conditions ?? [],
    memo: row.memo ?? '',
  }))
}

// 치아 데이터 저장 (upsert)
export async function saveTooth(
  profileId: string,
  tooth: ToothData
): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('teeth')
    .upsert({
      profile_id: profileId,
      tooth_number: tooth.number,
      conditions: tooth.conditions,
      memo: tooth.memo ?? '',
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'profile_id,tooth_number'
    })

  if (error) {
    console.error('치아 저장 실패:', error)
  }
}