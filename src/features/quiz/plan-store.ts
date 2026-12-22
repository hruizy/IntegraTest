import { defaultPlan } from '@/domain/quiz'
import type { Plan } from '@/domain/types'

// Selecció en curs del preparador. Es conserva mentre l’aplicació és oberta.
let plan: Plan = defaultPlan()
export const getPlan = () => plan
export const setPlan = (p: Plan) => { plan = p }
