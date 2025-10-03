import { persistenceManager } from './persistence'
import { notificationSystem } from './notificationSystem'

class AssessmentPersistenceManager {
  constructor() {
    this.autoSaveInterval = 5000 // Auto-save every 5 seconds
    this.autoSaveTimers = new Map()
  }

  // Builder State Persistence
  async saveBuilderDraft(jobId, builderState) {
    try {
      const draftKey = `builder_draft_${jobId}`
      await persistenceManager.set('metadata', draftKey, {
        ...builderState,
        lastSaved: new Date().toISOString(),
        type: 'builder_draft'
      })
      console.log('Builder draft saved for job:', jobId)
      return true
    } catch (error) {
      console.error('Failed to save builder draft:', error)
      return false
    }
  }

  async loadBuilderDraft(jobId) {
    try {
      const draftKey = `builder_draft_${jobId}`
      const draft = await persistenceManager.get('metadata', draftKey)
      if (draft && draft.type === 'builder_draft') {
        console.log('Builder draft loaded for job:', jobId)
        return draft
      }
      return null
    } catch (error) {
      console.error('Failed to load builder draft:', error)
      return null
    }
  }

  async clearBuilderDraft(jobId) {
    try {
      const draftKey = `builder_draft_${jobId}`
      await persistenceManager.remove('metadata', draftKey)
      console.log('Builder draft cleared for job:', jobId)
    } catch (error) {
      console.error('Failed to clear builder draft:', error)
    }
  }

  // Auto-save builder state
  scheduleBuilderAutoSave(jobId, getBuilderState) {
    // Clear existing timer
    if (this.autoSaveTimers.has(jobId)) {
      clearTimeout(this.autoSaveTimers.get(jobId))
    }

    // Schedule new auto-save
    const timer = setTimeout(async () => {
      const state = getBuilderState()
      if (state && state.sections && state.sections.length > 0) {
        const saved = await this.saveBuilderDraft(jobId, state)
        if (saved) {
          notificationSystem.info('Assessment draft auto-saved', { duration: 2000 })
        }
      }
    }, this.autoSaveInterval)

    this.autoSaveTimers.set(jobId, timer)
  }

  clearBuilderAutoSave(jobId) {
    if (this.autoSaveTimers.has(jobId)) {
      clearTimeout(this.autoSaveTimers.get(jobId))
      this.autoSaveTimers.delete(jobId)
    }
  }

  // Candidate Response Persistence
  async saveResponseDraft(jobId, candidateId, responses, currentSection = 0) {
    try {
      const draftKey = `response_draft_${jobId}_${candidateId}`
      await persistenceManager.set('metadata', draftKey, {
        jobId,
        candidateId,
        responses,
        currentSection,
        lastSaved: new Date().toISOString(),
        type: 'response_draft'
      })
      console.log('Response draft saved for candidate:', candidateId, 'job:', jobId)
      return true
    } catch (error) {
      console.error('Failed to save response draft:', error)
      return false
    }
  }

  async loadResponseDraft(jobId, candidateId) {
    try {
      const draftKey = `response_draft_${jobId}_${candidateId}`
      const draft = await persistenceManager.get('metadata', draftKey)
      if (draft && draft.type === 'response_draft') {
        console.log('Response draft loaded for candidate:', candidateId, 'job:', jobId)
        return draft
      }
      return null
    } catch (error) {
      console.error('Failed to load response draft:', error)
      return null
    }
  }

  async clearResponseDraft(jobId, candidateId) {
    try {
      const draftKey = `response_draft_${jobId}_${candidateId}`
      await persistenceManager.remove('metadata', draftKey)
      console.log('Response draft cleared for candidate:', candidateId, 'job:', jobId)
    } catch (error) {
      console.error('Failed to clear response draft:', error)
    }
  }

  // Auto-save candidate responses
  scheduleResponseAutoSave(jobId, candidateId, getResponseState) {
    const key = `${jobId}_${candidateId}`
    
    // Clear existing timer
    if (this.autoSaveTimers.has(key)) {
      clearTimeout(this.autoSaveTimers.get(key))
    }

    // Schedule new auto-save
    const timer = setTimeout(async () => {
      const state = getResponseState()
      if (state && Object.keys(state.responses || {}).length > 0) {
        const saved = await this.saveResponseDraft(
          jobId, 
          candidateId, 
          state.responses, 
          state.currentSection
        )
        if (saved) {
          // Show subtle notification
          notificationSystem.info('Progress auto-saved', { duration: 1500 })
        }
      }
    }, this.autoSaveInterval)

    this.autoSaveTimers.set(key, timer)
  }

  clearResponseAutoSave(jobId, candidateId) {
    const key = `${jobId}_${candidateId}`
    if (this.autoSaveTimers.has(key)) {
      clearTimeout(this.autoSaveTimers.get(key))
      this.autoSaveTimers.delete(key)
    }
  }

  // Utility methods
  async getAllDrafts() {
    try {
      const allMetadata = await persistenceManager.loadAll('metadata')
      return allMetadata.filter(item => 
        item.type === 'builder_draft' || item.type === 'response_draft'
      )
    } catch (error) {
      console.error('Failed to load drafts:', error)
      return []
    }
  }

  async clearAllDrafts() {
    try {
      const drafts = await this.getAllDrafts()
      for (const draft of drafts) {
        if (draft.type === 'builder_draft') {
          const jobId = draft.jobId || draft.id?.replace('builder_draft_', '')
          if (jobId) await this.clearBuilderDraft(jobId)
        } else if (draft.type === 'response_draft') {
          await this.clearResponseDraft(draft.jobId, draft.candidateId)
        }
      }
      console.log('All drafts cleared')
    } catch (error) {
      console.error('Failed to clear all drafts:', error)
    }
  }

  // Check for unsaved changes
  async hasUnsavedBuilderChanges(jobId, currentState) {
    try {
      const draft = await this.loadBuilderDraft(jobId)
      if (!draft) return false
      
      // Compare current state with saved assessment
      const savedAssessment = await persistenceManager.get('assessments', jobId)
      if (!savedAssessment) return true
      
      // Simple comparison - in production you might want more sophisticated diffing
      return JSON.stringify(draft.sections) !== JSON.stringify(savedAssessment.sections)
    } catch (error) {
      console.error('Failed to check unsaved changes:', error)
      return false
    }
  }

  async hasUnsavedResponseChanges(jobId, candidateId) {
    try {
      const draft = await this.loadResponseDraft(jobId, candidateId)
      return draft && Object.keys(draft.responses || {}).length > 0
    } catch (error) {
      console.error('Failed to check unsaved response changes:', error)
      return false
    }
  }

  // Cleanup on component unmount
  cleanup() {
    // Clear all timers
    for (const timer of this.autoSaveTimers.values()) {
      clearTimeout(timer)
    }
    this.autoSaveTimers.clear()
  }
}

// Create singleton instance
export const assessmentPersistence = new AssessmentPersistenceManager()

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    assessmentPersistence.cleanup()
  })
}

export default assessmentPersistence