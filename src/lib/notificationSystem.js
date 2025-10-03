import { nanoid } from 'nanoid'

class NotificationSystem {
  constructor() {
    this.notifications = []
    this.listeners = []
    this.maxNotifications = 5
    this.autoHideDelay = 5000
  }

  subscribe(callback) {
    this.listeners.push(callback)
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback)
    }
  }

  notify() {
    this.listeners.forEach(callback => callback(this.notifications))
  }

  add(notification) {
    const id = nanoid()
    const newNotification = {
      id,
      timestamp: Date.now(),
      read: false,
      ...notification
    }

    // Add to beginning of array
    this.notifications.unshift(newNotification)

    // Keep only max notifications
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications)
    }

    this.notify()

    // Auto-hide after delay
    if (notification.type !== 'persistent') {
      setTimeout(() => {
        this.remove(id)
      }, this.autoHideDelay)
    }

    return id
  }

  remove(id) {
    this.notifications = this.notifications.filter(n => n.id !== id)
    this.notify()
  }

  markAsRead(id) {
    const notification = this.notifications.find(n => n.id === id)
    if (notification) {
      notification.read = true
      this.notify()
    }
  }

  clear() {
    this.notifications = []
    this.notify()
  }

  // Smart notification methods
  success(message, options = {}) {
    return this.add({
      type: 'success',
      title: 'Success',
      message,
      icon: '✅',
      ...options
    })
  }

  error(message, options = {}) {
    return this.add({
      type: 'error',
      title: 'Error',
      message,
      icon: '❌',
      ...options
    })
  }

  info(message, options = {}) {
    return this.add({
      type: 'info',
      title: 'Info',
      message,
      icon: 'ℹ️',
      ...options
    })
  }

  warning(message, options = {}) {
    return this.add({
      type: 'warning',
      title: 'Warning',
      message,
      icon: '⚠️',
      ...options
    })
  }

  // Smart contextual notifications
  candidateStageChange(candidateName, fromStage, toStage) {
    const stageEmojis = {
      applied: '📝',
      screen: '🔍',
      tech: '💬',
      offer: '📋',
      hired: '🎉',
      rejected: '❌'
    }

    const stageNames = {
      applied: 'Applied',
      screen: 'Screen',
      tech: 'Tech',
      offer: 'Offer',
      hired: 'Hired',
      rejected: 'Rejected'
    }

    return this.add({
      type: toStage === 'hired' ? 'success' : toStage === 'rejected' ? 'warning' : 'info',
      title: 'Candidate Update',
      message: `${candidateName} moved from ${stageNames[fromStage] || fromStage} to ${stageNames[toStage] || toStage}`,
      icon: stageEmojis[toStage] || '📋',
      action: {
        label: 'View Profile',
        onClick: () => {
          // In a real app, this would navigate to the candidate
          window.location.hash = '#candidates'
        }
      }
    })
  }

  newApplication(candidateName, jobTitle) {
    return this.add({
      type: 'success',
      title: 'New Application',
      message: `${candidateName} applied for ${jobTitle}`,
      icon: '🎯',
      action: {
        label: 'Review',
        onClick: () => console.log('Navigate to application')
      }
    })
  }

  assessmentCompleted(candidateName, score) {
    const icon = score >= 80 ? '🌟' : score >= 60 ? '👍' : '📊'
    return this.add({
      type: 'info',
      title: 'Assessment Complete',
      message: `${candidateName} scored ${score}% on assessment`,
      icon,
      action: {
        label: 'View Results',
        onClick: () => console.log('Navigate to assessment')
      }
    })
  }

  bulkOperationComplete(operation, count, success) {
    return this.add({
      type: success ? 'success' : 'warning',
      title: 'Bulk Operation Complete',
      message: `${operation} completed for ${count} items`,
      icon: success ? '✅' : '⚠️'
    })
  }
}

export const notificationSystem = new NotificationSystem()

// Demo notifications for development
if (import.meta.env.MODE === 'development') {
  // Simulate some notifications after a delay
  setTimeout(() => {
    notificationSystem.newApplication('Alice Johnson', 'Senior Frontend Developer')
  }, 2000)

  setTimeout(() => {
    notificationSystem.candidateStageChange('Bob Smith', 'applied', 'interview')
  }, 4000)

  setTimeout(() => {
    notificationSystem.assessmentCompleted('Carol Davis', 85)
  }, 6000)
}