import { chatApi } from '@/data/api/chatApi'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ChatHistoryMessage,
  ChatPatientContext,
  ChatResponse,
} from '@/data/models/chat'
import { runRepoTask, type RepoResult } from '@/data/repository/repoUtils'

export function extractChatReply(payload: ChatResponse): string {
  const candidates = [
    payload.response,
    payload.reply,
    payload.answer,
    payload.data?.response,
    payload.data?.reply,
    payload.data?.message,
    payload.message,
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      const cleaned = candidate.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
      if (cleaned) {
        return cleaned
      }
    }
  }

  return ''
}

export interface ChatSendResult {
  reply: string
  raw: ChatResponse
}

export const chatRepository = {
  async sendMessage(
    params: {
      message: string
      patientContext?: ChatPatientContext | null
      history?: ChatHistoryMessage[] | null
      model?: string
      temperature?: number
    },
    signal?: AbortSignal,
  ): Promise<RepoResult<ChatSendResult>> {
    return runRepoTask(async () => {
      const trimmed = params.message.trim()
      if (!trimmed) {
        throw new Error('Please enter a message for DIVA.')
      }

      const userId = sessionManager.getUserId()
      const res = await chatApi.sendMessage(
        {
          prompt: trimmed,
          message: trimmed,
          model: params.model ?? 'qwen2.5:0.5b',
          temperature: params.temperature ?? 0.3,
          user_id: userId,
          patient_context: params.patientContext ?? null,
          history: params.history ?? null,
        },
        signal,
      )

      const reply = extractChatReply(res)
      if (!reply) {
        throw new Error(res.message || 'Received an empty response from DIVA.')
      }

      return { reply, raw: res }
    }, 'Unable to reach DIVA right now. Please try again.')
  },
}
