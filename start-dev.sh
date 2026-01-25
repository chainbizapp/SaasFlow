#!/bin/bash
echo "Starting LeaveFlow Dev Environment..."

# Check Docker
if ! docker info > /dev/null 2>&1; then
  echo "Error: Docker is not running. Please start Docker Desktop."
  # Continue anyway? Maybe DB is local.
else
  echo "Docker is running. Ensuring DB is up..."
  cd backend
  docker compose up -d
  cd ..
fi

# Trap to kill children
trap 'kill 0' SIGINT


# Kill ports if running
lsof -ti:5229 | xargs kill -9 2>/dev/null
lsof -ti:4200 | xargs kill -9 2>/dev/null

echo "Starting Backend..."
cd backend
dotnet run --project src/LeaveFlow.Api/LeaveFlow.Api.csproj &
BACKEND_PID=$!

# Start Frontend
echo "Starting Frontend..."
cd ../frontend
npm start &
FRONTEND_PID=$!

wait $BACKEND_PID $FRONTEND_PID
