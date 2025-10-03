import { useState, useEffect, useCallback, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { nanoid } from 'nanoid'
import api from '../../lib/api'
import { assessmentPersistence } from '../../lib/assessmentPersistence'
import { notificationSystem } from '../../lib/notificationSystem'
import SectionBuilder from './SectionBuilder'
import QuestionBuilder from './QuestionBuilder'

export default function AssessmentBuilder({ jobId }) {
  const queryClient = useQueryClient()
  const [sections, setSections] = useState([])
  const [selectedSectionId, setSelectedSectionId] = useState(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isDraftLoaded, setIsDraftLoaded] = useState(false)
  const sectionsRef = useRef(sections)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const { data: assessment, isLoading } = useQuery({
    queryKey: ['assessment', jobId],
    queryFn: async () => {
      const response = await api.get(`/assessments/${jobId}`)
      return response.data
    },
  })

  // Update ref when sections change
  useEffect(() => {
    sectionsRef.current = sections
  }, [sections])

  // Load draft or assessment data
  useEffect(() => {
    const loadInitialData = async () => {
      if (!jobId) return

      try {
        // First try to load draft
        const draft = await assessmentPersistence.loadBuilderDraft(jobId)
        
        if (draft && draft.sections && draft.sections.length > 0) {
          setSections(draft.sections)
          setSelectedSectionId(draft.selectedSectionId || null)
          setHasUnsavedChanges(true)
          setIsDraftLoaded(true)
          notificationSystem.info('Draft assessment loaded', { duration: 3000 })
        } else if (assessment?.sections) {
          // Fall back to saved assessment
          setSections(assessment.sections)
          setIsDraftLoaded(true)
        } else {
          setIsDraftLoaded(true)
        }
      } catch (error) {
        console.error('Failed to load initial data:', error)
        if (assessment?.sections) {
          setSections(assessment.sections)
        }
        setIsDraftLoaded(true)
      }
    }

    loadInitialData()
  }, [assessment, jobId])

  // Auto-save functionality
  const getBuilderState = useCallback(() => ({
    sections: sectionsRef.current,
    selectedSectionId,
    jobId
  }), [selectedSectionId, jobId])

  useEffect(() => {
    if (!jobId || !isDraftLoaded) return

    // Schedule auto-save when sections change
    if (sections.length > 0) {
      assessmentPersistence.scheduleBuilderAutoSave(jobId, getBuilderState)
      setHasUnsavedChanges(true)
    }

    // Cleanup on unmount
    return () => {
      assessmentPersistence.clearBuilderAutoSave(jobId)
    }
  }, [sections, jobId, getBuilderState, isDraftLoaded])

  const saveMutation = useMutation({
    mutationFn: async (assessmentData) => {
      const response = await api.put(`/assessments/${jobId}`, assessmentData)
      return response.data
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['assessment', jobId] })
      // Clear draft after successful save
      await assessmentPersistence.clearBuilderDraft(jobId)
      setHasUnsavedChanges(false)
      notificationSystem.success('Assessment saved successfully!')
    },
    onError: (error) => {
      notificationSystem.error('Failed to save assessment. Your changes are still saved as a draft.')
      console.error('Save error:', error)
    }
  })

  const addSection = () => {
    const newSection = {
      id: nanoid(),
      title: 'New Section',
      questions: [],
    }
    setSections(prev => [...prev, newSection])
    setSelectedSectionId(newSection.id)
  }

  const updateSection = (sectionId, updates) => {
    setSections(prev => prev.map(section =>
      section.id === sectionId ? { ...section, ...updates } : section
    ))
  }

  const deleteSection = (sectionId) => {
    setSections(prev => prev.filter(section => section.id !== sectionId))
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null)
    }
  }

  const addQuestion = (sectionId) => {
    const newQuestion = {
      id: nanoid(),
      type: 'text',
      question: 'New Question',
      required: false,
      options: [],
    }
    
    setSections(prev => prev.map(section =>
      section.id === sectionId
        ? { ...section, questions: [...section.questions, newQuestion] }
        : section
    ))
  }

  const updateQuestion = (sectionId, questionId, updates) => {
    setSections(prev => prev.map(section =>
      section.id === sectionId
        ? {
            ...section,
            questions: section.questions.map(question =>
              question.id === questionId ? { ...question, ...updates } : question
            )
          }
        : section
    ))
  }

  const deleteQuestion = (sectionId, questionId) => {
    setSections(prev => prev.map(section =>
      section.id === sectionId
        ? {
            ...section,
            questions: section.questions.filter(question => question.id !== questionId)
          }
        : section
    ))
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    
    if (!over || active.id === over.id) return
    
    setSections(prev => {
      const oldIndex = prev.findIndex(section => section.id === active.id)
      const newIndex = prev.findIndex(section => section.id === over.id)
      
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  const handleSave = () => {
    saveMutation.mutate({ jobId, sections })
  }

  const handleDiscardDraft = async () => {
    if (window.confirm('Are you sure you want to discard your draft changes? This cannot be undone.')) {
      await assessmentPersistence.clearBuilderDraft(jobId)
      // Reload from saved assessment
      if (assessment?.sections) {
        setSections(assessment.sections)
      } else {
        setSections([])
      }
      setHasUnsavedChanges(false)
      notificationSystem.info('Draft discarded')
    }
  }

  const selectedSection = sections.find(s => s.id === selectedSectionId)

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading assessment...</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sections Panel */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">Sections</h2>
            <button
              onClick={addSection}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
            >
              Add Section
            </button>
          </div>
        </div>
        
        <div className="p-4">
          {sections.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">
              No sections yet. Add your first section to get started.
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              modifiers={[restrictToVerticalAxis]}
            >
              <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {sections.map((section) => (
                    <SectionBuilder
                      key={section.id}
                      section={section}
                      isSelected={selectedSectionId === section.id}
                      onSelect={() => setSelectedSectionId(section.id)}
                      onUpdate={(updates) => updateSection(section.id, updates)}
                      onDelete={() => deleteSection(section.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {/* Questions Panel */}
      <div className="lg:col-span-2 bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">
              {selectedSection ? `Questions - ${selectedSection.title}` : 'Questions'}
            </h2>
            {selectedSection && (
              <button
                onClick={() => addQuestion(selectedSection.id)}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
              >
                Add Question
              </button>
            )}
          </div>
        </div>
        
        <div className="p-4">
          {!selectedSection ? (
            <p className="text-gray-500 text-center py-8">
              Select a section to view and edit its questions.
            </p>
          ) : selectedSection.questions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No questions in this section. Add your first question to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {selectedSection.questions.map((question, questionIndex) => {
                // Get all previous questions for conditional logic
                const availableQuestions = selectedSection.questions.slice(0, questionIndex)
                
                return (
                  <QuestionBuilder
                    key={question.id}
                    question={question}
                    availableQuestions={availableQuestions}
                    onUpdate={(updates) => updateQuestion(selectedSection.id, question.id, updates)}
                    onDelete={() => deleteQuestion(selectedSection.id, question.id)}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="lg:col-span-3 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          {hasUnsavedChanges && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-orange-600">Unsaved changes</span>
              <button
                onClick={handleDiscardDraft}
                className="text-sm text-red-600 hover:text-red-700 underline"
              >
                Discard Draft
              </button>
            </div>
          )}
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Assessment'}
          </button>
        </div>
      </div>

      {saveMutation.error && (
        <div className="lg:col-span-3 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">Error saving assessment: {saveMutation.error.message}</p>
        </div>
      )}
    </div>
  )
}