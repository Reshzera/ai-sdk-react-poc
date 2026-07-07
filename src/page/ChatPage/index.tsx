import { useEffect, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { apiPath } from '../../config/api'
import './styles.css'

type PersistedChat = {
  id: string
  messages: UIMessage[]
  createdAt: string
  updatedAt: string
}

const examples = [
  'Show me every loan in the system.',
  'Create a loan for Ana Silva for 250000 at 6.4%.',
  'Find the details for a loan by id.',
]

const getChatMessageText = (message: UIMessage) =>
  message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('')

function ChatPage() {
  const navigate = useNavigate()
  const { chatId } = useParams()
  const [input, setInput] = useState('')
  const [initialMessages, setInitialMessages] = useState<UIMessage[]>([])
  const [isLoadingChat, setIsLoadingChat] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!chatId) {
      return
    }

    const abortController = new AbortController()

    const loadChat = async () => {
      try {
        setIsLoadingChat(true)
        setLoadError(null)
        const response = await fetch(apiPath(`/agent/chats/${chatId}`), {
          signal: abortController.signal,
        })

        if (response.status === 404) {
          setInitialMessages([])
          return
        }

        if (!response.ok) {
          throw new Error('Could not load this chat.')
        }

        const chat = (await response.json()) as PersistedChat
        setInitialMessages(chat.messages)
      } catch (chatError) {
        if (!abortController.signal.aborted) {
          setLoadError(
            chatError instanceof Error
              ? chatError.message
              : 'Could not load this chat.',
          )
          setInitialMessages([])
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoadingChat(false)
        }
      }
    }

    void loadChat()

    return () => abortController.abort()
  }, [chatId])

  if (!chatId) {
    return <Navigate replace to="/" />
  }

  if (isLoadingChat) {
    return (
      <main className="cp-shell">
        <section className="cp-intro" aria-label="Loading chat">
          <p className="cp-kicker">AI SDK Nest POC</p>
          <h1>Opening transcript</h1>
          <p className="cp-lede">Preparing the selected loan agent chat.</p>
        </section>
        <section className="cp-panel">
          <div className="cp-empty">
            <span className="cp-empty-icon">...</span>
            <p>Loading messages.</p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <LoanChat
      chatId={chatId}
      initialMessages={initialMessages}
      input={input}
      key={chatId}
      loadError={loadError}
      onBack={() => void navigate('/')}
      setInput={setInput}
    />
  )
}

function LoanChat({
  chatId,
  initialMessages,
  input,
  loadError,
  onBack,
  setInput,
}: {
  chatId: string
  initialMessages: UIMessage[]
  input: string
  loadError: string | null
  onBack: () => void
  setInput: (input: string) => void
}) {
  const navigate = useNavigate()
  const { messages, sendMessage, status, error, stop } = useChat({
    id: chatId,
    messages: initialMessages,
    transport: new DefaultChatTransport({ api: apiPath('/agent/chat') }),
  })

  const isBusy = status === 'submitted' || status === 'streaming'

  const submitMessage = async (text: string) => {
    const trimmed = text.trim()

    if (!trimmed || isBusy) {
      return
    }

    setInput('')
    await sendMessage({ text: trimmed })
  }

  const startNewChat = () => {
    setInput('')
    void navigate(`/chats/${crypto.randomUUID()}`)
  }

  return (
    <main className="cp-shell">
      <section className="cp-intro" aria-labelledby="page-title">
        <p className="cp-kicker">AI SDK Nest POC</p>
        <h1 id="page-title">Loan agent command desk</h1>
        <p className="cp-lede">
          Stream responses from the Nest loan agent with Vercel AI SDK UI
          messages. Ask for loan records, create a loan, or inspect a specific
          application.
        </p>
        <div className="cp-chat-id" aria-label="Current chat metadata">
          <span>Chat id</span>
          <code>{chatId}</code>
        </div>
        <div className="cp-prompts" aria-label="Example prompts">
          {examples.map((example) => (
            <button
              className="cp-prompt-button"
              disabled={isBusy}
              key={example}
              onClick={() => void submitMessage(example)}
              type="button"
            >
              {example}
            </button>
          ))}
        </div>
      </section>

      <section className="cp-panel" aria-label="Loan agent chat">
        <header className="cp-header">
          <div>
            <p className="cp-kicker">Live stream</p>
            <h2>Agent transcript</h2>
          </div>
          <div className="cp-header-actions">
            <button className="cp-ghost-button" onClick={onBack} type="button">
              All chats
            </button>
            <button className="cp-ghost-button" onClick={startNewChat} type="button">
              New chat
            </button>
          </div>
        </header>

        <div className="cp-messages" aria-live="polite">
          {messages.length === 0 ? (
            <div className="cp-empty">
              <span className="cp-empty-icon">$</span>
              <p>Start with a loan question. The response will stream here.</p>
            </div>
          ) : (
            messages.map((message) => {
              const text = getChatMessageText(message)

              return (
                <article className={`cp-message cp-message-${message.role}`} key={message.id}>
                  <div className="cp-message-role">
                    {message.role === 'user' ? 'You' : 'Loan agent'}
                  </div>
                  <div className="cp-message-body">
                    {text || <span className="cp-muted">Working...</span>}
                    {message.parts
                      .filter((part) => part.type.startsWith('tool-'))
                      .map((part, index) => (
                        <span className="cp-tool-pill" key={`${part.type}-${index}`}>
                          {part.type.replace('tool-', '')}
                        </span>
                      ))}
                  </div>
                </article>
              )
            })
          )}

          {status === 'submitted' && (
            <article className="cp-message cp-message-assistant cp-message-pending">
              <div className="cp-message-role">Loan agent</div>
              <div className="cp-message-body">Connecting to the stream...</div>
            </article>
          )}
        </div>

        {loadError && <p className="cp-error-banner">{loadError}</p>}
        {error && <p className="cp-error-banner">{error.message}</p>}

        <form
          className="cp-composer"
          onSubmit={(event) => {
            event.preventDefault()
            void submitMessage(input)
          }}
        >
          <textarea
            aria-label="Message"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                void submitMessage(input)
              }
            }}
            placeholder="Ask the loan agent..."
            rows={3}
            value={input}
          />
          <div className="cp-composer-actions">
            <span>{isBusy ? 'Streaming response' : 'Ready'}</span>
            {isBusy ? (
              <button className="cp-stop-button" onClick={stop} type="button">
                Stop
              </button>
            ) : (
              <button className="cp-send-button" disabled={!input.trim()} type="submit">
                Send
              </button>
            )}
          </div>
        </form>
      </section>
    </main>
  )
}

export default ChatPage
