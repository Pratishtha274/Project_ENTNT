import { useState } from 'react'

const questionTypes = [
  { value: 'short-text', label: 'Short Text' },
  { value: 'long-text', label: 'Long Text' },
  { value: 'single-choice', label: 'Single Choice' },
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'numeric', label: 'Numeric with Range' },
  { value: 'rating', label: 'Rating Scale' },
  { value: 'file-upload', label: 'File Upload' },
]

const conditionOperators = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Not Equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'greater_than', label: 'Greater Than' },
  { value: 'less_than', label: 'Less Than' },
]

export default function QuestionBuilder({ question, onUpdate, onDelete, availableQuestions = [] }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [localQuestion, setLocalQuestion] = useState(question.question)
  const [options, setOptions] = useState(question.options || [])
  const [conditions, setConditions] = useState(question.conditions || [])

  const handleQuestionChange = (value) => {
    setLocalQuestion(value)
    onUpdate({ question: value })
  }

  const handleTypeChange = (type) => {
    const updates = { type }
    if ((type === 'multiple-choice' || type === 'single-choice') && (!question.options || question.options.length === 0)) {
      updates.options = ['Option 1', 'Option 2']
      setOptions(['Option 1', 'Option 2'])
    }
    onUpdate(updates)
  }

  const handleRequiredChange = (required) => {
    onUpdate({ required })
  }

  const addOption = () => {
    const newOptions = [...options, `Option ${options.length + 1}`]
    setOptions(newOptions)
    onUpdate({ options: newOptions })
  }

  const updateOption = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
    onUpdate({ options: newOptions })
  }

  const removeOption = (index) => {
    const newOptions = options.filter((_, i) => i !== index)
    setOptions(newOptions)
    onUpdate({ options: newOptions })
  }

  const addCondition = () => {
    const newCondition = {
      id: Date.now().toString(),
      questionId: '',
      operator: 'equals',
      value: ''
    }
    const newConditions = [...conditions, newCondition]
    setConditions(newConditions)
    onUpdate({ conditions: newConditions })
  }

  const updateCondition = (index, updates) => {
    const newConditions = conditions.map((condition, i) => 
      i === index ? { ...condition, ...updates } : condition
    )
    setConditions(newConditions)
    onUpdate({ conditions: newConditions })
  }

  const removeCondition = (index) => {
    const newConditions = conditions.filter((_, i) => i !== index)
    setConditions(newConditions)
    onUpdate({ conditions: newConditions })
  }

  return (
    <div className="border border-gray-200 rounded-lg">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            <div className="flex items-center space-x-3">
              <select
                value={question.type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                {questionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              
              <label className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => handleRequiredChange(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span>Required</span>
              </label>
            </div>

            <textarea
              value={localQuestion}
              onChange={(e) => handleQuestionChange(e.target.value)}
              placeholder="Enter your question..."
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none"
              rows={2}
            />
          </div>

          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <svg 
                className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-red-400 hover:text-red-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 bg-gray-50">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Question Settings</h4>
          
          {(question.type === 'multiple-choice' || question.type === 'single-choice') && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">Options</label>
                <button
                  onClick={addOption}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Add Option
                </button>
              </div>
              
              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    {options.length > 2 && (
                      <button
                        onClick={() => removeOption(index)}
                        className="p-1 text-red-400 hover:text-red-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(question.type === 'short-text' || question.type === 'long-text') && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Character Limit</label>
              <input
                type="number"
                value={question.maxLength || ''}
                onChange={(e) => onUpdate({ maxLength: parseInt(e.target.value) || undefined })}
                placeholder={question.type === 'short-text' ? '100' : '1000'}
                className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                min="1"
                max="5000"
              />
            </div>
          )}

          {question.type === 'numeric' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Numeric Range</label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Min Value</label>
                  <input
                    type="number"
                    value={question.minValue || ''}
                    onChange={(e) => onUpdate({ minValue: parseFloat(e.target.value) || undefined })}
                    placeholder="0"
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Max Value</label>
                  <input
                    type="number"
                    value={question.maxValue || ''}
                    onChange={(e) => onUpdate({ maxValue: parseFloat(e.target.value) || undefined })}
                    placeholder="100"
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {question.type === 'rating' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Rating Scale</label>
              <div className="text-sm text-gray-600">
                This will display as a 1-5 star rating scale.
              </div>
            </div>
          )}

          {question.type === 'file-upload' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">File Upload</label>
              <div className="text-sm text-gray-600">
                Candidates will be able to upload files (resume, portfolio, etc.).
              </div>
            </div>
          )}

          {/* Conditional Logic */}
          <div className="space-y-3 border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">Conditional Logic</label>
              <button
                type="button"
                onClick={addCondition}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Add Condition
              </button>
            </div>
            
            {conditions.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs text-gray-500">
                  Show this question only when:
                </p>
                {conditions.map((condition, index) => (
                  <div key={condition.id} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <select
                      value={condition.questionId}
                      onChange={(e) => updateCondition(index, { questionId: e.target.value })}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    >
                      <option value="">Select question...</option>
                      {availableQuestions.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.question.substring(0, 50)}...
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={condition.operator}
                      onChange={(e) => updateCondition(index, { operator: e.target.value })}
                      className="border border-gray-300 rounded px-2 py-1 text-sm"
                    >
                      {conditionOperators.map((op) => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                    
                    <input
                      type="text"
                      value={condition.value}
                      onChange={(e) => updateCondition(index, { value: e.target.value })}
                      placeholder="Value"
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    
                    <button
                      type="button"
                      onClick={() => removeCondition(index)}
                      className="p-1 text-red-400 hover:text-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {conditions.length === 0 && (
              <p className="text-sm text-gray-500 italic">
                This question will always be shown. Add conditions to show it conditionally.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}