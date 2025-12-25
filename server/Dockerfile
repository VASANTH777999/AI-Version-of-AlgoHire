# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src
COPY drizzle.config.ts ./

# Build TypeScript
RUN npm run build

# Copy SQL migrations to dist
RUN mkdir -p dist/db/migrations && cp -r src/db/migrations/*.sql dist/db/migrations/ || true

# Production stage
FROM node:18-alpine

# Install FFmpeg and Python for video processing
RUN apk add --no-cache ffmpeg python3 py3-pip

WORKDIR /app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm install --production

# Copy built files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/drizzle.config.ts ./

# Create necessary directories
RUN mkdir -p uploads outputs dataset

# Expose port
EXPOSE 4000

# Start server
CMD ["node", "dist/index.js"]
