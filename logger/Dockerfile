FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install > /dev/null 2>&1

COPY . .
RUN npm run build

EXPOSE 5003

CMD ["npm", "start"]
