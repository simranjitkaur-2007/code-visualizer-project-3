#!/bin/bash

echo "🔨 Building frontend..."
npm run build

echo ""
echo "🚀 Starting backend server..."
echo "📡 Server will be available at: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

cd backend
node server.js

