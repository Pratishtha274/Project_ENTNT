import { useState, useEffect, useRef } from 'react'
import { notificationSystem } from '../lib/notificationSystem'

export default function VoiceSearch({ onSearch, placeholder = "Try saying 'Show me frontend developers'" }) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (SpeechRecognition) {
      setIsSupported(true)
      
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
        notificationSystem.info('Listening... Speak now', { type: 'persistent' })
      }

      recognition.onresult = (event) => {
        let finalTranscript = ''
        let interimTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        setTranscript(finalTranscript || interimTranscript)

        if (finalTranscript) {
          processVoiceCommand(finalTranscript)
        }
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        notificationSystem.error(`Voice search error: ${event.error}`)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const processVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase()
    
    // Smart command processing
    let searchQuery = ''
    let filters = {}

    // Extract job roles
    const jobRoles = ['developer', 'engineer', 'designer', 'manager', 'analyst', 'architect']
    const foundRole = jobRoles.find(role => lowerCommand.includes(role))
    
    // Extract technologies
    const technologies = ['react', 'javascript', 'python', 'java', 'node', 'angular', 'vue']
    const foundTech = technologies.find(tech => lowerCommand.includes(tech))
    
    // Extract experience levels
    const experienceLevels = ['senior', 'junior', 'lead', 'principal']
    const foundLevel = experienceLevels.find(level => lowerCommand.includes(level))
    
    // Extract stages
    const stages = ['applied', 'interview', 'screening', 'offer', 'hired', 'rejected']
    const foundStage = stages.find(stage => lowerCommand.includes(stage))

    // Build search query
    if (foundLevel) searchQuery += foundLevel + ' '
    if (foundRole) searchQuery += foundRole + ' '
    if (foundTech) searchQuery += foundTech + ' '

    // Set filters based on context
    if (lowerCommand.includes('candidate') || foundStage) {
      filters.type = 'candidates'
      if (foundStage) filters.stage = foundStage
    } else if (lowerCommand.includes('job') || foundRole) {
      filters.type = 'jobs'
    }

    // Handle special commands
    if (lowerCommand.includes('show me') || lowerCommand.includes('find')) {
      // Extract what comes after "show me" or "find"
      const showMeMatch = lowerCommand.match(/(?:show me|find)\s+(.+)/)
      if (showMeMatch) {
        searchQuery = showMeMatch[1]
      }
    }

    searchQuery = searchQuery.trim() || command

    // Provide feedback
    notificationSystem.success(`Searching for: "${searchQuery}"`, {
      action: {
        label: 'Clear',
        onClick: () => onSearch('', {})
      }
    })

    // Execute search
    onSearch(searchQuery, filters)
    setTranscript('')
  }

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript('')
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }

  if (!isSupported) {
    return null // Hide component if not supported
  }

  return (
    <div className="relative">
      <button
        onClick={isListening ? stopListening : startListening}
        className={`
          relative p-3 rounded-full transition-all duration-300 transform hover:scale-110
          ${isListening 
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl'
          }
        `}
        title={isListening ? 'Stop listening' : 'Start voice search'}
      >
        {isListening ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
        
        {/* Listening Animation */}
        {isListening && (
          <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping"></div>
        )}
      </button>

      {/* Live Transcript */}
      {transcript && (
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white dark:bg-dark-800 rounded-lg shadow-xl border border-gray-200 dark:border-dark-700 p-3 min-w-64 z-50">
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Listening...</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">"{transcript}"</p>
          </div>
        </div>
      )}

      {/* Help Tooltip */}
      {!isListening && (
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-gray-900 dark:bg-dark-700 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
          {placeholder}
        </div>
      )}
    </div>
  )
}