import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/api'

export default function DevPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: stats, refetch } = useQuery({
    queryKey: ['dev-stats'],
    queryFn: async () => {
      const response = await api.get('/dev/database-stats')
      return response.data
    },
    enabled: isOpen,
    refetchInterval: isOpen ? 5000 : false, // Refresh every 5 seconds when open
  })

  const resetMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/dev/reset-database')
      return response.data
    },
    onSuccess: () => {
      // Invalidate all queries to refresh the UI
      queryClient.invalidateQueries()
      refetch()
    },
  })

  if (import.meta.env.MODE !== 'development') {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <div className="mb-4 bg-gray-900 dark:bg-dark-800 text-white rounded-xl shadow-2xl p-4 w-80 border border-gray-700 dark:border-dark-600 transition-colors duration-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">🛠️ Dev Panel</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          
          {stats && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-blue-800 rounded-lg p-2">
                  <div className="text-2xl font-bold">{stats.jobs}</div>
                  <div className="text-xs text-blue-200">Jobs</div>
                </div>
                <div className="bg-green-800 rounded-lg p-2">
                  <div className="text-2xl font-bold">{stats.candidates}</div>
                  <div className="text-xs text-green-200">Candidates</div>
                </div>
                <div className="bg-purple-800 rounded-lg p-2">
                  <div className="text-2xl font-bold">{stats.assessments}</div>
                  <div className="text-xs text-purple-200">Assessments</div>
                </div>
              </div>
              
              <div className="text-xs text-gray-400">
                Last updated: {new Date(stats.lastUpdate).toLocaleTimeString()}
              </div>
              
              <button
                onClick={() => resetMutation.mutate()}
                disabled={resetMutation.isPending}
                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                {resetMutation.isPending ? '🔄 Resetting...' : '🗑️ Reset Database'}
              </button>
              
              {resetMutation.isSuccess && (
                <div className="text-green-400 text-sm text-center">
                  ✅ Database reset successfully!
                </div>
              )}
              
              {resetMutation.error && (
                <div className="text-red-400 text-sm text-center">
                  ❌ Reset failed: {resetMutation.error.message}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gray-900 dark:bg-dark-700 hover:bg-gray-800 dark:hover:bg-dark-600 text-white p-3 rounded-full shadow-lg transition-all duration-200 transform hover:scale-110"
        title="Developer Panel"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </div>
  )
}