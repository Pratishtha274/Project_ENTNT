import { useState, useEffect } from 'react'
import { assessmentPersistence } from '../lib/assessmentPersistence'
import { notificationSystem } from '../lib/notificationSystem'

export default function DraftManager() {
  const [drafts, setDrafts] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const loadDrafts = async () => {
    setIsLoading(true)
    try {
      const allDrafts = await assessmentPersistence.getAllDrafts()
      setDrafts(allDrafts)
    } catch (error) {
      console.error('Failed to load drafts:', error)
      notificationSystem.error('Failed to load drafts')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadDrafts()
    }
  }, [isOpen])

  const handleClearAllDrafts = async () => {
    if (window.confirm('Are you sure you want to clear all drafts? This cannot be undone.')) {
      try {
        await assessmentPersistence.clearAllDrafts()
        setDrafts([])
        notificationSystem.success('All drafts cleared')
      } catch (error) {
        console.error('Failed to clear drafts:', error)
        notificationSystem.error('Failed to clear drafts')
      }
    }
  }

  const handleClearDraft = async (draft) => {
    try {
      if (draft.type === 'builder_draft') {
        const jobId = draft.jobId || draft.id?.replace('builder_draft_', '')
        if (jobId) {
          await assessmentPersistence.clearBuilderDraft(jobId)
        }
      } else if (draft.type === 'response_draft') {
        await assessmentPersistence.clearResponseDraft(draft.jobId, draft.candidateId)
      }
      
      await loadDrafts()
      notificationSystem.success('Draft cleared')
    } catch (error) {
      console.error('Failed to clear draft:', error)
      notificationSystem.error('Failed to clear draft')
    }
  }

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString()
    } catch {
      return 'Unknown'
    }
  }

  const builderDrafts = drafts.filter(d => d.type === 'builder_draft')
  const responseDrafts = drafts.filter(d => d.type === 'response_draft')

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-20 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium"
      >
        📝 Drafts ({drafts.length})
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-xl border w-96 max-h-96 overflow-hidden z-50">
      <div className="p-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Draft Manager</h3>
          <div className="flex space-x-2">
            {drafts.length > 0 && (
              <button
                onClick={handleClearAllDrafts}
                className="text-xs text-red-600 hover:text-red-700 underline"
              >
                Clear All
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 overflow-y-auto max-h-80">
        {isLoading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-purple-600 border-t-transparent mx-auto"></div>
            <p className="text-sm text-gray-600 mt-2">Loading drafts...</p>
          </div>
        ) : drafts.length === 0 ? (
          <div className="text-center py-8">
            <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm text-gray-600 mt-2">No drafts found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {builderDrafts.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Assessment Builder Drafts ({builderDrafts.length})
                </h4>
                <div className="space-y-2">
                  {builderDrafts.map((draft, index) => (
                    <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            Job Assessment
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {draft.sections?.length || 0} sections
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            Saved: {formatDate(draft.lastSaved)}
                          </p>
                        </div>
                        <button
                          onClick={() => handleClearDraft(draft)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {responseDrafts.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Candidate Response Drafts ({responseDrafts.length})
                </h4>
                <div className="space-y-2">
                  {responseDrafts.map((draft, index) => (
                    <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            Candidate Assessment
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {Object.keys(draft.responses || {}).length} answers
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Section {(draft.currentSection || 0) + 1}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            Saved: {formatDate(draft.lastSaved)}
                          </p>
                        </div>
                        <button
                          onClick={() => handleClearDraft(draft)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}