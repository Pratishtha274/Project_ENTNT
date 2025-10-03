import { useState, useRef, useEffect } from 'react'

const TEAM_MEMBERS = [
  { id: '1', name: 'Alice Johnson', email: 'alice@company.com', role: 'HR Manager' },
  { id: '2', name: 'Bob Smith', email: 'bob@company.com', role: 'Tech Lead' },
  { id: '3', name: 'Carol Davis', email: 'carol@company.com', role: 'Recruiter' },
  { id: '4', name: 'David Wilson', email: 'david@company.com', role: 'Engineering Manager' },
  { id: '5', name: 'Eva Brown', email: 'eva@company.com', role: 'Product Manager' },
]

export default function MentionTextarea({ 
  value = '', 
  onChange, 
  placeholder = 'Add a note... Use @name to mention team members',
  className = '',
  rows = 3 
}) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [mentionQuery, setMentionQuery] = useState('')
  const [cursorPosition, setCursorPosition] = useState(0)
  const textareaRef = useRef(null)
  const suggestionsRef = useRef(null)

  useEffect(() => {
    if (mentionQuery) {
      const filtered = TEAM_MEMBERS.filter(member =>
        member.name.toLowerCase().includes(mentionQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(mentionQuery.toLowerCase())
      )
      setSuggestions(filtered)
      setSelectedIndex(0)
      setShowSuggestions(filtered.length > 0)
    } else {
      setShowSuggestions(false)
      setSuggestions([])
    }
  }, [mentionQuery])

  const handleInputChange = (e) => {
    const newValue = e.target.value
    const cursorPos = e.target.selectionStart
    
    onChange(newValue)
    setCursorPosition(cursorPos)

    // Check for @ mentions
    const textBeforeCursor = newValue.substring(0, cursorPos)
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/)
    
    if (mentionMatch) {
      setMentionQuery(mentionMatch[1])
    } else {
      setMentionQuery('')
    }
  }

  const handleKeyDown = (e) => {
    if (showSuggestions) {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex(prev => Math.min(prev + 1, suggestions.length - 1))
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex(prev => Math.max(prev - 1, 0))
          break
        case 'Enter':
        case 'Tab':
          e.preventDefault()
          insertMention(suggestions[selectedIndex])
          break
        case 'Escape':
          setShowSuggestions(false)
          break
      }
    }
  }

  const insertMention = (member) => {
    const textBeforeCursor = value.substring(0, cursorPosition)
    const textAfterCursor = value.substring(cursorPosition)
    
    // Find the @ symbol position
    const atIndex = textBeforeCursor.lastIndexOf('@')
    
    const newValue = 
      textBeforeCursor.substring(0, atIndex) + 
      `@${member.name} ` + 
      textAfterCursor

    onChange(newValue)
    setShowSuggestions(false)
    setMentionQuery('')

    // Focus back to textarea and set cursor position
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = atIndex + member.name.length + 2
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }

  const renderTextWithMentions = (text) => {
    const mentionRegex = /@(\w+(?:\s+\w+)*)/g
    const parts = text.split(mentionRegex)
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        // This is a mention
        const member = TEAM_MEMBERS.find(m => m.name === part)
        return (
          <span
            key={index}
            className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-1 rounded font-medium"
            title={member ? `${member.name} (${member.role})` : part}
          >
            @{part}
          </span>
        )
      }
      return part
    })
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={`w-full border border-gray-200 dark:border-dark-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50 dark:bg-dark-700/50 transition-all duration-200 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 resize-none ${className}`}
      />

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg shadow-lg max-h-48 overflow-y-auto"
        >
          {suggestions.map((member, index) => (
            <div
              key={member.id}
              onClick={() => insertMention(member)}
              className={`px-4 py-3 cursor-pointer transition-colors ${
                index === selectedIndex
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100'
                  : 'hover:bg-gray-50 dark:hover:bg-dark-700 text-gray-900 dark:text-gray-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{member.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview of mentions (optional) */}
      {value && value.includes('@') && (
        <div className="mt-2 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg border border-gray-200 dark:border-dark-600">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Preview:</div>
          <div className="text-sm text-gray-900 dark:text-gray-100">
            {renderTextWithMentions(value)}
          </div>
        </div>
      )}
    </div>
  )
}