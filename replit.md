# Digital Document Signing Application

## Overview

This is a full-stack web application for digital document signing and stamping. The application allows users to upload documents (PDF and images), create custom signatures using a drawing canvas, and place both signatures and predefined stamps on documents. Built with a modern tech stack including React frontend, Express backend, and PostgreSQL database with Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with hot module replacement
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful API endpoints for signatures and documents
- **File Upload**: Multer middleware for handling document uploads (10MB limit)
- **Error Handling**: Centralized error handling middleware
- **Development**: Hot reload with tsx for development server

### Data Storage
- **Database**: PostgreSQL with Neon serverless database
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Two main entities - signatures and documents
- **File Storage**: Base64 encoded data stored directly in database
- **Migrations**: Drizzle Kit for schema management

### Key Features Architecture
- **Signature Creation**: Canvas-based drawing with configurable brush settings
- **Document Management**: Upload, display, and annotate PDF/image files
- **Stamp System**: Predefined stamp types (date, approved, pending, rejected)
- **Positioning System**: JSON-based storage of signature/stamp coordinates and dimensions

### Development Workflow
- **Environment**: Replit-optimized with cartographer plugin for development
- **TypeScript**: Strict mode enabled with path mapping
- **Bundling**: ESBuild for production server bundling
- **Database Operations**: Push-based schema deployment

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: @tanstack/react-query for data fetching, wouter for routing
- **UI Framework**: Radix UI component primitives, shadcn/ui design system
- **Styling**: Tailwind CSS, class-variance-authority for component variants
- **Form Management**: React Hook Form with @hookform/resolvers for validation

### Backend Dependencies
- **Server**: Express.js with TypeScript support
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **ORM**: drizzle-orm with drizzle-zod for schema validation
- **File Handling**: multer for multipart form data processing
- **Session Management**: connect-pg-simple for PostgreSQL session storage

### Development Tools
- **Build Tools**: Vite for frontend bundling, esbuild for backend
- **TypeScript**: Full TypeScript support across frontend and backend
- **Development**: tsx for TypeScript execution, @replit/vite-plugin-runtime-error-modal for error handling
- **Database Tools**: drizzle-kit for migrations and schema management

### Utility Libraries
- **Date Handling**: date-fns for date manipulation
- **Styling Utilities**: clsx and tailwind-merge for conditional styling
- **Validation**: Zod for runtime type validation
- **Canvas**: Native HTML5 Canvas API for signature drawing