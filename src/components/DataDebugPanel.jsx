import { useState, useEffect } from 'react'
import { persistenceManager } from '../lib/persistence'

export default function DataDebugPanel() {
  const [stats, setStats] = useState(null)
  const [isOpen, setIsOpen] = useState(false)

  const loadStats = async () => {
    try {
      const jobs = await persistenceManager.loadAll('jobs')
      const candidates = await persistenceManager.loadAll('candidates')
      const assessments = await persistenceManager.loadAll('assessments')
      const metadata = await persistenceManager.get('metadata', 'initialized')
      
      setStats({
        jobs: jobs.length,
        candidates: candidates.length,
        assessments: assessments.length,
        initialized: metadata,
        lastUpdate: new Date().toLocaleTimeString()
      })
    } catch (error) {
      console.error('Failed to load stats:', error)
      setStats({ error: error.message })
    }
  }

  const resetData = async () => {
    try {
      await persistenceManager.resetDatabase()
      await loadStats()
    } catch (error) {
      console.error('Failed to reset data:', error)
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadStats()
      const interval = setInterval(loadStats, 2000)
      return () => clearInterval(interval)
    }
  }, [isOpen])

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg"
      >
        📊 Data Debug
      </button>

      {isOpen && (
        <div className="mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 w-80 border">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900 dark:text-gray-100">Data Status</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          
          {stats ? (
            <div className="space-y-2">
              {stats.error ? (
                <div className="text-red-600 text-sm">Error: {stats.error}</div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Jobs:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{stats.jobs}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Candidates:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{stats.candidates}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Assessments:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{stats.assessments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Initialized:</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {stats.initialized ? '✅' : '❌'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Last update: {stats.lastUpdate}
                  </div>
                  
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-600">
                    <button
                      onClick={resetData}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm"
                    >
                      🔄 Reset & Reseed Data
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 text-sm">Loading...</div>
          )}
        </div>
      )}
    </div>
  )
}