import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export default function CandidateCard({ candidate, isDragDisabled = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: candidate.id,
    disabled: isDragDisabled
  })

  console.log(`Card ${candidate.name}: isDragging=${isDragging}, isDragDisabled=${isDragDisabled}`)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isDragDisabled ? {} : attributes)}
      {...(isDragDisabled ? {} : listeners)}
      className={`bg-white/90 dark:bg-dark-700/90 backdrop-blur-sm p-4 rounded-xl shadow-md border border-white/50 dark:border-dark-600/50 transition-all duration-200 ${
        isDragDisabled 
          ? 'cursor-default hover:shadow-lg hover:bg-white dark:hover:bg-dark-600' 
          : `cursor-grab active:cursor-grabbing hover:shadow-lg hover:bg-white dark:hover:bg-dark-600 ${!isDragging ? 'hover:scale-105' : ''}`
      } ${isDragging ? 'z-50 rotate-3 scale-105' : ''}`}
      onMouseDown={() => !isDragDisabled && console.log('Mouse down on card:', candidate.name)}
    >
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {candidate.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">{candidate.name}</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{candidate.email}</p>
          </div>
        </div>
        
        {candidate.skills && candidate.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {candidate.skills.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-full text-xs font-medium"
              >
                {skill}
              </span>
            ))}
            {candidate.skills.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                +{candidate.skills.length - 3}
              </span>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500 dark:text-gray-400">
            {candidate.experience ? `${candidate.experience} years exp` : 'Experience not specified'}
          </span>
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        </div>
      </div>
    </div>
  )
}