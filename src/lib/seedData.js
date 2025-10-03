import { nanoid } from 'nanoid'

// Job titles and related data
const jobTitles = [
  'Senior Frontend Developer', 'Backend Engineer', 'Full Stack Developer', 'DevOps Engineer',
  'Product Manager', 'UX Designer', 'Data Scientist', 'Mobile Developer',
  'QA Engineer', 'Security Engineer', 'Cloud Architect', 'Technical Writer',
  'Scrum Master', 'Business Analyst', 'UI Designer', 'Machine Learning Engineer',
  'Site Reliability Engineer', 'Database Administrator', 'Solutions Architect', 'Platform Engineer',
  'Growth Hacker', 'Customer Success Manager', 'Sales Engineer', 'Marketing Manager',
  'HR Generalist'
]

const techStacks = [
  ['React', 'TypeScript', 'Next.js'], ['Node.js', 'PostgreSQL', 'API'], ['React', 'Node.js', 'MongoDB'],
  ['AWS', 'Docker', 'Kubernetes'], ['Strategy', 'Analytics', 'Agile'], ['Figma', 'User Research', 'Prototyping'],
  ['Python', 'TensorFlow', 'SQL'], ['React Native', 'Swift', 'Kotlin'], ['Selenium', 'Jest', 'Cypress'],
  ['Cybersecurity', 'Penetration Testing'], ['AWS', 'Microservices', 'Terraform'], ['Documentation', 'API'],
  ['Agile', 'Scrum', 'Kanban'], ['Requirements', 'Process', 'Analysis'], ['Adobe XD', 'Sketch', 'Figma'],
  ['PyTorch', 'Scikit-learn', 'MLOps'], ['Monitoring', 'Incident Response'], ['MySQL', 'Oracle', 'Performance'],
  ['Enterprise', 'Integration', 'Design Patterns'], ['Infrastructure', 'CI/CD', 'Automation'],
  ['Growth', 'Analytics', 'A/B Testing'], ['Customer Relations', 'Support'], ['Technical Sales', 'Demos'],
  ['Digital Marketing', 'Content', 'SEO'], ['Recruitment', 'Employee Relations']
]

const companies = [
  'TechCorp', 'InnovateLabs', 'DataFlow Inc', 'CloudFirst', 'NextGen Solutions',
  'DigitalEdge', 'SmartSystems', 'FutureTech', 'AgileWorks', 'ScaleUp'
]

const locations = [
  'San Francisco, CA', 'New York, NY', 'Austin, TX', 'Seattle, WA', 'Boston, MA',
  'Denver, CO', 'Chicago, IL', 'Los Angeles, CA', 'Remote', 'Hybrid'
]

// Candidate names and data
const firstNames = [
  'Alex', 'Jordan', 'Taylor', 'Casey', 'Morgan', 'Riley', 'Avery', 'Quinn', 'Sage', 'River',
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'William',
  'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander',
  'Abigail', 'Michael', 'Emily', 'Daniel', 'Elizabeth', 'Matthew', 'Mila', 'Jackson', 'Ella', 'Sebastian',
  'Grace', 'David', 'Victoria', 'Carter', 'Aria', 'Wyatt', 'Scarlett', 'Jayden', 'Chloe', 'John'
]

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
]

const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'company.com', 'tech.io', 'dev.org']

const stages = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected']

const skills = [
  'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'TypeScript', 'AWS', 'Docker',
  'Kubernetes', 'PostgreSQL', 'MongoDB', 'Redis', 'GraphQL', 'REST APIs', 'Git',
  'Agile', 'Scrum', 'TDD', 'CI/CD', 'Microservices', 'Machine Learning', 'Data Analysis',
  'UI/UX Design', 'Product Management', 'Leadership', 'Communication', 'Problem Solving'
]

// Utility functions
const randomChoice = (array) => array[Math.floor(Math.random() * array.length)]
const randomChoices = (array, count) => {
  const shuffled = [...array].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const randomDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))

// Generate jobs
export const generateJobs = () => {
  const jobs = []
  const usedTitles = new Set()
  
  for (let i = 0; i < 25; i++) {
    let title = randomChoice(jobTitles)
    let counter = 1
    const originalTitle = title
    
    // Ensure unique titles
    while (usedTitles.has(title)) {
      title = `${originalTitle} ${counter}`
      counter++
    }
    usedTitles.add(title)
    
    const slug = title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-')
    const status = randomChoice(['active', 'active', 'active', 'draft', 'closed']) // More active jobs
    const tags = randomChoices(techStacks[i % techStacks.length], randomInt(2, 4))
    
    jobs.push({
      id: nanoid(),
      title,
      slug,
      status,
      tags,
      order: i,
      description: `We are looking for a talented ${title} to join our ${randomChoice(companies)} team. This is an exciting opportunity to work with cutting-edge technologies and make a significant impact.`,
      requirements: randomChoices(skills, randomInt(5, 8)),
      location: randomChoice(locations),
      salary: {
        min: randomInt(80, 120) * 1000,
        max: randomInt(130, 200) * 1000,
        currency: 'USD'
      },
      createdAt: randomDate(new Date(2024, 0, 1), new Date()),
      updatedAt: randomDate(new Date(2024, 6, 1), new Date()),
      createdBy: 'system',
      analytics: {
        views: randomInt(50, 500),
        applications: randomInt(10, 100),
        conversionRate: Math.random() * 0.3 + 0.05 // 5-35%
      }
    })
  }
  
  return jobs
}

