import type { AgendaItem } from '@/data/db'
import type { ServiceContent } from '@/domain/resources'
import type { Question } from '@/domain/types'

export type QuestionProposal = Pick<Question, 'ask' | 'topic' | 'quote' | 'goal' | 'code' | 'version' | 'level' | 'opts' | 'key'> & { source: string; section: string }
/** Contingut que es pot proposar al grup. S’aprova abans de publicar-se. */
export type Proposal =
  | { kind: 'question'; content: QuestionProposal }
  | { kind: 'date'; content: Pick<AgendaItem, 'title' | 'date' | 'code'> }
  | { kind: 'issue'; content: { title: string; description: string; url: string } }
  | { kind: 'service'; content: ServiceContent }

let proposal: Proposal | null = null
export const setProposal = (p: Proposal | null) => { proposal = p }
export const getProposal = () => proposal
