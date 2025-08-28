#!/bin/bash
echo "开始部署预订系统..."
docker-compose down

echo "构建并启动服务..."
docker-compose up --build -d

echo "等待服务启动..."
sleep 10

echo "检查服务状态..."
docker-compose ps

echo ""
echo "部署完成！"
echo "前端访问地址: http://localhost"
echo "后端API地址: http://localhost:3000"
echo "MongoDB地址: mongodb://localhost:27017"
echo ""
echo "默认员工账户:"
echo "邮箱: staff@hilton.com"
echo "密码: 123456"
echo ""