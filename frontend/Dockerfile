FROM m.daocloud.io/docker.io/library/node:22-alpine as builder

WORKDIR /app

COPY package*.json ./

RUN npm set registry https://registry.npmmirror.com
RUN npm install

COPY . .

RUN npm run build

FROM m.daocloud.io/docker.io/library/nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]