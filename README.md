# 🚀 TalentFlow

A modern, intuitive talent management system built with React and Vite. TalentFlow streamlines the hiring process with drag-and-drop candidate management, comprehensive job tracking, and powerful assessment tools.

 This is the project link :(https://68dff538f4a67617624536a7--euphonious-druid-8d45af.netlify.app/)

## ✨ Features

### 🎯 **Job Management**
- Create and manage job postings with detailed requirements
- Track application status with visual pipeline stages
- Drag-and-drop candidates between hiring stages
- Real-time status updates and notifications

### 👥 **Candidate Management** 
- Comprehensive candidate profiles with skills and experience
- Advanced filtering and search capabilities
- Voice search functionality for quick candidate lookup
- Bulk operations and candidate tagging

### 📋 **Assessment System**
- Create custom assessments with multiple question types
- Dynamic form builder with drag-and-drop interface
- Automated scoring and evaluation
- Assessment templates and reusable components

### 🎨 **Modern UI/UX**
- Clean, responsive design that works on all devices
- Dark/light theme toggle with system preference detection
- Smooth animations and transitions
- Accessible design following WCAG guidelines

### 🔧 **Technical Features**
- Offline-first architecture with IndexedDB storage
- Real-time data synchronization
- Progressive Web App (PWA) capabilities
- Automatic data seeding for demo purposes

## 🚀 Quick Start

### Prerequisites
- Node.js 20.19+ or 22.12+
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd talentflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

## 📁 Project Structure

```
talentflow/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ThemeToggle.jsx
│   │   ├── NotificationCenter.jsx
│   │   └── ...
│   ├── features/           # Feature-specific components
│   │   ├── jobs/
│   │   ├── candidates/
│   │   └── assessments/
│   ├── lib/               # Utilities and services
│   │   ├── persistence.js  # IndexedDB management
│   │   ├── seedData.js    # Sample data generation
│   │   └── ...
│   ├── contexts/          # React contexts
│   └── hooks/            # Custom React hooks
├── public/               # Static assets
└── dist/                # Production build output
```

## 🎮 Usage Guide

### Getting Started
1. **First Visit**: The app automatically generates sample data (25 jobs, 1000 candidates, 10 assessments)
2. **Navigation**: Use the top navigation to switch between Jobs, Candidates, and Assessments
3. **Theme**: Toggle between light and dark themes using the theme button

### Managing Jobs
- **Create Job**: Click "Add Job" to create new job postings
- **View Applications**: Click on any job to see candidate applications
- **Move Candidates**: Drag candidates between pipeline stages (Applied → Screening → Interview → Offer)

### Managing Candidates
- **Search**: Use the search bar or voice search to find candidates
- **Filter**: Apply filters by skills, experience, or status
- **View Profile**: Click on any candidate to see detailed information

### Creating Assessments
- **Assessment Builder**: Use the drag-and-drop interface to create custom assessments
- **Question Types**: Add multiple choice, text, or rating questions
- **Templates**: Save and reuse assessment templates

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint

# Testing
npm run test         # Run tests (when implemented)
```

### Key Technologies

- **Frontend**: React 18, Vite, TailwindCSS
- **Routing**: React Router v6
- **State Management**: React Context + Hooks
- **Storage**: IndexedDB with custom persistence layer
- **UI Components**: Custom components with Headless UI
- **Drag & Drop**: React DnD
- **Icons**: Heroicons

### Data Management

TalentFlow uses IndexedDB for client-side storage with automatic data seeding:

- **Jobs**: 25 sample job postings across various roles
- **Candidates**: 1000 sample candidates with realistic profiles
- **Assessments**: 10 pre-built assessment templates
- **Persistence**: Automatic data backup and restoration

## 🚀 Deployment

### Netlify (Recommended)

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Drag the `dist` folder to [Netlify Drop](https://app.netlify.com/drop)
   - Or connect your Git repository for automatic deployments

### Other Platforms

The `dist` folder can be deployed to any static hosting service:
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting

## 🔧 Configuration

### Environment Variables
Create a `.env` file for custom configuration:

```env
VITE_APP_TITLE=TalentFlow
VITE_API_URL=your-api-endpoint
```

### Customization
- **Themes**: Modify `src/index.css` for custom color schemes
- **Sample Data**: Edit `src/lib/seedData.js` to customize demo data
- **Branding**: Update logo and colors in `src/App.jsx`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page for existing solutions
2. Create a new issue with detailed information
3. Include browser version, Node.js version, and steps to reproduce

## 🎯 Roadmap

- [ ] Real-time collaboration features
- [ ] Advanced analytics and reporting
- [ ] Integration with popular ATS systems
- [ ] Mobile app development
- [ ] AI-powered candidate matching
- [ ] Video interview integration

---

**Built with ❤️ using React and Vite**
