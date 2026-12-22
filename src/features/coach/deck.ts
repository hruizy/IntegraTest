import type { Question } from '@/domain/types'

export interface Deck { cards: Question[]; mode: 'flash' | 'essay' }
let deck: Deck | null = null
export const setDeck = (d: Deck | null) => { deck = d }
export const getDeck = () => deck
