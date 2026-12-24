FROM node:24.18.0-bookworm-slim@sha256:6f7b03f7c2c8e2e784dcf9295400527b9b1270fd37b7e9a7285cf83b6951452d AS base
WORKDIR /app
FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY app.jsx style.css ./
COPY public/ public/
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM base
ENV NODE_ENV=production
RUN install -d -o node -g node -m 0700 /data
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY backup.mjs db.mjs storage.mjs operations.mjs server.mjs soles.mjs sunat.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
