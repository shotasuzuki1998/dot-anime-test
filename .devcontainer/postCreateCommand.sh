#!/bin/bash
set -e

echo "🚀 Setting up Pixel RPG Phaser environment..."

# Backend setup
echo "📦 Installing Python dependencies..."
cd /app/backend
poetry install

# Frontend setup
echo "📦 Installing Node.js dependencies..."
cd /app/frontend
npm install

echo "✅ Setup complete!"
echo ""
echo "To start the servers:"
echo "  Backend:  cd /app/backend && poetry run uvicorn app.main:app --reload --host 0.0.0.0"
echo "  Frontend: cd /app/frontend && npm run dev -- --host"
