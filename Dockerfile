FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
RUN apt-get update && apt-get install -y --no-install-recommends python3 ca-certificates && rm -rf /var/lib/apt/lists/*
COPY prepare-speech.py VOSK-LICENSE.txt ./
RUN python3 prepare-speech.py
COPY . .
RUN npm run build

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=4173 TIL_HOST=0.0.0.0
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY server.js database.js postgres.js demo-data.js assistant-model.js assistant.js assistant-data.js languages.js stories.js extra-stories.js international-stories.js ./
COPY admin.js migrate-sqlite.js ./
USER node
EXPOSE 4173
CMD ["node", "server.js"]
