import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import CandidateCard from './CandidateCard'

export default function KanbanColumn({ stage, candidates, isFiltered = false, isDragDisabled = false }) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })

  console.log(`Column ${stage.id}: isOver=${isOver}, candidates=${candidates.length}, isDragDisabled=${isDragDisabled}`)
  
  // Test if the drop zone is properly set up
  React.useEffect(() => {
    console.log(`Drop zone registered for stage: ${stage.id}`)
  }, [])



  return (
    <div
      ref={setNodeRef}
      className={`${stage.color} border-2 border-dashed rounded-2xl p-5 min-h-96 transition-all duration-200 ${
        isOver ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/30 transform scale-102 shadow-xl ring-2 ring-blue-200 dark:ring-blue-800' : 'border-gray-300 dark:border-gray-600'
      }`}
      style={{ minHeight: '400px' }}
      data-stage-id={stage.id}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <span className="text-xl">{stage.icon}</span>
          <h3 className={`font-semibold ${stage.accent}`}>{stage.title}</h3>
        </div>
        <span className={`${stage.accent} bg-white/80 dark:bg-dark-700/80 backdrop-blur-sm text-xs px-3 py-1 rounded-full font-medium shadow-sm`}>
          {candidates.length}
        </span>
      </div>
      
      <SortableContext items={candidates.map(c => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {candidates.map((candidate) => (
            <CandidateCard 
              key={candidate.id} 
              candidate={candidate} 
              isDragDisabled={isDragDisabled}
            />
          ))}
        </div>
      </SortableContext>
      
      {candidates.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-3 opacity-50">{stage.icon}</div>
          <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
            {isFiltered ? 'No candidates in this stage' : 'No candidates yet'}
          </div>
          <div className="text-gray-400 dark:text-gray-500 text-xs mt-1">
            {isFiltered ? 'Try changing the filter' : 'Drag candidates here'}
          </div>
        </div>
      )}
    </div>
  )
}