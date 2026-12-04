import { useContext } from 'react'
import { ChatContext, type ChatContextValue } from '@/store/chatContextObject'

export function useChatViewModel(): ChatContextValue {
  const ctx = useContext(ChatContext)
  if (!ctx) {
    throw new Error('useChatViewModel must be used within a ChatProvider')
  }
  return ctx
}
