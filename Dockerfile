FROM node:18-alpine

WORKDIR /app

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
