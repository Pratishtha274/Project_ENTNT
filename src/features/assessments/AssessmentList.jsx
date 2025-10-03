import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'

export default function AssessmentList({ jobId }) {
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

  const sections = assessment?.sections || []

  if (sections.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No assessment created</h3>
          <p className="mt-1 text-sm text-gray-500">
            Switch to Builder mode to create an assessment for this job.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Assessment Preview</h2>
        <p className="text-sm text-gray-600 mt-1">
          This is how the assessment will appear to candidates.
        </p>
      </div>

      <div className="p-6 space-y-8">
        {sections.map((section, sectionIndex) => (
          <div key={section.id} className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-lg font-medium text-gray-900">
                {sectionIndex + 1}. {section.title}
              </h3>
            </div>

            <div className="space-y-6 ml-6">
              {section.questions.map((question, questionIndex) => (
                <div key={question.id} className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <span className="text-sm text-gray-500 mt-1">
                      {sectionIndex + 1}.{questionIndex + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-gray-900">
                        {question.question}
                        {question.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </p>
                      
                      <div className="mt-3">
                        {question.type === 'text' && (
                          <textarea
                            placeholder="Candidate's answer will appear here..."
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-gray-50"
                            rows={3}
                            disabled
                          />
                        )}

                        {question.type === 'multiple-choice' && (
                          <div className="space-y-2">
                            {question.options?.map((option, optionIndex) => (
                              <label key={optionIndex} className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  name={`question-${question.id}`}
                                  className="text-blue-600"
                                  disabled
                                />
                                <span className="text-sm text-gray-700">{option}</span>
                              </label>
                            ))}
                          </div>
                        )}

                        {question.type === 'rating' && (
                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className="w-6 h-6 text-gray-300"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                        )}

                        {question.type === 'file-upload' && (
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50">
                            <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p className="text-sm text-gray-500 mt-2">
                              Candidates can upload files here
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="pt-6 border-t border-gray-200">
          <button
            disabled
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium opacity-50 cursor-not-allowed"
          >
            Submit Assessment
          </button>
          <p className="text-xs text-gray-500 mt-2">
            This button will be active for candidates taking the assessment.
          </p>
        </div>
      </div>
    </div>
  )
}