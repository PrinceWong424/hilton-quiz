FROM m.daocloud.io/docker.io/library/node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm set registry https://registry.npmmirror.com
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]