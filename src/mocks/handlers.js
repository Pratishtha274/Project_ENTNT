import { http, HttpResponse, delay } from 'msw'
import { persistenceManager } from '../lib/persistence'

const LAT_MIN = 200, LAT_MAX = 1200
const randLatency = () => Math.floor(Math.random()*(LAT_MAX-LAT_MIN))+LAT_MIN
const maybeError = () => Math.random() < 0.08 // ~8% error on writes

// Initialize persistence on first load
let persistenceInitialized = false
const ensurePersistence = async () => {
  if (!persistenceInitialized) {
    await persistenceManager.initialize()
    persistenceInitialized = true
  }
}

export const handlers = [
  // Jobs
  http.get('/jobs', async ({ request }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const url = new URL(request.url)
    const search = url.searchParams.get('search') || ''
    const status = url.searchParams.get('status') || ''
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = Number(url.searchParams.get('pageSize') || 10)
    const sort = url.searchParams.get('sort') || 'order:asc'
    
    // Load from IndexedDB
    const allJobs = await persistenceManager.loadAll('jobs')
    
    let filtered = allJobs.filter(j =>
      j.title.toLowerCase().includes(search.toLowerCase()) &&
      (status ? j.status === status : true)
    )
    
    const [field, dir] = sort.split(':')
    filtered.sort((a, b) => {
      const aVal = a[field] || 0
      const bVal = b[field] || 0
      return (aVal - bVal) * (dir === 'desc' ? -1 : 1)
    })
    
    const start = (page - 1) * pageSize
    const end = start + pageSize
    
    return HttpResponse.json({ 
      data: filtered.slice(start, end), 
      total: filtered.length 
    })
  }),

  http.post('/jobs', async ({ request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const allJobs = await persistenceManager.loadAll('jobs')
    const maxOrder = Math.max(...allJobs.map(j => j.order || 0), -1)
    
    const job = {
      id: crypto.randomUUID(),
      title: body.title,
      slug: body.slug,
      status: body.status || "active",
      tags: body.tags ?? [],
      order: maxOrder + 1,
      description: body.description || '',
      requirements: body.requirements || [],
      location: body.location || 'Remote',
      salary: body.salary || { min: 80000, max: 120000, currency: 'USD' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'user',
      analytics: {
        views: 0,
        applications: 0,
        conversionRate: 0
      }
    }
    
    // Write to IndexedDB
    await persistenceManager.set('jobs', job.id, job)
    
    return HttpResponse.json(job, { status: 201 })
  }),

  http.patch('/jobs/:id', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const existingJob = await persistenceManager.get('jobs', params.id)
    
    if (!existingJob) {
      return new HttpResponse(null, { status: 404 })
    }
    
    const updatedJob = { 
      ...existingJob, 
      ...body,
      updatedAt: new Date().toISOString()
    }
    
    // Write to IndexedDB
    await persistenceManager.set('jobs', params.id, updatedJob)
    
    return HttpResponse.json(updatedJob)
  }),

  http.get('/jobs/:id', async ({ params }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const job = await persistenceManager.get('jobs', params.id)
    if (!job) {
      return new HttpResponse(null, { status: 404 })
    }
    
    return HttpResponse.json(job)
  }),

  http.patch('/jobs/:id/reorder', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const { fromOrder, toOrder } = await request.json()
    const allJobs = await persistenceManager.loadAll('jobs')
    
    const targetJob = allJobs.find(j => j.id === params.id)
    if (!targetJob) {
      return new HttpResponse(null, { status: 404 })
    }
    
    // Update orders
    for (const job of allJobs) {
      if (job.order === toOrder && job.id !== params.id) {
        job.order = fromOrder
        await persistenceManager.set('jobs', job.id, job)
      }
    }
    
    targetJob.order = toOrder
    await persistenceManager.set('jobs', params.id, targetJob)
    
    return HttpResponse.json({ fromOrder, toOrder })
  }),
  
  // Candidates
  http.get('/candidates', async ({ request }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const url = new URL(request.url)
    const search = (url.searchParams.get('search') || '').toLowerCase()
    const stage = url.searchParams.get('stage') || ''
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = 50
    
    // Load from IndexedDB
    const allCandidates = await persistenceManager.loadAll('candidates')
    
    let filtered = allCandidates.filter(c =>
      (c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search)) &&
      (stage ? c.stage === stage : true)
    )
    
    // Sort by most recent first
    filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    
    const start = (page - 1) * pageSize
    const end = start + pageSize
    
    return HttpResponse.json({ 
      data: filtered.slice(start, end), 
      total: filtered.length 
    })
  }),

  http.post('/candidates', async ({ request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const now = new Date().toISOString()
    
    const candidate = {
      id: crypto.randomUUID(),
      name: body.name,
      email: body.email,
      stage: body.stage ?? "applied",
      jobId: body.jobId || null,
      phone: body.phone || '',
      skills: body.skills || [],
      experience: body.experience || 0,
      source: body.source || 'Manual Entry',
      notes: [],
      timeline: [
        {
          id: crypto.randomUUID(),
          event: 'created',
          timestamp: now,
          description: 'Candidate profile created',
          userId: 'user'
        }
      ],
      assessmentResults: [],
      createdAt: now,
      updatedAt: now,
      lastActivity: now
    }
    
    // Write to IndexedDB
    await persistenceManager.set('candidates', candidate.id, candidate)
    
    return HttpResponse.json(candidate, { status: 201 })
  }),

  http.patch('/candidates/:id', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const existingCandidate = await persistenceManager.get('candidates', params.id)
    
    if (!existingCandidate) {
      return new HttpResponse(null, { status: 404 })
    }
    
    const now = new Date().toISOString()
    const updatedCandidate = { 
      ...existingCandidate, 
      ...body,
      updatedAt: now,
      lastActivity: now
    }
    
    // Add timeline entry for stage changes
    if (body.stage && body.stage !== existingCandidate.stage) {
      updatedCandidate.timeline = [
        ...existingCandidate.timeline,
        {
          id: crypto.randomUUID(),
          event: 'stage_change',
          timestamp: now,
          description: `Moved from ${existingCandidate.stage} to ${body.stage}`,
          userId: 'user'
        }
      ]
    }
    
    // Write to IndexedDB
    await persistenceManager.set('candidates', params.id, updatedCandidate)
    
    return HttpResponse.json(updatedCandidate)
  }),

  http.get('/candidates/:id', async ({ params }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const candidate = await persistenceManager.get('candidates', params.id)
    if (!candidate) {
      return new HttpResponse(null, { status: 404 })
    }
    
    return HttpResponse.json(candidate)
  }),

  http.get('/candidates/:id/timeline', async ({ params }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const candidate = await persistenceManager.get('candidates', params.id)
    if (!candidate) {
      return new HttpResponse(null, { status: 404 })
    }
    
    return HttpResponse.json(candidate.timeline || [])
  }),

  http.post('/candidates/:id/notes', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const candidate = await persistenceManager.get('candidates', params.id)
    
    if (!candidate) {
      return new HttpResponse(null, { status: 404 })
    }
    
    const note = {
      id: crypto.randomUUID(),
      ...body,
      timestamp: new Date().toISOString()
    }
    
    const updatedCandidate = {
      ...candidate,
      notes: [...(candidate.notes || []), note],
      updatedAt: new Date().toISOString()
    }
    
    await persistenceManager.set('candidates', params.id, updatedCandidate)
    
    return HttpResponse.json(note, { status: 201 })
  }),
  
  // Assessments
  http.get('/assessments/:jobId', async ({ params }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const assessment = await persistenceManager.get('assessments', params.jobId)
    return HttpResponse.json(assessment || { sections: [] })
  }),

  http.put('/assessments/:jobId', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    if (maybeError()) return new HttpResponse(null, { status: 500 })
    
    const body = await request.json()
    const now = new Date().toISOString()
    
    const assessment = {
      ...body,
      jobId: params.jobId,
      updatedAt: now
    }
    
    // Write to IndexedDB
    await persistenceManager.set('assessments', params.jobId, assessment)
    
    return HttpResponse.json(assessment)
  }),

  http.post('/assessments/:jobId/submit', async ({ params, request }) => {
    await ensurePersistence()
    await delay(randLatency())
    
    const body = await request.json()
    
    // Store submission result (could be expanded to store in candidates)
    const result = {
      jobId: params.jobId,
      submittedAt: new Date().toISOString(),
      answers: body.answers || {},
      score: body.score || 0
    }
    
    return HttpResponse.json({ ok: true, result })
  }),

  // Utility endpoints for development
  http.post('/dev/reset-database', async () => {
    await ensurePersistence()
    await delay(500)
    
    await persistenceManager.resetDatabase()
    
    return HttpResponse.json({ message: 'Database reset successfully' })
  }),

  http.get('/dev/database-stats', async () => {
    await ensurePersistence()
    await delay(200)
    
    const jobs = await persistenceManager.loadAll('jobs')
    const candidates = await persistenceManager.loadAll('candidates')
    const assessments = await persistenceManager.loadAll('assessments')
    
    return HttpResponse.json({
      jobs: jobs.length,
      candidates: candidates.length,
      assessments: Object.keys(assessments).length,
      lastUpdate: new Date().toISOString()
    })
  })
]