#!/bin/bash
set -e

# Start Backend
echo "Starting Backend..."
node CREATE/server/index.js > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Start Frontend
echo "Starting Frontend..."
# npm run dev starts vite. Vite outputs to stderr/stdout.
# I'll redirect to file.
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

# Wait for services
echo "Waiting for services to start (15s)..."
sleep 15

# Run Python script
echo "Running verification..."
# Ensure playwright browsers are installed? Usually they are in the image.
# If not, `playwright install` might be needed but I assume sandbox has them.
python3 CHANGE/tools/verify_frontend.py || echo "Python script failed"

# Check logs if failed
if [ ! -f verification_success.png ]; then
    echo "--- Backend Log ---"
    cat backend.log
    echo "--- Frontend Log ---"
    cat frontend.log
fi

# Kill services
echo "Stopping services..."
kill $BACKEND_PID || true
kill $FRONTEND_PID || true

echo "Done."
