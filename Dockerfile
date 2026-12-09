FROM node:22-slim

WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

EXPOSE 8080
CMD [ "npm", "start" ]

COPY . .
USER node
