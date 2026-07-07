import { useEffect, useState } from 'react'
import axios from 'axios'
import type { UIMessage } from 'ai'
import { apiPath } from '../config/api'

export type PersistedChat = {
  id: string
  messages: UIMessage[]
  createdAt: string
  updatedAt: string
}

export function useChatLists() {
  const [chats, setChats] = useState<PersistedChat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const abortController = new AbortController()

    const loadChats = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await axios.get<PersistedChat[]>(apiPath('/agent/chats'), {
          signal: abortController.signal,
        })

        setChats(response.data)
      } catch (loadError) {
        if (!axios.isCancel(loadError)) {
          setError(
            axios.isAxiosError(loadError) && loadError.response
              ? 'Could not load saved chats.'
              : loadError instanceof Error
                ? loadError.message
                : 'Could not load saved chats.',
          )
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadChats()

    return () => abortController.abort()
  }, [])

  return { chats, error, isLoading }
}
