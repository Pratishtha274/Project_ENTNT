import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import App from './App.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import { persistenceManager } from './lib/persistence.js'
import './index.css'

async function enableMSW() {
  // Enable MSW in both development and production since this is a frontend-only app
  try {
    const { worker } = await import('./mocks/browser')
    await worker.start({ 
      serviceWorker: { url: '/mockServiceWorker.js' },
      onUnhandledRequest: 'bypass'
    })
    console.log('🔧 MSW enabled in', import.meta.env.MODE, 'mode')
  } catch (error) {
    console.error('Failed to start MSW:', error)
  }
}

async function initializeApp() {
  // Initialize MSW first
  await enableMSW()
  
  // Initialize persistence manager and seed data
  console.log('🗄️ Initializing persistence...')
  await persistenceManager.initialize()
  
  // Log data status for debugging
  const jobs = await persistenceManager.loadAll('jobs')
  const candidates = await persistenceManager.loadAll('candidates')
  console.log(`🎯 Data loaded: ${jobs.length} jobs, ${candidates.length} candidates`)
  
  if (jobs.length === 0) {
    console.warn('⚠️ No jobs found! This might indicate a persistence issue.')
  }
  
  // Create React Query client with better defaults
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        cacheTime: 10 * 60 * 1000, // 10 minutes
        retry: (failureCount, error) => {
          // Don't retry on 4xx errors
          if (error?.status >= 400 && error?.status < 500) {
            return false
          }
          return failureCount < 3
        },
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 1,
      },
    },
  })

  const router = createBrowserRouter([{ path: '/*', element: <App/> }])

  // Render the app
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </React.StrictMode>
  )
  
  console.log('🚀 TalentFlow initialized')
}

// Show loading screen immediately
const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <LoadingScreen />
  </React.StrictMode>
)

// Initialize the app
initializeApp().catch(error => {
  console.error('Failed to initialize app:', error)
  
  // Fallback render without MSW
  const queryClient = new QueryClient()
  const router = createBrowserRouter([{ path: '/*', element: <App/> }])
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </React.StrictMode>
  )
})