# Stage 1: build the Vue frontend
FROM node:22-slim AS build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: run the Express server
FROM node:22-slim
WORKDIR /app
COPY server/package*.json ./server/
# better-sqlite3 is compiled during install, so install build tools first and remove them afterwards
RUN apt-get update \
    && apt-get install -y python3 make g++ \
    && cd server && npm install --omit=dev \
    && apt-get purge -y python3 make g++ \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*
COPY server/ ./server/
COPY --from=build /app/client/dist ./client/dist

# The database lives in /data so it can be mounted as a volume
RUN mkdir -p /data
ENV PORT=3000
ENV DB_PATH=/data/notes.db
EXPOSE 3000

CMD ["node", "server/index.js"]
