# Dockerfile para Cuadrado Latino Calculator
FROM node:20-alpine AS base

# Instalar dependencias para Python (para generar Excel)
RUN apk add --no-cache python3 py3-pip

# Instalar openpyxl
RUN pip3 install openpyxl --break-system-packages

# Stage 1: Instalar dependencias
FROM base AS deps
WORKDIR /app

# Copiar package files
COPY package.json bun.lock* ./

# Instalar con npm (más compatible)
RUN npm install

# Stage 2: Build
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build
RUN npm run build

# Stage 3: Production
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/scripts ./scripts

# Crear directorio de descargas
RUN mkdir -p download && chown nextjs:nodejs download

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
