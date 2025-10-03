import localforage from 'localforage'
import { generateAllSeedData } from './seedData'

// Configure localforage for IndexedDB persistence
localforage.config({
  driver: localforage.INDEXEDDB,
  name: 'TalentFlow',
  version: 1.0,
  storeName: 'talentflow_data',
})

class PersistenceManager {
  constructor() {
    this.stores = {
      jobs: localforage.createInstance({ name: 'TalentFlow', storeName: 'jobs' }),
      candidates: localforage.createInstance({ name: 'TalentFlow', storeName: 'candidates' }),
      assessments: localforage.createInstance({ name: 'TalentFlow', storeName: 'assessments' }),
      metadata: localforage.createInstance({ name: 'TalentFlow', storeName: 'metadata' })
    }
    this.initialized = false
  }

  async initialize() {
    if (this.initialized) return

    try {
      console.log('🔧 Initializing persistence manager...')
      
      // Check if we have existing data
      const hasData = await this.stores.metadata.getItem('initialized')
      
      if (!hasData) {
        console.log('🚀 First time setup - generating seed data...')
        await this.seedDatabase()
      } else {
        console.log('📦 Loading existing data from IndexedDB...')
        // Verify data integrity
        const jobs = await this.loadAll('jobs')
        const candidates = await this.loadAll('candidates')
        const assessments = await this.loadAll('assessments')
        console.log(`📊 Loaded: ${jobs.length} jobs, ${candidates.length} candidates, ${assessments.length} assessments`)
        
        // If no data despite being marked as initialized, reseed
        if (jobs.length === 0 && candidates.length === 0) {
          console.log('⚠️ No data found despite initialization flag, reseeding...')
          await this.seedDatabase()
        }
      }
      
      this.initialized = true
      console.log('✅ Persistence manager initialized successfully')
    } catch (error) {
      console.error('❌ Failed to initialize persistence:', error)
      // Fallback to seeding if there's an error
      try {
        await this.seedDatabase()
        this.initialized = true
      } catch (seedError) {
        console.error('❌ Failed to seed database:', seedError)
      }
    }
  }

  async seedDatabase() {
    try {
      const seedData = generateAllSeedData()
      
      // Clear existing data
      await Promise.all([
        this.stores.jobs.clear(),
        this.stores.candidates.clear(),
        this.stores.assessments.clear()
      ])
      
      // Store jobs
      for (const job of seedData.jobs) {
        await this.stores.jobs.setItem(job.id, job)
      }
      
      // Store candidates
      for (const candidate of seedData.candidates) {
        await this.stores.candidates.setItem(candidate.id, candidate)
      }
      
      // Store assessments
      for (const [jobId, assessment] of Object.entries(seedData.assessments)) {
        await this.stores.assessments.setItem(jobId, assessment)
      }
      
      // Mark as initialized
      await this.stores.metadata.setItem('initialized', true)
      await this.stores.metadata.setItem('lastSeeded', new Date().toISOString())
      
      console.log('✅ Seed data stored in IndexedDB')
    } catch (error) {
      console.error('Failed to seed database:', error)
    }
  }

  async get(store, key) {
    try {
      if (!this.stores[store]) {
        throw new Error(`Unknown store: ${store}`)
      }
      return await this.stores[store].getItem(key)
    } catch (error) {
      console.error(`Storage get error for ${store}:${key}:`, error)
      return null
    }
  }

  async set(store, key, value) {
    try {
      if (!this.stores[store]) {
        throw new Error(`Unknown store: ${store}`)
      }
      
      // Add timestamps
      const dataWithTimestamps = {
        ...value,
        updatedAt: new Date().toISOString()
      }
      
      return await this.stores[store].setItem(key, dataWithTimestamps)
    } catch (error) {
      console.error(`Storage set error for ${store}:${key}:`, error)
      return null
    }
  }

  async remove(store, key) {
    try {
      if (!this.stores[store]) {
        throw new Error(`Unknown store: ${store}`)
      }
      return await this.stores[store].removeItem(key)
    } catch (error) {
      console.error(`Storage remove error for ${store}:${key}:`, error)
      return null
    }
  }

  async loadAll(store) {
    try {
      if (!this.stores[store]) {
        throw new Error(`Unknown store: ${store}`)
      }
      
      const items = []
      await this.stores[store].iterate((value, key) => {
        items.push(value)
      })
      
      return items
    } catch (error) {
      console.error(`Storage loadAll error for ${store}:`, error)
      return []
    }
  }

  async clear(store) {
    try {
      if (!this.stores[store]) {
        throw new Error(`Unknown store: ${store}`)
      }
      return await this.stores[store].clear()
    } catch (error) {
      console.error(`Storage clear error for ${store}:`, error)
      return null
    }
  }

  async export(store, format = 'json') {
    try {
      const data = await this.loadAll(store)
      
      if (format === 'json') {
        return JSON.stringify(data, null, 2)
      } else if (format === 'csv') {
        // Basic CSV export - can be enhanced
        if (data.length === 0) return ''
        
        const headers = Object.keys(data[0]).join(',')
        const rows = data.map(item => 
          Object.values(item).map(val => 
            typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
          ).join(',')
        )
        
        return [headers, ...rows].join('\n')
      }
      
      return data
    } catch (error) {
      console.error(`Export error for ${store}:`, error)
      return null
    }
  }

  async import(store, data, options = {}) {
    try {
      const { validate = true, overwrite = false } = options
      const results = { success: 0, errors: [] }
      
      if (!overwrite) {
        // Check for existing keys
        const existingKeys = []
        await this.stores[store].iterate((value, key) => {
          existingKeys.push(key)
        })
        
        data = data.filter(item => !existingKeys.includes(item.id))
      }
      
      for (const item of data) {
        try {
          if (validate && !item.id) {
            results.errors.push({ item, error: 'Missing ID' })
            continue
          }
          
          await this.set(store, item.id, item)
          results.success++
        } catch (error) {
          results.errors.push({ item, error: error.message })
        }
      }
      
      return results
    } catch (error) {
      console.error(`Import error for ${store}:`, error)
      return { success: 0, errors: [{ error: error.message }] }
    }
  }

  // Reset database (useful for development)
  async resetDatabase() {
    try {
      await Promise.all([
        this.stores.jobs.clear(),
        this.stores.candidates.clear(),
        this.stores.assessments.clear(),
        this.stores.metadata.clear()
      ])
      
      console.log('🗑️ Database cleared')
      await this.seedDatabase()
      console.log('🌱 Database reseeded')
    } catch (error) {
      console.error('Failed to reset database:', error)
    }
  }
}

// Create singleton instance
export const persistenceManager = new PersistenceManager()

// Legacy storage interface for backward compatibility
export const storage = {
  async get(key) {
    return await persistenceManager.get('metadata', key)
  },
  async set(key, value) {
    return await persistenceManager.set('metadata', key, value)
  },
  async remove(key) {
    return await persistenceManager.remove('metadata', key)
  },
  async clear() {
    return await persistenceManager.clear('metadata')
  }
}

export default storage