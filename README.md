# CNC Laser Cutting Software System

Full-stack modular application for SVG import, toolpath generation, cutting simulation, G-code generation, job management, analytics, reporting, and future CNC machine communication.

## Structure

- `frontend` - React UI with modular components/pages and industrial dark theme.
- `backend` - Express API with MongoDB, Firebase auth verification, upload, PDF reports, analytics, and machine service stubs.

## Quick Start

### Backend

1. `cd backend`
2. `npm install`
3. Create `.env` from `.env.example`
4. `npm run dev`

### Frontend

1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Workflow

Login -> Upload SVG -> Generate Toolpath -> Preview -> Simulate -> Generate G-code -> Start Job -> Monitor -> Report -> History -> Analytics
