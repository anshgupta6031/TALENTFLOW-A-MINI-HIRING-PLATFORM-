# TalentFlow - Mini Hiring Platform

A modern, responsive hiring platform built with React, TypeScript, and Tailwind CSS. This application provides comprehensive tools for managing candidates, assessments, and job postings.

## Features

- **Dashboard**: Overview of key metrics and statistics
- **Candidate Management**: Track candidates through the hiring pipeline with Kanban board
- **Assessment Builder**: Create and manage custom assessments
- **Job Management**: Post and manage job openings
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Routing**: React Router DOM
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form with Zod validation
- **Drag & Drop**: @dnd-kit for candidate management
- **Charts**: Recharts for data visualization

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/anshgupta6031/TALENTFLOW-A-MINI-HIRING-PLATFORM-.git
cd TALENTFLOW-A-MINI-HIRING-PLATFORM-
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:8080](http://localhost:8080) in your browser

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── assessments/     # Assessment-related components
│   ├── candidates/      # Candidate management components
│   ├── dashboard/       # Dashboard components
│   ├── jobs/           # Job management components
│   ├── layout/         # Layout components (Header, Sidebar)
│   └── ui/             # shadcn/ui components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── pages/              # Page components
└── types/              # TypeScript type definitions
```

## Deployment

This project can be deployed to various platforms:

### Netlify (Recommended)
1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `dist`

### Vercel
1. Connect your GitHub repository
2. Vercel will automatically detect Vite configuration
3. Deploy with zero configuration

### Other Platforms
The project builds to static files in the `dist` directory and can be deployed to any static hosting service.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).