import { useState, useEffect } from 'react'
import { persistenceManager } from '../lib/persistence'

export default function DataVerification() {
  const [dataStatus, setDataStatus] = useState('checking')
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const checkData = async () => {
      try {
        const jobs = await persistenceManager.loadAll('jobs')
        const candidates = await persistenceManager.loadAll('candidates')
        const assessments = await persistenceManager.loadAll('assessments')
        
        const newStats = {
          jobs: jobs.length,
          candidates: candidates.length,
          assessments: assessments.length
        }
        
        setStats(newStats)
        
        if (jobs.length > 0 && candidates.length > 0) {
          setDataStatus('success')
          console.log('✅ Data verification passed:', newStats)
        } else {
          setDataStatus('empty')
          console.warn('⚠️ Data verification failed - no data found')
          
          // Try to reseed
          console.log('🔄 Attempting to reseed database...')
          await persistenceManager.resetDatabase()
          
          // Recheck after reseeding
          const newJobs = await persistenceManager.loadAll('jobs')
          const newCandidates = await persistenceManager.loadAll('candidates')
          const newAssessments = await persistenceManager.loadAll('assessments')
          
          setStats({
            jobs: newJobs.length,
            candidates: newCandidates.length,
            assessments: newAssessments.length
          })
          
          if (newJobs.length > 0) {
            setDataStatus('reseeded')
            console.log('✅ Data reseeded successfully')
          } else {
            setDataStatus('failed')
            console.error('❌ Failed to seed data')
          }
        }
      } catch (error) {
        console.error('❌ Data verification error:', error)
        setDataStatus('error')
      }
    }

    // Check data after a short delay to ensure persistence is initialized
    const timer = setTimeout(checkData, 1000)
    return () => clearTimeout(timer)
  }, [])

  if (dataStatus === 'checking') {
    return (
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 z-50">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
          <span className="text-gray-700 dark:text-gray-300">Verifying data integrity...</span>
        </div>
      </div>
    )
  }

  if (dataStatus === 'error' || dataStatus === 'failed') {
    return (
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow-xl p-6 z-50 max-w-md">
        <div className="text-center">
          <div className="text-red-600 dark:text-red-400 text-4xl mb-3">⚠️</div>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
            Data Loading Issue
          </h3>
          <p className="text-red-700 dark:text-red-300 text-sm mb-4">
            Unable to load or generate seed data. This might be a browser compatibility issue.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Reload Application
          </button>
        </div>
      </div>
    )
  }

  if (dataStatus === 'empty') {
    return (
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg shadow-xl p-6 z-50">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-yellow-600 border-t-transparent"></div>
          <span className="text-yellow-700 dark:text-yellow-300">Generating seed data...</span>
        </div>
      </div>
    )
  }

  if (dataStatus === 'reseeded') {
    return (
      <div className="fixed top-4 right-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg shadow-xl p-4 z-50">
        <div className="flex items-center space-x-2">
          <div className="text-green-600 dark:text-green-400">✅</div>
          <span className="text-green-700 dark:text-green-300 text-sm">
            Data loaded: {stats?.jobs} jobs, {stats?.candidates} candidates
          </span>
        </div>
      </div>
    )
  }

  // Success - don't show anything, let the app run normally
  return null
}