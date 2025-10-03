import { useState, useEffect, useCallback, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import api from '../../lib/api'
import { notificationSystem } from '../../lib/notificationSystem'
import { assessmentPersistence } from '../../lib/assessmentPersistence'

export default function AssessmentForm({ assessment, jobId, candidateId, onSubmit }) {
  const [answers, setAnswers] = useState({})
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDraftLoaded, setIsDraftLoaded] = useState(false)
  const [hasUnsavedProgress, setHasUnsavedProgress] = useState(false)
  const answersRef = useRef(answers)
  const currentSectionRef = useRef(currentSectionIndex)

  const sections = assessment?.sections || []
  const currentSection = sections[currentSectionIndex]
  const isLastSection = currentSectionIndex === sections.length - 1

  // Update refs when state changes
  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  useEffect(() => {
    currentSectionRef.current = currentSectionIndex
  }, [currentSectionIndex])

  // Load draft responses on component mount
  useEffect(() => {
    const loadDraftResponses = async () => {
      if (!jobId || !candidateId) return

      try {
        const draft = await assessmentPersistence.loadResponseDraft(jobId, candidateId)
        
        if (draft && draft.responses && Object.keys(draft.responses).length > 0) {
          setAnswers(draft.responses)
          setCurrentSectionIndex(draft.currentSection || 0)
          setHasUnsavedProgress(true)
          setIsDraftLoaded(true)
          
          const responseCount = Object.keys(draft.responses).length
          notificationSystem.info(
            `Previous progress restored (${responseCount} answer${responseCount > 1 ? 's' : ''})`, 
            { duration: 4000 }
          )
        } else {
          setIsDraftLoaded(true)
        }
      } catch (error) {
        console.error('Failed to load draft responses:', error)
        setIsDraftLoaded(true)
      }
    }

    loadDraftResponses()
  }, [jobId, candidateId])

  // Auto-save functionality
  const getResponseState = useCallback(() => ({
    responses: answersRef.current,
    currentSection: currentSectionRef.current
  }), [])

  useEffect(() => {
    if (!jobId || !candidateId || !isDraftLoaded) return

    // Schedule auto-save when answers change
    if (Object.keys(answers).length > 0) {
      assessmentPersistence.scheduleResponseAutoSave(jobId, candidateId, getResponseState)
      setHasUnsavedProgress(true)
    }

    // Cleanup on unmount
    return () => {
      assessmentPersistence.clearResponseAutoSave(jobId, candidateId)
    }
  }, [answers, jobId, candidateId, getResponseState, isDraftLoaded])

  const submitMutation = useMutation({
    mutationFn: async (submissionData) => {
      const response = await api.post(`/assessments/${jobId}/submit`, submissionData)
      return response.data
    },
    onSuccess: async (data) => {
      // Clear draft after successful submission
      await assessmentPersistence.clearResponseDraft(jobId, candidateId)
      setHasUnsavedProgress(false)
      notificationSystem.success('Assessment submitted successfully!')
      if (onSubmit) {
        onSubmit(data)
      }
    },
    onError: (error) => {
      notificationSystem.error('Failed to submit assessment. Your progress is saved and you can try again.')
      console.error('Assessment submission error:', error)
    },
  })

  const handleAnswerChange = (questionId, value) => {
    console.log('Answer changed:', questionId, value)
    setAnswers(prev => {
      const newAnswers = {
        ...prev,
        [questionId]: value
      }
      console.log('All answers:', newAnswers)
      return newAnswers
    })
  }

  const isQuestionVisible = (question) => {
    if (!question.conditions || question.conditions.length === 0) {
      return true
    }

    return question.conditions.every(condition => {
      const dependentAnswer = answers[condition.questionId]
      if (!dependentAnswer) return false

      switch (condition.operator) {
        case 'equals':
          return dependentAnswer === condition.value
        case 'not_equals':
          return dependentAnswer !== condition.value
        case 'contains':
          return dependentAnswer.toLowerCase().includes(condition.value.toLowerCase())
        case 'greater_than':
          return parseFloat(dependentAnswer) > parseFloat(condition.value)
        case 'less_than':
          return parseFloat(dependentAnswer) < parseFloat(condition.value)
        default:
          return true
      }
    })
  }

  const getVisibleQuestions = (section) => {
    return section.questions.filter(isQuestionVisible)
  }

  const validateSection = (section) => {
    const visibleQuestions = getVisibleQuestions(section)
    const requiredQuestions = visibleQuestions.filter(q => q.required)
    
    return requiredQuestions.every(question => {
      const answer = answers[question.id]
      
      // Handle different answer types
      if (question.type === 'multiple-choice') {
        return Array.isArray(answer) && answer.length > 0
      }
      if (question.type === 'rating') {
        return answer && answer > 0
      }
      if (question.type === 'numeric') {
        return answer !== undefined && answer !== null && answer !== ''
      }
      if (question.type === 'short-text' || question.type === 'long-text') {
        return answer && typeof answer === 'string' && answer.trim() !== ''
      }
      
      return answer && answer.toString().trim() !== ''
    })
  }

  const handleNext = async () => {
    if (validateSection(currentSection)) {
      setCurrentSectionIndex(prev => prev + 1)
      // Save progress when moving to next section
      await assessmentPersistence.saveResponseDraft(jobId, candidateId, answers, currentSectionIndex + 1)
      notificationSystem.success('Section completed!')
    } else {
      const visibleQuestions = getVisibleQuestions(currentSection)
      const requiredQuestions = visibleQuestions.filter(q => q.required)
      const unansweredCount = requiredQuestions.filter(q => {
        const answer = answers[q.id]
        if (q.type === 'multiple-choice') {
          return !Array.isArray(answer) || answer.length === 0
        }
        if (q.type === 'rating') {
          return !answer || answer <= 0
        }
        if (q.type === 'short-text' || q.type === 'long-text') {
          return !answer || typeof answer !== 'string' || answer.trim() === ''
        }
        if (q.type === 'numeric') {
          return answer === undefined || answer === null || answer === ''
        }
        return !answer || answer.toString().trim() === ''
      }).length
      
      notificationSystem.warning(`Please answer ${unansweredCount} more required question${unansweredCount > 1 ? 's' : ''} before continuing.`)
    }
  }

  const handlePrevious = async () => {
    setCurrentSectionIndex(prev => prev - 1)
    // Save progress when moving to previous section
    await assessmentPersistence.saveResponseDraft(jobId, candidateId, answers, currentSectionIndex - 1)
  }

  const handleClearProgress = async () => {
    if (window.confirm('Are you sure you want to clear all your progress? This cannot be undone.')) {
      await assessmentPersistence.clearResponseDraft(jobId, candidateId)
      setAnswers({})
      setCurrentSectionIndex(0)
      setHasUnsavedProgress(false)
      notificationSystem.info('Progress cleared')
    }
  }

  const handleSubmit = async () => {
    // Validate all sections, not just the current one
    const allSectionsValid = sections.every(section => validateSection(section))
    
    if (!allSectionsValid) {
      notificationSystem.warning('Please answer all required questions in all sections before submitting.')
      return
    }

    setIsSubmitting(true)
    
    try {
      // Calculate score (simple scoring for now)
      const totalQuestions = sections.reduce((acc, section) => 
        acc + getVisibleQuestions(section).length, 0
      )
      const answeredQuestions = Object.keys(answers).length
      const score = Math.round((answeredQuestions / totalQuestions) * 100)

      console.log('Submitting assessment:', {
        candidateId,
        jobId,
        answers,
        score,
        totalQuestions,
        answeredQuestions
      })

      await submitMutation.mutateAsync({
        candidateId,
        answers,
        score,
        completedAt: new Date().toISOString()
      })
      
      notificationSystem.success(`Assessment completed! Your score: ${score}%`)
    } catch (error) {
      console.error('Submission error:', error)
      notificationSystem.error('Failed to submit assessment. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderQuestion = (question) => {
    const answer = answers[question.id] || ''

    return (
      <div key={question.id} className="space-y-3">
        <div className="flex items-start space-x-2">
          <div className="flex-1">
            <label className="block text-gray-900 font-medium">
              {question.question}
              {question.required && (
                <span className="text-red-500 ml-1">*</span>
              )}
              {question.required && !answers[question.id] && (
                <span className="ml-2 text-xs text-red-500 bg-red-50 px-2 py-1 rounded">Required</span>
              )}
            </label>
            
            <div className="mt-3">
              {question.type === 'short-text' && (
                <div className="space-y-1">
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => {
                      console.log('Short text input changed:', e.target.value)
                      handleAnswerChange(question.id, e.target.value)
                    }}
                    placeholder="Type your answer here..."
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    maxLength={question.maxLength || 100}
                    required={question.required}
                  />
                  {question.maxLength && (
                    <p className="text-xs text-gray-500">
                      {answer.length || 0}/{question.maxLength} characters
                    </p>
                  )}
                </div>
              )}

              {question.type === 'long-text' && (
                <textarea
                  value={answer}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder="Enter your answer..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={6}
                  maxLength={question.maxLength || 1000}
                  required={question.required}
                />
              )}

              {question.type === 'numeric' && (
                <div className="space-y-2">
                  <input
                    type="number"
                    value={answer}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="Enter a number..."
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={question.minValue || 0}
                    max={question.maxValue || 100}
                    required={question.required}
                  />
                  {(question.minValue !== undefined || question.maxValue !== undefined) && (
                    <p className="text-xs text-gray-500">
                      Range: {question.minValue || 0} - {question.maxValue || 100}
                    </p>
                  )}
                </div>
              )}

              {(question.type === 'single-choice' || question.type === 'multiple-choice') && (
                <div className="space-y-2">
                  {question.options?.map((option, optionIndex) => (
                    <label key={optionIndex} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type={question.type === 'single-choice' ? 'radio' : 'checkbox'}
                        name={`question-${question.id}`}
                        value={option}
                        checked={question.type === 'single-choice' ? answer === option : (answer || []).includes(option)}
                        onChange={(e) => {
                          if (question.type === 'single-choice') {
                            handleAnswerChange(question.id, e.target.value)
                          } else {
                            const currentAnswers = Array.isArray(answer) ? answer : []
                            const newAnswers = e.target.checked 
                              ? [...currentAnswers, option]
                              : currentAnswers.filter(a => a !== option)
                            handleAnswerChange(question.id, newAnswers)
                          }
                        }}
                        className="text-blue-600 focus:ring-blue-500"
                        required={question.required}
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              )}



              {question.type === 'rating' && (
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleAnswerChange(question.id, star)}
                      className="focus:outline-none"
                    >
                      <svg
                        className={`w-8 h-8 ${
                          answer >= star ? 'text-yellow-400' : 'text-gray-300'
                        } hover:text-yellow-400 transition-colors`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {answer ? `${answer}/5` : 'Click to rate'}
                  </span>
                </div>
              )}

              {question.type === 'file-upload' && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    onChange={(e) => {
                      const file = e.target.files[0]
                      if (file) {
                        handleAnswerChange(question.id, file.name)
                        // In a real app, you'd upload the file here
                      }
                    }}
                    className="hidden"
                    id={`file-${question.id}`}
                    required={question.required}
                  />
                  <label htmlFor={`file-${question.id}`} className="cursor-pointer">
                    <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-sm text-gray-600 mt-2">
                      {answer ? `Selected: ${answer}` : 'Click to upload file'}
                    </p>
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (sections.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No assessment available</h3>
          <p className="mt-1 text-sm text-gray-500">
            This job doesn't have an assessment configured yet.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-lg font-semibold text-gray-900">Assessment</h2>
              {hasUnsavedProgress && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-600">Auto-saved</span>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Section {currentSectionIndex + 1} of {sections.length}: {currentSection?.title}
            </p>
            {hasUnsavedProgress && (
              <button
                onClick={handleClearProgress}
                className="text-xs text-red-600 hover:text-red-700 underline mt-1"
              >
                Clear all progress
              </button>
            )}
          </div>
          
          {/* Progress bar */}
          <div className="flex items-center space-x-2">
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentSectionIndex + 1) / sections.length) * 100}%` }}
              />
            </div>
            <span className="text-sm text-gray-600">
              {Math.round(((currentSectionIndex + 1) / sections.length) * 100)}%
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        {currentSection && (
          <div className="space-y-6">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-lg font-medium text-gray-900">
                {currentSection.title}
              </h3>
            </div>

            <div className="space-y-8">
              {getVisibleQuestions(currentSection).map(renderQuestion)}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center pt-8 border-t border-gray-200 mt-8">
          <button
            onClick={handlePrevious}
            disabled={currentSectionIndex === 0}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <div className="flex space-x-2">
            {sections.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index === currentSectionIndex
                    ? 'bg-blue-600'
                    : index < currentSectionIndex
                    ? 'bg-green-500'
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          {isLastSection ? (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || submitMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || submitMutation.isPending ? 'Submitting...' : 'Submit Assessment'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}