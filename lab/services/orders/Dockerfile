FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache wget
COPY package.json ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 3001
CMD ["npm", "start"]
