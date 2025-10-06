# builder
FROM node:20-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# runner
FROM node:20-alpine AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production
# copiar deps + dist
COPY --from=builder /usr/src/app/package*.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
# copiar bootstrap OTEL (ya es JS)
COPY otel.js ./

EXPOSE 3000
CMD ["node", "-r", "./otel.js", "dist/main.js"]
