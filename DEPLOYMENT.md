# TalentFlow Deployment Guide

## 🚀 Quick Deploy Options

### Option 1: Netlify (Recommended)
1. Push your code to GitHub
2. Go to [Netlify](https://netlify.com)
3. Click "New site from Git"
4. Select your repository
5. Build settings are auto-detected from `netlify.toml`
6. Deploy!

### Option 2: Vercel
1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Settings are auto-detected from `vercel.json`
5. Deploy!

### Option 3: GitHub Pages
1. Push your code to GitHub
2. Go to Settings > Pages
3. Enable GitHub Actions deployment
4. The workflow in `.github/workflows/deploy.yml` will handle the rest

### Option 4: Manual Deployment
```bash
# Build the application
npm run build

# The dist/ folder contains your deployable files
# Upload the contents of dist/ to any static hosting service
```

## 📊 Data Persistence

Your TalentFlow application uses **IndexedDB** for data storage, which means:

- ✅ **Data persists across deployments**
- ✅ **Each user has their own local database**
- ✅ **No server required**
- ✅ **Works offline**

### First-time visitors will see:
- 25 sample jobs
- 1,000 sample candidates
- 10 sample assessments

### Returning users will see:
- All their existing data
- Any jobs/candidates/assessments they've created or modified

## 🔧 Environment Variables

No environment variables are required! The app works entirely client-side.

## 🌐 Browser Support

- Chrome 80+
- Firefox 77+
- Safari 13.1+
- Edge 80+

## 📱 Features

- ✅ Responsive design (mobile-friendly)
- ✅ Dark/light theme
- ✅ Offline support
- ✅ Drag & drop functionality
- ✅ Real-time notifications
- ✅ Assessment builder
- ✅ Data export/import

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📈 Performance

The application is optimized for:
- Fast initial load
- Smooth interactions
- Large datasets (1000+ candidates)
- Efficient memory usage

## 🔒 Security

- No sensitive data is transmitted
- All data stays in the user's browser
- HTTPS recommended for production
- CSP headers configured for security