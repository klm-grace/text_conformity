FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci > /dev/null 2>&1

COPY tsconfig.json ./

COPY src ./src

RUN npm run build

FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache wget

COPY package*.json ./
RUN npm ci --only=production > /dev/null 2>&1

COPY --from=builder /app/dist ./dist

EXPOSE 5002

CMD ["node", "dist/index.js"]