// Generate candidates
export const generateCandidates = (jobs) => {
  const candidates = []
  
  for (let i = 0; i < 1000; i++) {
    const firstName = randomChoice(firstNames)
    const lastName = randomChoice(lastNames)
    const name = `${firstName} ${lastName}`
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 99)}@${randomChoice(domains)}`
    const stage = randomChoice(stages)
    const jobId = randomChoice(jobs).id
    
    const createdAt = randomDate(new Date(2024, 0, 1), new Date())
    const updatedAt = randomDate(createdAt, new Date())
    
    candidates.push({
      id: nanoid(),
      name,
      email,
      stage,
      jobId,
      phone: `+1-${randomInt(200, 999)}-${randomInt(200, 999)}-${randomInt(1000, 9999)}`,
      skills: randomChoices(skills, randomInt(3, 8)),
      experience: randomInt(0, 15),
      source: randomChoice(['LinkedIn', 'Indeed', 'Company Website', 'Referral', 'Recruiter', 'Job Fair']),
      notes: [],
      timeline: [
        {
          id: nanoid(),
          event: 'created',
          timestamp: createdAt,
          description: 'Candidate profile created',
          userId: 'system'
        },
        {
          id: nanoid(),
          event: 'stage_change',
          timestamp: updatedAt,
          description: `Moved to ${stage} stage`,
          userId: 'system'
        }
      ],
      assessmentResults: [],
      createdAt,
      updatedAt,
      lastActivity: updatedAt
    })
  }
  
  return candidates
}

// Generate assessment questions
const generateQuestions = (sectionType, jobTitle = '') => {
  const questions = []
  
  const questionBank = {
    technical: [
      {
        type: 'single-choice',
        question: 'What is your primary programming language?',
        options: ['JavaScript', 'Python', 'Java', 'C#', 'Go', 'TypeScript', 'Other'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'How would you rate your experience with version control systems?',
        options: ['Beginner (0-1 years)', 'Intermediate (2-4 years)', 'Advanced (5+ years)', 'Expert (10+ years)'],
        required: true
      },
      {
        type: 'multiple-choice',
        question: 'Which development methodologies have you worked with? (Select all that apply)',
        options: ['Agile/Scrum', 'Waterfall', 'Kanban', 'DevOps', 'Lean', 'XP (Extreme Programming)'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'Which database systems have you worked with most?',
        options: ['MySQL/PostgreSQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 'Multiple databases'],
        required: true
      },
      {
        type: 'numeric',
        question: 'How many years of professional development experience do you have?',
        minValue: 0,
        maxValue: 30,
        required: true
      },
      {
        type: 'single-choice',
        question: 'What is your preferred development environment?',
        options: ['VS Code', 'IntelliJ IDEA', 'Vim/Neovim', 'Sublime Text', 'WebStorm', 'Other'],
        required: true
      },
      {
        type: 'short-text',
        question: 'What is your favorite programming framework or library?',
        maxLength: 100,
        required: true
      },
      {
        type: 'single-choice',
        question: 'Which cloud platform do you have the most experience with?',
        options: ['AWS', 'Google Cloud', 'Microsoft Azure', 'DigitalOcean', 'Heroku', 'None'],
        required: true
      },
      {
        type: 'multiple-choice',
        question: 'Which testing approaches do you use? (Select all that apply)',
        options: ['Unit Testing', 'Integration Testing', 'End-to-End Testing', 'Test-Driven Development', 'Manual Testing'],
        required: true
      }
    ],
    behavioral: [
      {
        type: 'long-text',
        question: 'Describe a time when you had to work under a tight deadline. How did you manage it?',
        maxLength: 400,
        required: true
      },
      {
        type: 'single-choice',
        question: 'How comfortable are you with giving and receiving constructive feedback?',
        options: ['Very comfortable', 'Somewhat comfortable', 'Neutral', 'Somewhat uncomfortable', 'Very uncomfortable'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'What motivates you most in your work?',
        options: ['Learning new technologies', 'Solving complex problems', 'Working with great teams', 'Making an impact', 'Career growth'],
        required: true
      },
      {
        type: 'short-text',
        question: 'What is your biggest professional strength?',
        maxLength: 150,
        required: true
      },
      {
        type: 'multiple-choice',
        question: 'What work environments do you thrive in? (Select all that apply)',
        options: ['Remote work', 'Office environment', 'Hybrid', 'Collaborative spaces', 'Quiet focused areas'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'How do you typically handle stress and pressure in the workplace?',
        options: ['Take breaks and prioritize tasks', 'Ask for help from colleagues', 'Work longer hours to catch up', 'Break down problems into smaller parts', 'Communicate with my manager'],
        required: true
      },
      {
        type: 'long-text',
        question: 'Tell us about a time when you had to learn something completely new for a project.',
        maxLength: 400,
        required: true
      }
    ],
    cultural: [
      {
        type: 'single-choice',
        question: 'What type of company culture do you prefer?',
        options: ['Fast-paced startup', 'Established enterprise', 'Creative agency', 'Non-profit', 'Consulting firm'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'How important is work-life balance to you?',
        options: ['Extremely important', 'Very important', 'Moderately important', 'Somewhat important', 'Not very important'],
        required: true
      },
      {
        type: 'multiple-choice',
        question: 'What values are most important to you in a workplace? (Select up to 3)',
        options: ['Innovation', 'Collaboration', 'Diversity & Inclusion', 'Transparency', 'Growth opportunities', 'Social impact'],
        required: true
      },
      {
        type: 'single-choice',
        question: 'How do you prefer to receive recognition for your work?',
        options: ['Public recognition in team meetings', 'Private feedback from manager', 'Monetary rewards/bonuses', 'Career advancement opportunities', 'Flexible work arrangements'],
        required: true
      },
      {
        type: 'short-text',
        question: 'What is one thing you would change about your current/last workplace?',
        maxLength: 150,
        required: true
      },
      {
        type: 'single-choice',
        question: 'How comfortable are you with ambiguity and changing requirements?',
        options: ['Very comfortable - I thrive in uncertainty', 'Comfortable - I can adapt well', 'Neutral - depends on the situation', 'Somewhat uncomfortable - I prefer clear guidelines', 'Very uncomfortable - I need detailed specifications'],
        required: true
      },
      {
        type: 'long-text',
        question: 'What does success look like to you in your career?',
        maxLength: 300,
        required: true
      }
    ]
  }
  
  const sectionQuestions = questionBank[sectionType] || questionBank.technical
  const questionCount = Math.min(randomInt(4, 6), sectionQuestions.length)
  
  // Randomly select questions from the bank
  const selectedQuestions = randomChoices(sectionQuestions, questionCount)
  
  selectedQuestions.forEach((template, index) => {
    questions.push({
      id: nanoid(),
      ...template,
      question: template.question
    })
  })
  
  return questions
}

// Generate assessments
export const generateAssessments = (jobs) => {
  const assessments = {}
  
  // Create assessments for first 10 jobs (some jobs won't have assessments)
  jobs.slice(0, 10).forEach(job => {
    const sections = [
      {
        id: nanoid(),
        title: 'Technical Skills',
        questions: generateQuestions('technical', job.title)
      },
      {
        id: nanoid(),
        title: 'Behavioral Assessment',
        questions: generateQuestions('behavioral', job.title)
      },
      {
        id: nanoid(),
        title: 'Cultural Fit',
        questions: generateQuestions('cultural', job.title)
      }
    ]
    
    assessments[job.id] = {
      jobId: job.id,
      sections,
      scoring: sections.map(section => ({
        sectionId: section.id,
        weight: randomInt(20, 40),
        passingScore: randomInt(60, 80)
      })),
      conditionalLogic: [], // Can be expanded later
      analytics: {
        completionRate: Math.random() * 0.4 + 0.6, // 60-100%
        averageScore: randomInt(65, 85),
        timeToComplete: randomInt(20, 60) // minutes
      },
      settings: {
        timeLimit: randomInt(60, 120), // minutes
        allowRetakes: Math.random() > 0.5,
        randomizeQuestions: Math.random() > 0.3
      },
      createdAt: job.createdAt,
      updatedAt: job.updatedAt
    }
  })
  
  return assessments
}

// Generate all seed data
export const generateAllSeedData = () => {
  console.log('🌱 Generating seed data...')
  
  const jobs = generateJobs()
  const candidates = generateCandidates(jobs)
  const assessments = generateAssessments(jobs)
  
  console.log(`✅ Generated:`)
  console.log(`   📋 ${jobs.length} jobs`)
  console.log(`   👥 ${candidates.length} candidates`) 
  console.log(`   📝 ${Object.keys(assessments).length} assessments`)
  
  return {
    jobs,
    candidates,
    assessments
  }
}