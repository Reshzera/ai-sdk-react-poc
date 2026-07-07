import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ChatPage from './page/ChatPage'
import ChatSelectionPage from './page/ChatSelectionPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ChatSelectionPage />} path="/" />
        <Route element={<ChatPage />} path="/chats/:chatId" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default App
