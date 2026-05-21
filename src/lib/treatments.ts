import { createClient } from '@/lib/supabase'

export type Treatment = {
  id?: string
  profile_id: string
  tooth_number?: number | null
  treatment_type: string
  treatment_date: string
  cost?: number | null
  clinic_name?: string
  memo?: string
}

// 치료 이력 불러오기
export async function fetchTreatments(profileId: string): Promise<Treatment[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('treatments')
    .select('*')
    .eq('profile_id', profileId)
    .order('treatment_date', { ascending: false })

  if (error) {
    console.error('치료 이력 불러오기 실패:', error)
    return []
  }

  return data
}

// 치료 이력 추가
export async function addTreatment(treatment: Treatment): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('treatments')
    .insert(treatment)

  if (error) {
    console.error('치료 이력 추가 실패:', error)
    return false
  }

  return true
}

// 치료 이력 삭제
export async function deleteTreatment(id: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase
    .from('treatments')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('치료 이력 삭제 실패:', error)
    return false
  }

  return true
}