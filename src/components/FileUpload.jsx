import { useState, useRef, useCallback } from 'react'
import { notificationSystem } from '../lib/notificationSystem'

export default function FileUpload({ 
  onUpload, 
  accept = '.pdf,.doc,.docx,.txt', 
  maxSize = 10 * 1024 * 1024, // 10MB
  multiple = false,
  className = ''
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploads, setUploads] = useState([])
  const fileInputRef = useRef(null)

  const handleFiles = useCallback((files) => {
    const fileArray = Array.from(files)
    
    // Validate files
    const validFiles = fileArray.filter(file => {
      if (file.size > maxSize) {
        notificationSystem.error(`File "${file.name}" is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    // Create upload entries
    const newUploads = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      progress: 0,
      status: 'uploading', // uploading, success, error
      name: file.name,
      size: file.size
    }))

    setUploads(prev => [...prev, ...newUploads])

    // Simulate upload progress for each file
    newUploads.forEach(upload => {
      simulateUpload(upload)
    })
  }, [maxSize])

  const simulateUpload = (upload) => {
    const interval = setInterval(() => {
      setUploads(prev => prev.map(u => {
        if (u.id === upload.id) {
          const newProgress = Math.min(u.progress + Math.random() * 15 + 5, 100)
          
          if (newProgress >= 100) {
            clearInterval(interval)
            
            // Simulate success/failure (90% success rate)
            const success = Math.random() > 0.1
            
            setTimeout(() => {
              setUploads(prev => prev.map(up => 
                up.id === upload.id 
                  ? { ...up, progress: 100, status: success ? 'success' : 'error' }
                  : up
              ))
              
              if (success) {
                notificationSystem.success(`File "${upload.name}" uploaded successfully`)
                onUpload?.(upload.file)
              } else {
                notificationSystem.error(`Failed to upload "${upload.name}"`)
              }
            }, 500)
            
            return { ...u, progress: 100 }
          }
          
          return { ...u, progress: newProgress }
        }
        return u
      }))
    }, 100)
  }

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    handleFiles(files)
  }, [handleFiles])

  const handleFileSelect = useCallback((e) => {
    const files = e.target.files
    if (files) {
      handleFiles(files)
    }
  }, [handleFiles])

  const removeUpload = (id) => {
    setUploads(prev => prev.filter(u => u.id !== id))
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-105' 
            : 'border-gray-300 dark:border-dark-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-dark-700/50'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center transition-colors duration-300 ${
            isDragging ? 'bg-blue-100 dark:bg-blue-800' : 'bg-gray-100 dark:bg-dark-600'
          }`}>
            <svg className={`w-8 h-8 transition-colors duration-300 ${
              isDragging ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500'
            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              {isDragging ? 'Drop files here' : 'Drop files or click to upload'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Supports {accept.replace(/\./g, '').toUpperCase()} files up to {Math.round(maxSize / 1024 / 1024)}MB
            </p>
          </div>
        </div>
      </div>

      {/* Upload Progress */}
      {uploads.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Uploads</h4>
          {uploads.map((upload) => (
            <div key={upload.id} className="bg-white dark:bg-dark-700 rounded-lg p-4 border border-gray-200 dark:border-dark-600">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    upload.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' :
                    upload.status === 'error' ? 'bg-red-100 dark:bg-red-900/30' :
                    'bg-blue-100 dark:bg-blue-900/30'
                  }`}>
                    {upload.status === 'success' ? (
                      <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : upload.status === 'error' ? (
                      <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <div className="w-4 h-4 border-2 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{upload.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(upload.size)}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => removeUpload(upload.id)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 dark:bg-dark-600 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    upload.status === 'success' ? 'bg-green-500' :
                    upload.status === 'error' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`}
                  style={{ width: `${upload.progress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {upload.status === 'success' ? 'Complete' :
                   upload.status === 'error' ? 'Failed' :
                   `${Math.round(upload.progress)}%`}
                </span>
                {upload.status === 'uploading' && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Uploading...
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}