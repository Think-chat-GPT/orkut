# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Build do frontend Vue
RUN npm run build

# Production stage - Container único com Frontend + Backend + SQLite
FROM node:20-alpine AS production

WORKDIR /app

# Instalar dependências de produção apenas
COPY package*.json ./
RUN npm ci --only=production

# Copiar build do frontend
COPY --from=builder /app/dist ./dist

# Copiar servidor e arquivos necessários
COPY server.cjs ./
COPY public ./public

# Copiar assets para dist
RUN cp public/*.svg dist/ 2>/dev/null || true

# Criar pastas necessárias
RUN mkdir -p uploads data

# Expor porta
EXPOSE 3000

# Variáveis de ambiente
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/orkut.db

# Comando para iniciar (Frontend + Backend + SQLite em um único processo)
CMD ["node", "server.cjs"]
