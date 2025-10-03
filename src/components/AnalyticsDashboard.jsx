import { useState, useEffect } from 'react'
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { persistenceManager } from '../lib/persistence'

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState('7d')

  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics', timeRange],
    queryFn: async () => {
      // Load data from IndexedDB
      const jobs = await persistenceManager.loadAll('jobs')
      const candidates = await persistenceManager.loadAll('candidates')
      
      return generateAnalytics(jobs, candidates, timeRange)
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  if (isLoading || !analyticsData) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-dark-800 rounded-xl p-6 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-dark-600 rounded w-1/2 mb-4"></div>
            <div className="h-32 bg-gray-200 dark:bg-dark-600 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics Dashboard</h2>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="bg-white dark:bg-dark-700 border border-gray-300 dark:border-dark-600 rounded-lg px-3 py-2 text-gray-900 dark:text-gray-100"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {analyticsData.kpis.map((kpi, index) => (
          <KPICard key={index} {...kpi} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hiring Funnel */}
        <ChartCard title="Hiring Funnel" subtitle="Candidate progression through stages">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.hiringFunnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="stage" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }} 
              />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Applications Over Time */}
        <ChartCard title="Applications Trend" subtitle="Daily application volume">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analyticsData.applicationsTrend}>
              <defs>
                <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="applications" 
                stroke="#10B981" 
                fillOpacity={1} 
                fill="url(#colorApplications)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Job Status Distribution */}
        <ChartCard title="Job Status Distribution" subtitle="Current job posting status">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.jobStatusDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {analyticsData.jobStatusDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }} 
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Source Effectiveness */}
        <ChartCard title="Application Sources" subtitle="Where candidates are coming from">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.sourceEffectiveness} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis type="number" stroke="#6B7280" />
              <YAxis dataKey="source" type="category" stroke="#6B7280" width={80} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }} 
              />
              <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}

function KPICard({ title, value, change, trend, icon, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500'
  }

  return (
    <div className="bg-white dark:bg-dark-800 rounded-xl p-6 border border-gray-200 dark:border-dark-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
          <span className="text-white text-xl">{icon}</span>
        </div>
      </div>
      
      {change && (
        <div className="flex items-center mt-4">
          <span className={`text-sm font-medium ${
            trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {trend === 'up' ? '↗' : '↘'} {change}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">vs last period</span>
        </div>
      )}
    </div>
  )
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white dark:bg-dark-800 rounded-xl p-6 border border-gray-200 dark:border-dark-700">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

function generateAnalytics(jobs, candidates, timeRange) {
  // Generate realistic analytics data
  const now = new Date()
  const daysBack = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90

  // KPIs
  const kpis = [
    {
      title: 'Total Applications',
      value: candidates.length.toLocaleString(),
      change: '+12%',
      trend: 'up',
      icon: '👥',
      color: 'blue'
    },
    {
      title: 'Active Jobs',
      value: jobs.filter(j => j.status === 'active').length,
      change: '+3',
      trend: 'up',
      icon: '💼',
      color: 'green'
    },
    {
      title: 'Avg. Time to Hire',
      value: '14 days',
      change: '-2 days',
      trend: 'up',
      icon: '⏱️',
      color: 'purple'
    },
    {
      title: 'Conversion Rate',
      value: '23%',
      change: '+5%',
      trend: 'up',
      icon: '📈',
      color: 'orange'
    }
  ]

  // Hiring Funnel
  const stages = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected']
  const hiringFunnel = stages.map(stage => ({
    stage: stage.charAt(0).toUpperCase() + stage.slice(1),
    count: candidates.filter(c => c.stage === stage).length
  }))

  // Applications Trend
  const applicationsTrend = Array.from({ length: daysBack }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (daysBack - 1 - i))
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      applications: Math.floor(Math.random() * 20) + 5
    }
  })

  // Job Status Distribution
  const statusCounts = jobs.reduce((acc, job) => {
    acc[job.status] = (acc[job.status] || 0) + 1
    return acc
  }, {})

  const jobStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
    color: status === 'active' ? '#10B981' : status === 'draft' ? '#F59E0B' : '#EF4444'
  }))

  // Source Effectiveness
  const sources = ['LinkedIn', 'Indeed', 'Company Website', 'Referral', 'Recruiter', 'Job Fair']
  const sourceEffectiveness = sources.map(source => ({
    source,
    count: candidates.filter(c => c.source === source).length
  })).sort((a, b) => b.count - a.count)

  return {
    kpis,
    hiringFunnel,
    applicationsTrend,
    jobStatusDistribution,
    sourceEffectiveness
  }
}