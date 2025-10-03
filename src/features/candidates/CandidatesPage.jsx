import { useState, useMemo, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useParams, Link } from 'react-router-dom'
import api from '../../lib/api'
import { useUIStore } from '../../lib/store'
import CandidateModal from './CandidateModal'
import KanbanBoard from './KanbanBoard'
import CandidateProfile from './CandidateProfile'

function getStageColor(stage) {
  const colors = {
    applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    screen: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    tech: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    offer: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    hired: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  }
  return colors[stage] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
}

function getStageDisplayName(stage) {
  const names = {
    applied: 'Applied',
    screen: 'Screen',
    tech: 'Tech',
    offer: 'Offer',
    hired: 'Hired',
    rejected: 'Rejected',
  }
  return names[stage] || stage
}

export default function CandidatesPage() {
  const { id } = useParams()
  
  // If we have an ID parameter, show the candidate profile
  if (id) {
    return <CandidateProfile />
  }
  
  return <CandidatesList />
}

function CandidatesList() {
  const { candidateFilters, setCandidateFilters, isCandidateModalOpen, openCandidateModal } = useUIStore()
  const [viewMode, setViewMode] = useState('list') // 'list' or 'kanban'
  const [page] = useState(1)
  const parentRef = useRef()

  // Separate queries for list and kanban views
  const listQuery = useQuery({
    queryKey: ['candidates-list', candidateFilters, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '50',
        ...candidateFilters,
      })
      const response = await api.get(`/candidates?${params}`)
      return response.data
    },
    enabled: viewMode === 'list',
  })

  const kanbanQuery = useQuery({
    queryKey: ['candidates-kanban', candidateFilters.search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: '1',
        pageSize: '1000', // Get all candidates for kanban
        search: candidateFilters.search || '', // Only apply search filter
      })
      const response = await api.get(`/candidates?${params}`)
      return response.data
    },
    enabled: viewMode === 'kanban',
  })

  // Use the appropriate query based on view mode
  const candidatesData = viewMode === 'list' ? listQuery.data : kanbanQuery.data
  const isLoading = viewMode === 'list' ? listQuery.isLoading : kanbanQuery.isLoading
  const error = viewMode === 'list' ? listQuery.error : kanbanQuery.error



  const candidates = useMemo(() => {
    const data = candidatesData?.data || []
    console.log(`${viewMode} mode: Loaded ${data.length} candidates`, data.slice(0, 3))
    return data
  }, [candidatesData?.data, viewMode])
  const total = candidatesData?.total || 0

  // Virtualization for large lists
  const rowVirtualizer = useVirtualizer({
    count: candidates.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 5,
  })

  const stageGroups = useMemo(() => {
    const stages = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected']
    const groups = stages.reduce((acc, stage) => {
      acc[stage] = candidates.filter(c => c.stage === stage)
      return acc
    }, {})
    
    console.log('Stage groups:', Object.entries(groups).map(([stage, cands]) => `${stage}: ${cands.length}`))
    return groups
  }, [candidates])

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">Error loading candidates: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            Candidates
          </h1>
          <p className="text-gray-600 mt-1">Manage your talent pipeline</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Enhanced View Toggle */}
          <div className="flex bg-white/70 backdrop-blur-sm rounded-xl p-1 shadow-lg border border-white/20">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                viewMode === 'list' 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md transform scale-105' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                viewMode === 'kanban' 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md transform scale-105' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 0v10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2z" />
              </svg>
              <span>Kanban</span>
            </button>
          </div>
          <button
            onClick={openCandidateModal}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            <span>Add Candidate</span>
          </button>
        </div>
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
              placeholder="Search candidates..."
              value={candidateFilters.search}
              onChange={(e) => setCandidateFilters({ search: e.target.value })}
              className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-dark-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white/50 dark:bg-dark-700/50 backdrop-blur-sm transition-all duration-200 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          
          <div className="relative">
            <select
              value={candidateFilters.stage}
              onChange={(e) => setCandidateFilters({ stage: e.target.value })}
              className="block w-full px-3 py-3 border border-gray-200 dark:border-dark-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white/50 dark:bg-dark-700/50 backdrop-blur-sm transition-all duration-200 appearance-none text-gray-900 dark:text-gray-100"
            >
              <option value="">All Stages</option>
              <option value="applied">📝 Applied</option>
              <option value="screen">🔍 Screen</option>
              <option value="tech">💬 Tech</option>
              <option value="offer">📋 Offer</option>
              <option value="hired">✅ Hired</option>
              <option value="rejected">❌ Rejected</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          
          <div className="flex items-center justify-center bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 rounded-xl px-4 py-3 transition-colors duration-300">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{total}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Total Candidates</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'kanban' ? (
        <KanbanBoard stageGroups={stageGroups} activeFilter={candidateFilters.stage} />
      ) : (
        <div className="bg-white/70 dark:bg-dark-800/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-dark-700/50 overflow-hidden transition-colors duration-300">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600 mx-auto"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 bg-emerald-600 rounded-full animate-pulse"></div>
                </div>
              </div>
              <p className="mt-4 text-gray-600 dark:text-gray-300 font-medium">Loading candidates...</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No candidates found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Add your first candidate to get started with TalentFlow.</p>
              <button
                onClick={openCandidateModal}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                Add First Candidate
              </button>
            </div>
          ) : (
            <div
              ref={parentRef}
              className="h-96 overflow-auto"
            >
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                  const candidate = candidates[virtualItem.index]
                  return (
                    <div
                      key={virtualItem.key}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualItem.size}px`,
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                      className="border-b border-gray-200 dark:border-dark-700 p-4 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <Link
                            to={`/candidates/${candidate.id}`}
                            className="block hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          >
                            <h3 className="font-medium text-gray-900 dark:text-gray-100">{candidate.name}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{candidate.email}</p>
                          </Link>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStageColor(candidate.stage)}`}>
                            {getStageDisplayName(candidate.stage)}
                          </span>
                          <Link
                            to={`/candidates/${candidate.id}`}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium"
                          >
                            View →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {isCandidateModalOpen && <CandidateModal />}
    </div>
  )
}

