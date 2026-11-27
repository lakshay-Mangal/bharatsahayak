# Standalone backend-only Dockerfile for functions/
FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/lib ./lib
ENV NODE_ENV=production
ENV PORT=8080
ENV FIREBASE_PROJECT_ID=bharat-sahayak-171f3
EXPOSE 8080
CMD ["node", "lib/server.js"]
