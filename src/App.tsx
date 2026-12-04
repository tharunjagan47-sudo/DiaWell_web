import { DiaWellAmbientBackground } from '@/components/brand/DiaWellAmbientBackground'
import { ToastViewport } from '@/components/ui/ToastViewport'
import { AppRouter } from '@/routes/AppRouter'
import { AuthProvider } from '@/store/AuthContext'
import { ChatProvider } from '@/store/ChatContext'
import { ThemeProvider } from '@/store/ThemeContext'
import { ToastProvider } from '@/store/ToastContext'

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <ChatProvider>
            <DiaWellAmbientBackground />
            <AppRouter />
            <ToastViewport />
          </ChatProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
