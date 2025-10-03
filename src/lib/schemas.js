import { z } from 'zod'

export const jobSchema = z.object({
  title: z.string().min(1, 'Job title is required').max(100, 'Title too long'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Invalid slug format'),
  status: z.enum(['draft', 'active', 'closed']).default('draft'),
  tags: z.array(z.string()).default([]),
})

export const candidateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  stage: z.enum(['applied', 'screen', 'tech', 'offer', 'hired', 'rejected']).default('applied'),
})

export const assessmentSectionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Section title is required'),
  questions: z.array(z.object({
    id: z.string(),
    type: z.enum(['short-text', 'long-text', 'single-choice', 'multiple-choice', 'numeric', 'rating', 'file-upload']),
    question: z.string().min(1, 'Question is required'),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
  })),
})

export const assessmentSchema = z.object({
  jobId: z.string(),
  sections: z.array(assessmentSectionSchema),
})