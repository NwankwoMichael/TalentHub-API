# Stage 1: Build TypeScript & Generate Prisma Client
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency mainfests first for optional Docker Layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy Prisma schema, v7 config, TypeScript config, and source code
COPY prisma ./prisma
COPY prisma7.config.ts ./
COPY tsconfig.json ./
COPY src ./src

# # Generate Prisma Client (requires a placeholder DATABASE_URL for prisma7.config.ts) & compile TS -> dist/
# RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" npx prisma generate --config prisma7.config.ts
# RUN npm run build

# Generate Prisma Client & compile TypeScript -> dist/
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" npm run build


# Stage 2: Production Runtime
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
# Install production dependencies + prisma CLI for running immigrations at startup
RUN npm ci --omit=dev && npm install --no-save prisma@^7.10.1

# Copy Prisma files, generated client, and compiled JavaScript
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma7.config.ts ./
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder /app/dist ./dist

# Run as non-root user for security
USER node

EXPOSE 5005

# Apply pending database migrations and start the Express + BullMQ worker server
CMD ["sh", "-c", "npx prisma migrate deploy --config prisma7.config.ts && node dist/server.js"]



