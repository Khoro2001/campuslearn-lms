FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY core/package.json core/
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci
COPY . .
RUN npm run build -w web

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY core/package.json core/
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci --omit=dev -w core -w api --include-workspace-root
COPY core core
COPY api api
COPY database database
COPY --from=build /app/web/dist web/dist
EXPOSE 4000
USER node
CMD ["node", "api/src/server.js"]
