import { useState, useEffect, useCallback } from 'react'
import { assessmentPersistence } from '../lib/assessmentPersistence'
import { notificationSystem } from '../lib/notificationSystem'

export function useBuilderPersistence(jobId) {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isDraftLoaded, setIsDraftLoaded] = useState(false)

  const loadDraft = useCallback(async () => {
    if (!jobId) return null

    try {
      const draft = await assessmentPersistence.loadBuilderDraft(jobId)
      setIsDraftLoaded(true)
      
      if (draft && draft.sections && draft.sections.length > 0) {
        setHasUnsavedChanges(true)
        notificationSystem.info('Draft assessment loaded', { duration: 3000 })
        return draft
      }
      
      return null
    } catch (error) {
      console.error('Failed to load builder draft:', error)
      setIsDraftLoaded(true)
      return null
    }
  }, [jobId])

  const saveDraft = useCallback(async (builderState) => {
    if (!jobId || !builderState) return false

    try {
      const success = await assessmentPersistence.saveBuilderDraft(jobId, builderState)
      if (success) {
        setHasUnsavedChanges(true)
      }
      return success
    } catch (error) {
      console.error('Failed to save builder draft:', error)
      return false
    }
  }, [jobId])

  const clearDraft = useCallback(async () => {
    if (!jobId) return

    try {
      await assessmentPersistence.clearBuilderDraft(jobId)
      setHasUnsavedChanges(false)
    } catch (error) {
      console.error('Failed to clear builder draft:', error)
    }
  }, [jobId])

  const scheduleAutoSave = useCallback((getBuilderState) => {
    if (!jobId || !isDraftLoaded) return

    assessmentPersistence.scheduleBuilderAutoSave(jobId, getBuilderState)
    
    return () => {
      assessmentPersistence.clearBuilderAutoSave(jobId)
    }
  }, [jobId, isDraftLoaded])

  return {
    hasUnsavedChanges,
    isDraftLoaded,
    loadDraft,
    saveDraft,
    clearDraft,
    scheduleAutoSave,
    setHasUnsavedChanges
  }
}

export function useResponsePersistence(jobId, candidateId) {
  const [hasUnsavedProgress, setHasUnsavedProgress] = useState(false)
  const [isDraftLoaded, setIsDraftLoaded] = useState(false)

  const loadDraft = useCallback(async () => {
    if (!jobId || !candidateId) return null

    try {
      const draft = await assessmentPersistence.loadResponseDraft(jobId, candidateId)
      setIsDraftLoaded(true)
      
      if (draft && draft.responses && Object.keys(draft.responses).length > 0) {
        setHasUnsavedProgress(true)
        const responseCount = Object.keys(draft.responses).length
        notificationSystem.info(
          `Previous progress restored (${responseCount} answer${responseCount > 1 ? 's' : ''})`, 
          { duration: 4000 }
        )
        return draft
      }
      
      return null
    } catch (error) {
      console.error('Failed to load response draft:', error)
      setIsDraftLoaded(true)
      return null
    }
  }, [jobId, candidateId])

  const saveDraft = useCallback(async (responses, currentSection = 0) => {
    if (!jobId || !candidateId || !responses) return false

    try {
      const success = await assessmentPersistence.saveResponseDraft(
        jobId, 
        candidateId, 
        responses, 
        currentSection
      )
      if (success) {
        setHasUnsavedProgress(true)
      }
      return success
    } catch (error) {
      console.error('Failed to save response draft:', error)
      return false
    }
  }, [jobId, candidateId])

  const clearDraft = useCallback(async () => {
    if (!jobId || !candidateId) return

    try {
      await assessmentPersistence.clearResponseDraft(jobId, candidateId)
      setHasUnsavedProgress(false)
    } catch (error) {
      console.error('Failed to clear response draft:', error)
    }
  }, [jobId, candidateId])

  const scheduleAutoSave = useCallback((getResponseState) => {
    if (!jobId || !candidateId || !isDraftLoaded) return

    assessmentPersistence.scheduleResponseAutoSave(jobId, candidateId, getResponseState)
    
    return () => {
      assessmentPersistence.clearResponseAutoSave(jobId, candidateId)
    }
  }, [jobId, candidateId, isDraftLoaded])

  return {
    hasUnsavedProgress,
    isDraftLoaded,
    loadDraft,
    saveDraft,
    clearDraft,
    scheduleAutoSave,
    setHasUnsavedProgress
  }
}

// Utility hook for checking unsaved changes before navigation
export function useUnsavedChangesWarning(hasUnsavedChanges, message = 'You have unsaved changes. Are you sure you want to leave?') {
  useEffect(() => {
    if (!hasUnsavedChanges) return

    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = message
      return message
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [hasUnsavedChanges, message])
}

export default {
  useBuilderPersistence,
  useResponsePersistence,
  useUnsavedChangesWarning
}