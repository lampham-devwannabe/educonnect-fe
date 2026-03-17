# Build stage: builds the app and creates a dist folder
FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Accept build arguments for Vite environment variables
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

# Set as environment variables for Vite build
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

COPY package*.json ./
RUN NODE_ENV=development npm i
COPY . .
RUN npm run build

# Runtime stage
FROM nginx:1.28-alpine
RUN apk add --no-cache wget curl
RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# No healthcheck - rely on external monitoring in deployment workflow
