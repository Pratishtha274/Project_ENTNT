import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUIStore = create(
  persist(
    (set) => ({
      // Modal states
      isJobModalOpen: false,
      isCandidateModalOpen: false,
      isAssessmentModalOpen: false,
      
      // Filter states
      jobFilters: { search: '', status: '' },
      candidateFilters: { search: '', stage: '' },
      
      // Actions
      openJobModal: () => set({ isJobModalOpen: true }),
      closeJobModal: () => set({ isJobModalOpen: false }),
      openCandidateModal: () => set({ isCandidateModalOpen: true }),
      closeCandidateModal: () => set({ isCandidateModalOpen: false }),
      openAssessmentModal: () => set({ isAssessmentModalOpen: true }),
      closeAssessmentModal: () => set({ isAssessmentModalOpen: false }),
      
      setJobFilters: (filters) => set((state) => ({ 
        jobFilters: { ...state.jobFilters, ...filters } 
      })),
      setCandidateFilters: (filters) => set((state) => ({ 
        candidateFilters: { ...state.candidateFilters, ...filters } 
      })),
    }),
    {
      name: 'talentflow-ui-store',
    }
  )
)