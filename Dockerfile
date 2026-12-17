FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json ./
RUN npm install --omit=dev

COPY server ./server
COPY site ./site
COPY data ./data

EXPOSE 3000

CMD ["node", "server/server.js"]
