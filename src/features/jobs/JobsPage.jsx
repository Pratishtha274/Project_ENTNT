import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { useParams } from 'react-router-dom'
import api from '../../lib/api'
import { useUIStore } from '../../lib/store'
import JobCard from './JobCard'
import JobModal from './JobModal'
import JobDetail from './JobDetail'

export default function JobsPage() {
  const { jobId } = useParams()
  const queryClient = useQueryClient()
  const { jobFilters, setJobFilters, isJobModalOpen, openJobModal, closeJobModal } = useUIStore()
  const [page, setPage] = useState(1)
  const pageSize = 10

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const { data: jobsData, isLoading, error } = useQuery({
    queryKey: ['jobs', jobFilters, page, pageSize],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...jobFilters,
      })
      const response = await api.get(`/jobs?${params}`)
      return response.data
    },
    enabled: !jobId, // Only fetch when not viewing individual job
  })

  const reorderMutation = useMutation({
    mutationFn: async ({ jobId, fromOrder, toOrder }) => {
      const response = await api.patch(`/jobs/${jobId}/reorder`, { fromOrder, toOrder })
      return response.data
    },
    onMutate: async ({ jobId, fromOrder, toOrder }) => {
      await queryClient.cancelQueries({ queryKey: ['jobs'] })
      const previousJobs = queryClient.getQueryData(['jobs', jobFilters, page, pageSize])
      
      if (previousJobs) {
        const newJobs = { ...previousJobs }
        const oldIndex = newJobs.data.findIndex(job => job.order === fromOrder)
        const newIndex = newJobs.data.findIndex(job => job.order === toOrder)
        
        if (oldIndex !== -1 && newIndex !== -1) {
          newJobs.data = arrayMove(newJobs.data, oldIndex, newIndex)
          queryClient.setQueryData(['jobs', jobFilters, page, pageSize], newJobs)
        }
      }
      
      return { previousJobs }
    },
    onError: (err, variables, context) => {
      if (context?.previousJobs) {
        queryClient.setQueryData(['jobs', jobFilters, page, pageSize], context.previousJobs)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })

  const handleDragEnd = (event) => {
    const { active, over } = event
    
    if (!over || active.id === over.id) return
    
    const jobs = jobsData?.data || []
    const oldIndex = jobs.findIndex(job => job.id === active.id)
    const newIndex = jobs.findIndex(job => job.id === over.id)
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const fromOrder = jobs[oldIndex].order
      const toOrder = jobs[newIndex].order
      
      reorderMutation.mutate({
        jobId: active.id,
        fromOrder,
        toOrder,
      })
    }
  }

  // If we have a jobId parameter, show the job detail
  if (jobId) {
    return <JobDetail />
  }



  const jobs = jobsData?.data || []
  const total = jobsData?.total || 0
  const totalPages = Math.ceil(total / pageSize)

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">Error loading jobs: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
            Jobs Board
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">Manage and organize your job postings</p>
        </div>
        <button
          onClick={openJobModal}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Add Job</span>
        </button>
      </div>

      {/* Enhanced Filters */}
      <div className="bg-white/70 dark:bg-dark-800/70 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20 dark:border-dark-700/50 transition-colors duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search jobs..."
              value={jobFilters.search}
              onChange={(e) => setJobFilters({ search: e.target.value })}
              className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-dark-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 dark:bg-dark-700/50 backdrop-blur-sm transition-all duration-200 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          
          <div className="relative">
            <select
              value={jobFilters.status}
              onChange={(e) => setJobFilters({ status: e.target.value })}
              className="block w-full px-3 py-3 border border-gray-200 dark:border-dark-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 dark:bg-dark-700/50 backdrop-blur-sm transition-all duration-200 appearance-none text-gray-900 dark:text-gray-100"
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          
          <div className="flex items-center justify-center bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl px-4 py-3 transition-colors duration-300">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{total}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Total Jobs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Jobs List */}
      <div className="bg-white/70 dark:bg-dark-800/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-dark-700/50 overflow-hidden transition-colors duration-300">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 bg-blue-600 rounded-full animate-pulse"></div>
              </div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-500 mb-6">Create your first job to get started with TalentFlow.</p>
            <button
              onClick={openJobModal}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              Create First Job
            </button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext items={jobs.map(job => job.id)} strategy={verticalListSortingStrategy}>
              <div className="divide-y divide-gray-100/50">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Enhanced Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Previous</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <span className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg">
              {page}
            </span>
            <span className="text-gray-500">of</span>
            <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium">
              {totalPages}
            </span>
          </div>
          
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <span>Next</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {isJobModalOpen && <JobModal />}
    </div>
  )
}