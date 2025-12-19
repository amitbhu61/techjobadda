#!/bin/bash

#############################################
#  TechJobAdda - Simple WSL Deployment Script
#  Run this directly on WSL Linux
#############################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       TechJobAdda - Simple Deployment Script              ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Configuration
APP_NAME="techjobadda"
NETWORK_NAME="${APP_NAME}-network"

# Database settings
DB_NAME="jobportal_db"
DB_USER="postgres"
DB_PASSWORD="postgres"
DB_PORT="5432"

# App ports
BACKEND_PORT="8085"
FRONTEND_PORT="80"

# Step 1: Prerequisites Check
echo -e "${YELLOW}[1/7] Checking prerequisites...${NC}"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found. Installing Docker...${NC}"
    sudo apt update
    sudo apt install -y docker.io
    sudo usermod -aG docker $USER
    sudo systemctl enable docker
    sudo systemctl start docker
    echo -e "${YELLOW}⚠️  Please log out and log back in, then run this script again${NC}"
    exit 1
fi

if ! command -v java &> /dev/null; then
    echo -e "${RED}❌ Java not found. Installing Java 17...${NC}"
    sudo apt update
    sudo apt install -y openjdk-17-jdk
fi

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Installing Node.js 18...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
fi

echo -e "${GREEN}✅ Prerequisites OK${NC}"
echo "   Docker: $(docker --version)"
echo "   Java: $(java -version 2>&1 | head -n 1)"
echo "   Node: $(node --version)"
echo ""

# Step 2: Build Backend
echo -e "${YELLOW}[2/7] Building Spring Boot Backend...${NC}"

chmod +x mvnw
./mvnw clean package -DskipTests -B -q

if [ -f "target/techjobadda-0.0.1-SNAPSHOT.jar" ]; then
    echo -e "${GREEN}✅ Backend JAR built successfully${NC}"
else
    echo -e "${RED}❌ Backend build failed${NC}"
    exit 1
fi
echo ""

# Step 3: Build Frontend
echo -e "${YELLOW}[3/8] Building React Frontend...${NC}"

cd frontend
npm ci --silent
npm run build

if [ -d "dist" ]; then
    echo -e "${GREEN}✅ Frontend built successfully${NC}"
else
    echo -e "${RED}❌ Frontend build failed${NC}"
    exit 1
fi
cd ..
echo ""

# Step 4: Copy Frontend to Spring Boot static resources
echo -e "${YELLOW}[4/8] Bundling frontend into Spring Boot...${NC}"

mkdir -p src/main/resources/static
rm -rf src/main/resources/static/* 2>/dev/null || true
cp -r frontend/dist/* src/main/resources/static/

echo -e "${GREEN}✅ Frontend bundled into Spring Boot${NC}"
ls -la src/main/resources/static/ | head -10
echo ""

# Step 5: Build Backend (with frontend bundled)
echo -e "${YELLOW}[5/8] Building Spring Boot Backend (with frontend)...${NC}"

chmod +x mvnw
./mvnw clean package -DskipTests -B -q

if [ -f "target/techjobadda-0.0.1-SNAPSHOT.jar" ]; then
    echo -e "${GREEN}✅ Backend JAR built with frontend included${NC}"
else
    echo -e "${RED}❌ Backend build failed${NC}"
    exit 1
fi
echo ""

# Step 6: Stop existing containers
echo -e "${YELLOW}[6/8] Stopping existing containers...${NC}"

docker stop ${APP_NAME}-app ${APP_NAME}-postgres 2>/dev/null || true
docker rm ${APP_NAME}-app ${APP_NAME}-postgres 2>/dev/null || true

echo -e "${GREEN}✅ Old containers removed${NC}"
echo ""

# Step 7: Build Docker Image
echo -e "${YELLOW}[7/8] Building Docker image...${NC}"

docker build -f docker/Dockerfile.backend -t ${APP_NAME}:latest . --quiet

echo -e "${GREEN}✅ Docker image built${NC}"
docker images | grep ${APP_NAME}
echo ""

# Step 8: Create Network and Start Containers
echo -e "${YELLOW}[8/8] Starting containers...${NC}"

# Create network
docker network create ${NETWORK_NAME} 2>/dev/null || true

# Start PostgreSQL
echo "   Starting PostgreSQL..."
docker run -d \
    --name ${APP_NAME}-postgres \
    --network ${NETWORK_NAME} \
    -e POSTGRES_DB=${DB_NAME} \
    -e POSTGRES_USER=${DB_USER} \
    -e POSTGRES_PASSWORD=${DB_PASSWORD} \
    -p ${DB_PORT}:5432 \
    -v ${APP_NAME}-postgres-data:/var/lib/postgresql/data \
    postgres:15-alpine

echo "   Waiting for PostgreSQL to be ready..."
sleep 15

# Start Application (Backend + Frontend in single container)
echo "   Starting Application..."
docker run -d \
    --name ${APP_NAME}-app \
    --network ${NETWORK_NAME} \
    -e DATABASE_URL=jdbc:postgresql://${APP_NAME}-postgres:5432/${DB_NAME} \
    -e DATABASE_USERNAME=${DB_USER} \
    -e DATABASE_PASSWORD=${DB_PASSWORD} \
    -e SPRING_PROFILES_ACTIVE=production \
    -p ${BACKEND_PORT}:8085 \
    ${APP_NAME}:latest

echo -e "${GREEN}✅ All containers started${NC}"
echo ""

# Step 9: Health Check
echo -e "${YELLOW}[9/9] Running health checks...${NC}"

sleep 20

echo ""
echo "Container Status:"
docker ps --filter "name=${APP_NAME}" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

# Check if app is responding (both frontend and backend on same port)
echo "Checking Application..."
if curl -s http://localhost:${BACKEND_PORT}/actuator/health 2>/dev/null | grep -q "UP"; then
    echo -e "${GREEN}✅ Application is healthy${NC}"
else
    echo -e "${YELLOW}⚠️  Application may still be starting up${NC}"
fi

# Check frontend on same port
echo "Checking Frontend (served by Spring Boot)..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:${BACKEND_PORT}/ | grep -q "200\|301\|304"; then
    echo -e "${GREEN}✅ Frontend is serving${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend may still be loading${NC}"
fi

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}║   🎉 DEPLOYMENT COMPLETE!                                 ║${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}║   Application: http://localhost:${BACKEND_PORT}                      ║${NC}"
echo -e "${GREEN}║   API:         http://localhost:${BACKEND_PORT}/api                  ║${NC}"
echo -e "${GREEN}║   Health:      http://localhost:${BACKEND_PORT}/actuator/health      ║${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}║   (Frontend is bundled inside Spring Boot!)               ║${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}Useful Commands:${NC}"
echo "  View logs:     docker logs -f ${APP_NAME}-app"
echo "  Stop all:      docker stop ${APP_NAME}-app ${APP_NAME}-postgres"
echo "  Restart:       docker restart ${APP_NAME}-app"
echo ""
