import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  ChatHistoryMessage,
  ChatMessage,
  ChatPatientContext,
  ClinicalAlertType,
  NutritionMetricBadge,
} from '@/data/models/chat'
import { chatRepository } from '@/data/repository/chatRepository'

function buildWelcomeMessage(): ChatMessage {
  const sessionName = sessionManager.getUserSession()?.fullName?.trim()
  const greetingName = sessionName || 'there'
  return {
    id: `welcome-${Date.now()}`,
    sender: 'ai',
    text: `Hello ${greetingName}! I am **DIVA** (DiaWell Intelligent Virtual Assistant), your personal diabetes & nutrition companion.\n\nAsk about your glucose patterns, diabetes-safe meals, medications, or daily activity targets.`,
    timestamp: Date.now(),
    alertType: 'none',
    metrics: [],
  }
}

function detectClinicalAlert(replyText: string): ClinicalAlertType {
  const lower = replyText.toLowerCase()
  if (lower.includes('hypoglycemia') || lower.includes('below 70')) {
    return 'hypoglycemia_warning'
  }
  if (lower.includes('hyperglycemia') || lower.includes('above 250')) {
    return 'hyperglycemia_warning'
  }
  if (lower.includes('ketone')) {
    return 'ketone_warning'
  }
  return 'none'
}

function extractNutritionBadges(replyText: string): NutritionMetricBadge[] {
  const badges: NutritionMetricBadge[] = []
  const kcalMatch = replyText.match(/(\d+(?:\.\d+)?)\s*(?:kcal|calories)/i)
  if (kcalMatch?.[1]) {
    badges.push({
      label: 'Calories',
      value: `${kcalMatch[1]} kcal`,
      isHighlight: false,
      badgeType: 'calories',
    })
  }
  const carbsMatch = replyText.match(/(\d+(?:\.\d+)?)\s*g\s*(?:net\s*)?carbs?/i)
  if (carbsMatch?.[1]) {
    badges.push({
      label: 'Carbs',
      value: `${carbsMatch[1]}g`,
      isHighlight: true,
      badgeType: 'carbohydrates',
    })
  }
  const proteinMatch = replyText.match(/(\d+(?:\.\d+)?)\s*g\s*protein/i)
  if (proteinMatch?.[1]) {
    badges.push({
      label: 'Protein',
      value: `${proteinMatch[1]}g`,
      isHighlight: false,
      badgeType: 'protein',
    })
  }
  return badges
}

export function useChatViewModel() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [buildWelcomeMessage()])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const lastUserPromptRef = useRef<string | null>(null)
  const messagesRef = useRef(messages)

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const sendMessage = useCallback(
    async (
      rawText: string,
      patientContext?: ChatPatientContext | null,
    ): Promise<boolean> => {
      const text = rawText.trim()
      if (!text) return false

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      lastUserPromptRef.current = text

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text,
        timestamp: Date.now(),
        alertType: 'none',
        metrics: [],
      }

      const history: ChatHistoryMessage[] = messagesRef.current
        .filter((msg) => !msg.isError && msg.text.trim())
        .slice(-6)
        .map((msg) => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text,
        }))

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)
      setErrorMessage(null)

      const result = await chatRepository.sendMessage(
        {
          message: text,
          patientContext: patientContext ?? null,
          history,
        },
        controller.signal,
      )

      if (controller.signal.aborted) return false

      if (!result.ok) {
        setIsLoading(false)
        setErrorMessage(result.error)
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'ai',
            text: result.error,
            timestamp: Date.now(),
            alertType: 'none',
            metrics: [],
            isError: true,
          },
        ])
        return false
      }

      const replyText = result.data.reply
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: replyText,
        timestamp: Date.now(),
        alertType: detectClinicalAlert(replyText),
        metrics: extractNutritionBadges(replyText),
      }

      setIsLoading(false)
      setMessages((prev) => [...prev, aiMessage])
      return true
    },
    [],
  )

  const retryLastMessage = useCallback(
    async (patientContext?: ChatPatientContext | null): Promise<boolean> => {
      const prompt = lastUserPromptRef.current
      if (!prompt) return false
      return sendMessage(prompt, patientContext)
    },
    [sendMessage],
  )

  const clearConversation = useCallback(() => {
    abortRef.current?.abort()
    lastUserPromptRef.current = null
    setIsLoading(false)
    setErrorMessage(null)
    setMessages([buildWelcomeMessage()])
  }, [])

  return {
    messages,
    isLoading,
    errorMessage,
    sendMessage,
    retryLastMessage,
    clearConversation,
  }
}
