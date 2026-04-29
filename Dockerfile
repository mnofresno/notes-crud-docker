FROM node:18-alpine

# Install build dependencies for better-sqlite3 native module
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy and install backend dependencies
COPY backend/package.json backend/package-lock.json* ./
RUN npm install --production || npm install --production --build-from-source

# Copy backend files
COPY backend/ ./
COPY frontend/ ../frontend/
COPY data/ ../data/

# Expose port
EXPOSE 4000

# Set environment variable
ENV PORT=4000

# Start the server
CMD ["node", "server.js"]
