#!/bin/bash

# Build frontend
echo "🔨 Building frontend..."
npm run build

# Start backend (which serves the frontend)
echo "🚀 Starting server..."
cd backend
npm start

