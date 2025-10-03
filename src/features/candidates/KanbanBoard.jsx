import { DndContext, closestCenter, rectIntersection, pointerWithin, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import { notificationSystem } from '../../lib/notificationSystem'
import KanbanColumn from './KanbanColumn'

const stages = [
  { 
    id: 'applied', 
    title: 'Applied', 
    color: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800',
    icon: '📝',
    accent: 'text-blue-600 dark:text-blue-400'
  },
  { 
    id: 'screen', 
    title: 'Screen', 
    color: 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-amber-200 dark:border-amber-800',
    icon: '🔍',
    accent: 'text-amber-600 dark:text-amber-400'
  },
  { 
    id: 'tech', 
    title: 'Tech', 
    color: 'bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800',
    icon: '💬',
    accent: 'text-purple-600 dark:text-purple-400'
  },
  { 
    id: 'offer', 
    title: 'Offer', 
    color: 'bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-800',
    icon: '📋',
    accent: 'text-orange-600 dark:text-orange-400'
  },
  { 
    id: 'hired', 
    title: 'Hired', 
    color: 'bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-200 dark:border-emerald-800',
    icon: '✅',
    accent: 'text-emerald-600 dark:text-emerald-400'
  },
  { 
    id: 'rejected', 
    title: 'Rejected', 
    color: 'bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border-red-200 dark:border-red-800',
    icon: '❌',
    accent: 'text-red-600 dark:text-red-400'
  },
]

export default function KanbanBoard({ stageGroups, activeFilter }) {
  const queryClient = useQueryClient()
  
  // Custom collision detection that prioritizes drop zones
  const customCollisionDetection = (args) => {
    // First try pointer-based detection
    const pointerCollisions = pointerWithin(args)
    if (pointerCollisions.length > 0) {
      return pointerCollisions
    }
    
    // Fallback to rectangle intersection
    const rectCollisions = rectIntersection(args)
    if (rectCollisions.length > 0) {
      return rectCollisions
    }
    
    // Final fallback to closest center
    return closestCenter(args)
  }
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const updateStageMutation = useMutation({
    mutationFn: async ({ candidateId, newStage, candidateName }) => {
      const response = await api.patch(`/candidates/${candidateId}`, { stage: newStage })
      return response.data
    },
    onSuccess: (data, variables) => {
      notificationSystem.candidateStageChange(
        variables.candidateName, 
        variables.oldStage, 
        variables.newStage
      )
    },
    onMutate: async ({ candidateId, newStage }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['candidates-kanban'] })
      await queryClient.cancelQueries({ queryKey: ['candidates-list'] })
      
      // Snapshot the previous value
      const previousKanbanData = queryClient.getQueryData(['candidates-kanban', ''])
      const previousListData = queryClient.getQueryData(['candidates-list'])
      
      // Optimistically update kanban data
      if (previousKanbanData) {
        queryClient.setQueryData(['candidates-kanban', ''], {
          ...previousKanbanData,
          data: previousKanbanData.data.map(candidate =>
            candidate.id === candidateId
              ? { ...candidate, stage: newStage }
              : candidate
          )
        })
      }
      
      return { previousKanbanData, previousListData }
    },
    onError: (err, variables, context) => {
      console.error('Failed to update candidate stage:', err)
      
      // Rollback optimistic updates
      if (context?.previousKanbanData) {
        queryClient.setQueryData(['candidates-kanban', ''], context.previousKanbanData)
      }
      if (context?.previousListData) {
        queryClient.setQueryData(['candidates-list'], context.previousListData)
      }
      
      notificationSystem.error(
        `Failed to move ${variables.candidateName} to ${variables.newStage}`,
        { type: 'persistent' }
      )
    },
    onSettled: () => {
      // Refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['candidates-kanban'] })
      queryClient.invalidateQueries({ queryKey: ['candidates-list'] })
    },
  })

  const handleDragStart = (event) => {
    console.log('🚀 Drag started:', event.active.id)
    // Show a simple notification to confirm drag started
    notificationSystem.info('Drag started', { type: 'persistent' })
  }

  const handleDragOver = (event) => {
    const { active, over } = event
    if (over) {
      console.log(`🔄 Dragging ${active.id} over ${over.id}`)
    } else {
      console.log(`🔄 Dragging ${active.id} over nothing`)
    }
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    
    console.log('🎯 Drag ended:', { activeId: active.id, overId: over?.id })
    
    // Clear the drag started notification
    notificationSystem.clear()
    
    if (!over) {
      console.log('❌ No drop target')
      notificationSystem.warning('Drop cancelled - no valid target')
      return
    }
    
    const candidateId = active.id
    const newStage = over.id
    
    // Find the candidate to get current stage
    const allCandidates = Object.values(stageGroups).flat()
    const candidate = allCandidates.find(c => c.id === candidateId)
    
    console.log('👤 Found candidate:', candidate?.name, 'current stage:', candidate?.stage)
    console.log('📊 Available stages:', Object.keys(stageGroups))
    console.log('🎯 Target stage:', newStage)
    
    if (!candidate) {
      console.error('❌ Candidate not found:', candidateId)
      notificationSystem.error('Failed to move candidate: Candidate not found')
      return
    }
    
    if (candidate.stage !== newStage) {
      console.log(`✅ Moving ${candidate.name} from ${candidate.stage} to ${newStage}`)
      notificationSystem.info(`Moving ${candidate.name} to ${newStage}...`)
      updateStageMutation.mutate({ 
        candidateId, 
        newStage,
        oldStage: candidate.stage,
        candidateName: candidate.name
      })
    } else {
      console.log('ℹ️ Candidate already in target stage')
      notificationSystem.info('Candidate is already in this stage')
    }
  }

  // Filter stages based on active filter
  const visibleStages = activeFilter ? stages.filter(stage => stage.id === activeFilter) : stages
  
  return (
    <div className="space-y-4">
      {activeFilter && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              Showing only <strong>{visibleStages[0]?.title}</strong> stage. Clear the filter to enable drag & drop between stages.
            </p>
          </div>
        </div>
      )}
      
      <DndContext
        sensors={sensors}
        collisionDetection={customCollisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {activeFilter ? (
          // Single column view when filtering
          <div className="max-w-md mx-auto">
            {visibleStages.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                candidates={stageGroups[stage.id] || []}
                isFiltered={true}
                isDragDisabled={true}
              />
            ))}
          </div>
        ) : (
          // Full board view when not filtering
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {stages.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                candidates={stageGroups[stage.id] || []}
                isFiltered={false}
                isDragDisabled={false}
              />
            ))}
          </div>
        )}
      </DndContext>
    </div>
  )
}