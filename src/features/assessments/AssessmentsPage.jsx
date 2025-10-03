import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import AssessmentBuilder from './AssessmentBuilder'
import AssessmentList from './AssessmentList'
import AssessmentForm from './AssessmentForm'

export default function AssessmentsPage() {
  const [selectedJobId, setSelectedJobId] = useState('')
  const [mode, setMode] = useState('list') // 'list', 'builder', or 'take'

  const { data: jobsData } = useQuery({
    queryKey: ['jobs-for-assessments'],
    queryFn: async () => {
      const response = await api.get('/jobs?pageSize=100')
      return response.data
    },
  })

  const jobs = jobsData?.data || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Assessments</h1>
        <div className="flex items-center space-x-4">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2"
          >
            <option value="">Select a job...</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
          
          {selectedJobId && (
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setMode('list')}
                className={`px-3 py-1 rounded text-sm font-medium ${
                  mode === 'list' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => setMode('builder')}
                className={`px-3 py-1 rounded text-sm font-medium ${
                  mode === 'builder' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Builder
              </button>
              <button
                onClick={() => setMode('take')}
                className={`px-3 py-1 rounded text-sm font-medium ${
                  mode === 'take' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Take Assessment
              </button>
            </div>
          )}
        </div>
      </div>

      {!selectedJobId ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-500">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No job selected</h3>
            <p className="mt-1 text-sm text-gray-500">
              Select a job from the dropdown to view or create its assessment.
            </p>
          </div>
        </div>
      ) : mode === 'builder' ? (
        <AssessmentBuilder jobId={selectedJobId} />
      ) : mode === 'take' ? (
        <TakeAssessmentWrapper jobId={selectedJobId} />
      ) : (
        <AssessmentList jobId={selectedJobId} />
      )}
    </div>
  )
}

function TakeAssessmentWrapper({ jobId }) {
  const { data: assessment, isLoading, error } = useQuery({
    queryKey: ['assessment', jobId],
    queryFn: async () => {
      const response = await api.get(`/assessments/${jobId}`)
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading assessment...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">Error loading assessment: {error.message}</p>
      </div>
    )
  }

  return (
    <AssessmentForm 
      assessment={assessment} 
      jobId={jobId} 
      candidateId="demo-candidate" // In a real app, this would come from the current user/candidate
      onSubmit={(result) => {
        console.log('Assessment submitted:', result)
      }}
    />
  )
}