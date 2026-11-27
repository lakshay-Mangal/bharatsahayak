# Stage 1: Build Angular 21 PWA frontend
FROM node:22-slim AS frontend-builder
WORKDIR /workspace
COPY package*.json ./
RUN npm ci
COPY angular.json tsconfig*.json ngsw-config.json ./
COPY public ./public
COPY src ./src
RUN npx ng build --configuration=production --progress=false

# Stage 2: Build TypeScript backend (Gemini Agent + Cloud Run HTTP server)
FROM node:22-slim AS backend-builder
WORKDIR /workspace/functions
COPY functions/package*.json ./
RUN npm ci
COPY functions/tsconfig.json ./
COPY functions/src ./src
RUN npm run build

# Stage 3: Minimal production runtime
FROM node:22-slim AS runtime
WORKDIR /app

COPY functions/package*.json ./
RUN npm ci --omit=dev

COPY --from=backend-builder /workspace/functions/lib ./lib
COPY --from=frontend-builder /workspace/dist/bharatsahayak/browser ./public

ENV NODE_ENV=production
ENV PORT=8080
ENV STATIC_DIR=/app/public
ENV FIREBASE_PROJECT_ID=bharat-sahayak-171f3

EXPOSE 8080
CMD ["node", "lib/server.js"]
