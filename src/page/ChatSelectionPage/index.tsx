import { Link, useNavigate } from 'react-router-dom'
import type { UIMessage } from 'ai'
import { type PersistedChat, useChatLists } from '../../hooks/useChatLists'
import './styles.css'

const getSelectionText = (message: UIMessage) =>
  message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('')

const getSelectionChatTitle = (chat: PersistedChat) => {
  const firstUserMessage = chat.messages.find((message) => message.role === 'user')
  const text = firstUserMessage ? getSelectionText(firstUserMessage) : ''

  return text || 'Untitled chat'
}

const getSelectionChatPreview = (chat: PersistedChat) => {
  const lastMessage = chat.messages.at(-1)

  if (!lastMessage) {
    return 'No messages yet.'
  }

  return getSelectionText(lastMessage) || `${lastMessage.role} message`
}

function ChatSelectionPage() {
  const navigate = useNavigate()
  const { chats, error, isLoading } = useChatLists()

  const startNewChat = () => {
    void navigate(`/chats/${crypto.randomUUID()}`)
  }

  return (
    <main className="csp-shell">
      <section className="csp-hero" aria-labelledby="selection-title">
        <p className="csp-eyebrow">AI SDK Nest POC</p>
        <h1 id="selection-title">Choose a loan desk thread</h1>
        <p className="csp-lede">
          Resume a persisted conversation or open a fresh command desk before
          entering the live streaming chat.
        </p>
        <button className="csp-primary-button" onClick={startNewChat} type="button">
          Start new chat
        </button>
      </section>

      <section className="csp-picker" aria-label="Saved chats">
        <div className="csp-picker-header">
          <div>
            <p className="csp-eyebrow">Saved transcripts</p>
            <h2>Select chat</h2>
          </div>
          <span>{isLoading ? 'Loading' : `${chats.length} saved`}</span>
        </div>

        {error && <p className="csp-error-banner">{error}</p>}

        <div className="csp-chat-list">
          {isLoading ? (
            <div className="csp-empty-state">
              <span className="csp-empty-mark">...</span>
              <p>Loading saved chats from Nest.</p>
            </div>
          ) : chats.length === 0 ? (
            <div className="csp-empty-state">
              <span className="csp-empty-mark">0</span>
              <p>No persisted chats yet. Start a new one to create history.</p>
            </div>
          ) : (
            chats.map((chat) => (
              <Link className="csp-chat-card" key={chat.id} to={`/chats/${chat.id}`}>
                <div>
                  <h3>{getSelectionChatTitle(chat)}</h3>
                  <p>{getSelectionChatPreview(chat)}</p>
                </div>
                <time dateTime={chat.updatedAt}>
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(chat.updatedAt))}
                </time>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  )
}

export default ChatSelectionPage
