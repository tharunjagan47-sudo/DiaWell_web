import { createContext } from 'react'
import type { ChatMessage, ChatPatientContext } from '@/data/models/chat'
import type { DivaVoiceState } from '@/utilities/divaVoice'

export interface ChatContextValue {
  messages: ChatMessage[]
  isLoading: boolean
  errorMessage: string | null
  sendMessage: (rawText: string, patientContext?: ChatPatientContext | null) => Promise<boolean>
  retryLastMessage: (patientContext?: ChatPatientContext | null) => Promise<boolean>
  clearConversation: () => void

  isVoiceOverlayOpen: boolean
  openVoiceOverlay: (options?: {
    autoListen?: boolean
    patientContext?: ChatPatientContext | null
  }) => void
  closeVoiceOverlay: () => void
  voiceState: DivaVoiceState
  rmsLevel: number
  mouthOpenness: number
  partialTranscript: string
  latestAiResponse: string
  voiceError: string | null
  locale: string
  cycleLocale: () => void
  isAutoSpeakEnabled: boolean
  toggleAutoSpeak: () => void
  handleOrbTap: () => void
  runQuickVoiceCommand: (cmd: string) => Promise<void>
  replayLastResponse: () => void
  stopSpeaking: () => void
}

export const ChatContext = createContext<ChatContextValue | null>(null)
