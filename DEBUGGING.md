# How to Check Your TalentFlow Data

## 🔍 Method 1: Browser Developer Tools (Recommended)

### Step 1: Open Developer Tools
- **Chrome/Edge**: Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Firefox**: Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Safari**: Press `Cmd+Option+I` (Mac) - you may need to enable Developer menu first

### Step 2: Check IndexedDB Storage
1. Go to **Application** tab (Chrome/Edge) or **Storage** tab (Firefox)
2. Look for **IndexedDB** in the left sidebar
3. Expand **TalentFlow** database
4. You should see these stores:
   - `jobs` - Should contain 25 job records
   - `candidates` - Should contain 1000 candidate records  
   - `assessments` - Should contain 10 assessment records
   - `metadata` - Contains initialization flag

### Step 3: Inspect the Data
- Click on any store (e.g., `jobs`)
- You'll see all your data with IDs and content
- Each record should have fields like `id`, `title`, `createdAt`, etc.

## 🖥️ Method 2: Console Logs

### Step 1: Open Console
- In Developer Tools, go to **Console** tab

### Step 2: Look for These Messages
```
🔧 MSW enabled in production mode
🗄️ Initializing persistence...
🔧 Initializing persistence manager...
🚀 First time setup - generating seed data...
✅ Seed data stored in IndexedDB
📊 Loaded: 25 jobs, 1000 candidates, 10 assessments
🎯 Data loaded: 25 jobs, 1000 candidates
✅ Persistence manager initialized successfully
```

### Step 3: Manual Data Check
You can also run these commands in the console:
```javascript
// Check if persistence manager is available
window.persistenceManager = (await import('./src/lib/persistence.js')).persistenceManager

// Load all jobs
const jobs = await window.persistenceManager.loadAll('jobs')
console.log('Jobs:', jobs.length, jobs)

// Load all candidates  
const candidates = await window.persistenceManager.loadAll('candidates')
console.log('Candidates:', candidates.length, candidates)

// Load all assessments
const assessments = await window.persistenceManager.loadAll('assessments')
console.log('Assessments:', assessments.length, assessments)
```

## 🎛️ Method 3: Data Debug Panel

### Step 1: Look for Debug Panel
- Bottom-left corner of your app
- Purple button labeled "📊 Data Debug"

### Step 2: Click to Open
- Shows real-time data counts
- Updates every 2 seconds
- Has a "Reset & Reseed Data" button

### Step 3: Verify Numbers
You should see:
- Jobs: 25
- Candidates: 1000  
- Assessments: 10
- Initialized: ✅

## 🚨 Method 4: Network Tab (What You WON'T See)

### Important: No Network Requests!
- Go to **Network** tab in Developer Tools
- Refresh the page
- You should see NO API calls to `/jobs`, `/candidates`, etc.
- This is CORRECT! MSW intercepts them before they reach the network
- All data operations happen locally in your browser

## ✅ Method 5: App Functionality Test

### Test 1: Jobs Page
- Go to Jobs page
- Should see 25 jobs listed
- Try creating a new job
- Should appear immediately

### Test 2: Candidates Page  
- Go to Candidates page
- Should see candidates listed (paginated)
- Try switching to Kanban view
- Should see candidates in different stages

### Test 3: Assessments Page
- Go to Assessments page
- Select a job from dropdown
- Should see assessment sections
- Try "Take Assessment" mode

## 🔧 Troubleshooting

### If You See No Data:
1. Check console for error messages
2. Look for the Data Verification popup
3. Try the "Reset & Reseed Data" button
4. Clear browser cache and reload

### If Data Seems Missing:
1. Check if you're in the right domain (localhost vs production)
2. Verify you're not in incognito mode
3. Check if browser storage is disabled
4. Try a different browser

### If You Want Fresh Data:
1. Use the Dev Panel "Reset Database" button
2. Or clear IndexedDB manually in Developer Tools
3. Refresh the page to regenerate seed data

## 🎯 Expected Data Counts

- **Jobs**: 25 (mixed active/draft/closed)
- **Candidates**: 1000 (distributed across all stages)
- **Assessments**: 10 (for the first 10 jobs)
- **Each Assessment**: 3 sections with 4-6 questions each

## 🔒 Data Persistence Verification

### Test Persistence:
1. Create a new job or candidate
2. Close the browser completely
3. Reopen and navigate back
4. Your new data should still be there
5. Original seed data should also remain

This proves your data persists across sessions!