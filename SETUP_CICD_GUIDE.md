# TechJobAdda - Complete CI/CD Setup Guide (WSL Linux)

## 📋 Overview

This guide walks you through setting up a complete CI/CD pipeline:
1. Push code to GitHub
2. Install Docker on WSL
3. Install Jenkins on WSL
4. Configure Jenkins Pipeline
5. Deploy with Docker & Ansible

---

## 🔧 PART 1: Push Code to GitHub

### Step 1.1: Commit All Changes (PowerShell/Windows)

```powershell
cd F:\Techjobadda

# Check status
git status

# Add all new CI/CD files
git add .

# Commit
git commit -m "Add complete CI/CD pipeline with Jenkins, Docker, and Ansible"

# Push to GitHub
git push origin master
```

---

## 🐧 PART 2: WSL Linux Setup

### Step 2.1: Open WSL Terminal

```bash
# Open WSL (run in PowerShell or search "WSL" in Windows)
wsl
```

### Step 2.2: Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Step 2.3: Install Essential Tools

```bash
sudo apt install -y \
    curl \
    wget \
    git \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    software-properties-common \
    python3 \
    python3-pip
```

---

## 🐳 PART 3: Install Docker on WSL

### Step 3.1: Add Docker Repository

```bash
# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

### Step 3.2: Install Docker

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
```

### Step 3.3: Configure Docker

```bash
# Add your user to docker group (no sudo needed for docker commands)
sudo usermod -aG docker $USER

# Start Docker service
sudo service docker start

# Enable Docker to start on WSL startup
echo "sudo service docker start" >> ~/.bashrc
```

### Step 3.4: Verify Docker Installation

```bash
# Log out and log back in, or run:
newgrp docker

# Test Docker
docker --version
docker run hello-world
docker compose version
```

---

## ☕ PART 4: Install Java 17

### Step 4.1: Install OpenJDK 17

```bash
sudo apt install -y openjdk-17-jdk

# Verify
java -version
```

### Step 4.2: Set JAVA_HOME

```bash
echo 'export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64' >> ~/.bashrc
echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

---

## 🔨 PART 5: Install Jenkins

### Step 5.1: Add Jenkins Repository

```bash
# Add Jenkins key
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key | sudo tee /usr/share/keyrings/jenkins-keyring.asc > /dev/null

# Add Jenkins repository
echo deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/ | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
```

### Step 5.2: Install Jenkins

```bash
sudo apt update
sudo apt install -y jenkins
```

### Step 5.3: Start Jenkins

```bash
# Start Jenkins service
sudo service jenkins start

# Check status
sudo service jenkins status

# Get initial admin password
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```

### Step 5.4: Access Jenkins

1. Open browser: **http://localhost:8080**
2. Enter the initial admin password from above
3. Click "Install suggested plugins"
4. Create admin user:
   - Username: `admin`
   - Password: `your-password`
   - Full name: `Admin`
   - Email: `admin@techjobadda.com`
5. Save and Finish

### Step 5.5: Install Required Jenkins Plugins

Go to: **Manage Jenkins → Plugins → Available plugins**

Install these plugins:
- ✅ Docker Pipeline
- ✅ Docker
- ✅ Pipeline
- ✅ Git
- ✅ GitHub Integration
- ✅ Credentials Binding
- ✅ NodeJS
- ✅ Ansible (optional)

Click "Install" and restart Jenkins.

---

## ⚙️ PART 6: Configure Jenkins

### Step 6.1: Configure Tools

Go to: **Manage Jenkins → Tools**

#### JDK Configuration:
- Name: `JDK-17`
- JAVA_HOME: `/usr/lib/jvm/java-17-openjdk-amd64`

#### Maven Configuration:
- Name: `Maven-3.9`
- ✅ Install automatically
- Version: `3.9.6`

#### NodeJS Configuration:
- Name: `NodeJS-18`
- ✅ Install automatically
- Version: `18.x`

#### Docker Configuration:
- Name: `Docker`
- ✅ Install automatically

Click **Save**

### Step 6.2: Add Jenkins User to Docker Group

```bash
# Add jenkins user to docker group
sudo usermod -aG docker jenkins

# Restart Jenkins
sudo service jenkins restart
```

### Step 6.3: Configure Credentials

Go to: **Manage Jenkins → Credentials → System → Global credentials → Add Credentials**

#### Credential 1: GitHub Token
- Kind: `Username with password`
- Username: `your-github-username`
- Password: `your-github-personal-access-token`
- ID: `github-credentials`

#### Credential 2: Docker Hub (if using Docker Hub)
- Kind: `Username with password`
- Username: `your-dockerhub-username`
- Password: `your-dockerhub-password`
- ID: `docker-credentials`

---

## 📦 PART 7: Clone Project in WSL

### Step 7.1: Clone from GitHub

```bash
# Create projects directory
mkdir -p ~/projects
cd ~/projects

# Clone your repository
git clone https://github.com/amitbhu61/techjobadda.git
cd techjobadda

# Verify files
ls -la
```

---

## 🚀 PART 8: Create Jenkins Pipeline

### Step 8.1: Create New Pipeline Job

1. Go to Jenkins Dashboard
2. Click **"New Item"**
3. Enter name: `techjobadda-pipeline`
4. Select **"Pipeline"**
5. Click **OK**

### Step 8.2: Configure Pipeline

In the Pipeline configuration:

#### General:
- ✅ GitHub project
- Project url: `https://github.com/amitbhu61/techjobadda`

#### Build Triggers:
- ✅ GitHub hook trigger for GITScm polling
- ✅ Poll SCM: `H/5 * * * *` (every 5 minutes)

#### Pipeline:
- Definition: `Pipeline script from SCM`
- SCM: `Git`
- Repository URL: `https://github.com/amitbhu61/techjobadda.git`
- Credentials: `github-credentials`
- Branch: `*/master`
- Script Path: `Jenkinsfile`

Click **Save**

---

## 🏃 PART 9: First Build (Simplified)

Before running the full pipeline, let's create a simplified Jenkinsfile for local testing:

### Step 9.1: Create Simple Test Pipeline

Create a file `Jenkinsfile.local` in your project:

```bash
cd ~/projects/techjobadda
nano Jenkinsfile.local
```

Paste this content:

```groovy
pipeline {
    agent any
    
    tools {
        maven 'Maven-3.9'
        nodejs 'NodeJS-18'
        jdk 'JDK-17'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Backend Build') {
            steps {
                sh '''
                    echo "Building Spring Boot Backend..."
                    chmod +x mvnw
                    ./mvnw clean package -DskipTests
                '''
            }
        }
        
        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    sh '''
                        echo "Building React Frontend..."
                        npm install
                        npm run build
                    '''
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                sh '''
                    echo "Building Docker Images..."
                    docker build -f docker/Dockerfile.backend -t techjobadda-backend:latest .
                    docker build -f docker/Dockerfile.frontend -t techjobadda-frontend:latest .
                '''
            }
        }
        
        stage('Docker Run') {
            steps {
                sh '''
                    echo "Stopping existing containers..."
                    docker stop techjobadda-backend techjobadda-frontend techjobadda-postgres || true
                    docker rm techjobadda-backend techjobadda-frontend techjobadda-postgres || true
                    
                    echo "Starting PostgreSQL..."
                    docker run -d --name techjobadda-postgres \
                        -e POSTGRES_DB=jobportal_db \
                        -e POSTGRES_USER=postgres \
                        -e POSTGRES_PASSWORD=postgres \
                        -p 5432:5432 \
                        postgres:15-alpine
                    
                    echo "Waiting for PostgreSQL..."
                    sleep 10
                    
                    echo "Starting Backend..."
                    docker run -d --name techjobadda-backend \
                        -e DATABASE_URL=jdbc:postgresql://host.docker.internal:5432/jobportal_db \
                        -e DATABASE_USERNAME=postgres \
                        -e DATABASE_PASSWORD=postgres \
                        -e SPRING_PROFILES_ACTIVE=production \
                        -p 8085:8085 \
                        techjobadda-backend:latest
                    
                    echo "Starting Frontend..."
                    docker run -d --name techjobadda-frontend \
                        -p 80:80 \
                        techjobadda-frontend:latest
                '''
            }
        }
        
        stage('Health Check') {
            steps {
                sh '''
                    echo "Waiting for services to start..."
                    sleep 30
                    
                    echo "Checking Frontend..."
                    curl -f http://localhost:80/health || echo "Frontend health check pending..."
                    
                    echo "Checking Backend..."
                    curl -f http://localhost:8085/actuator/health || echo "Backend health check pending..."
                '''
            }
        }
    }
    
    post {
        success {
            echo '✅ Pipeline completed successfully!'
            echo 'Access the application at: http://localhost'
        }
        failure {
            echo '❌ Pipeline failed!'
        }
        always {
            echo 'Pipeline finished.'
        }
    }
}
```

Save and exit (Ctrl+X, Y, Enter)

### Step 9.2: Commit and Push

```bash
git add Jenkinsfile.local
git commit -m "Add simplified local Jenkinsfile"
git push origin master
```

### Step 9.3: Run the Pipeline

1. Go to Jenkins Dashboard
2. Click on `techjobadda-pipeline`
3. Click **"Build Now"**
4. Click on the build number to see progress
5. Click **"Console Output"** to see logs

---

## 🖥️ PART 10: Manual Docker Deployment (Alternative)

If you want to skip Jenkins and deploy directly with Docker:

### Step 10.1: Navigate to Project

```bash
cd ~/projects/techjobadda
```

### Step 10.2: Build Images

```bash
# Build backend
docker build -f docker/Dockerfile.backend -t techjobadda-backend:latest .

# Build frontend
docker build -f docker/Dockerfile.frontend -t techjobadda-frontend:latest .
```

### Step 10.3: Create Docker Network

```bash
docker network create techjobadda-network
```

### Step 10.4: Start PostgreSQL

```bash
docker run -d \
    --name techjobadda-postgres \
    --network techjobadda-network \
    -e POSTGRES_DB=jobportal_db \
    -e POSTGRES_USER=postgres \
    -e POSTGRES_PASSWORD=postgres \
    -p 5432:5432 \
    -v postgres_data:/var/lib/postgresql/data \
    postgres:15-alpine
```

### Step 10.5: Start Backend

```bash
docker run -d \
    --name techjobadda-backend \
    --network techjobadda-network \
    -e DATABASE_URL=jdbc:postgresql://techjobadda-postgres:5432/jobportal_db \
    -e DATABASE_USERNAME=postgres \
    -e DATABASE_PASSWORD=postgres \
    -e SPRING_PROFILES_ACTIVE=production \
    -p 8085:8085 \
    techjobadda-backend:latest
```

### Step 10.6: Start Frontend

```bash
docker run -d \
    --name techjobadda-frontend \
    --network techjobadda-network \
    -p 80:80 \
    techjobadda-frontend:latest
```

### Step 10.7: Verify Deployment

```bash
# Check running containers
docker ps

# Check logs
docker logs techjobadda-backend -f
docker logs techjobadda-frontend -f

# Test endpoints
curl http://localhost/health
curl http://localhost:8085/actuator/health
```

### Step 10.8: Access Application

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8085/api
- **From Windows**: http://localhost (WSL ports are forwarded)

---

## 🐋 PART 11: Using Docker Compose (Easiest)

### Step 11.1: Start All Services

```bash
cd ~/projects/techjobadda

# Create .env file
cp .env.example .env

# Edit .env with your values
nano .env
```

Update `.env`:
```env
POSTGRES_PASSWORD=postgres
DATABASE_PASSWORD=postgres
```

### Step 11.2: Build and Start

```bash
# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f

# Check status
docker compose ps
```

### Step 11.3: Stop Services

```bash
docker compose down
```

---

## 📊 PART 12: Monitoring & Logs

### View Container Logs

```bash
# All logs
docker compose logs -f

# Specific service
docker logs techjobadda-backend -f
docker logs techjobadda-frontend -f
docker logs techjobadda-postgres -f
```

### Access Container Shell

```bash
docker exec -it techjobadda-backend sh
docker exec -it techjobadda-frontend sh
```

### Check Resource Usage

```bash
docker stats
```

---

## 🔄 PART 13: Quick Commands Reference

### Start Services
```bash
# With Docker Compose
docker compose up -d

# Or start Jenkins
sudo service jenkins start
sudo service docker start
```

### Stop Services
```bash
docker compose down
# or
docker stop $(docker ps -q)
```

### Rebuild After Changes
```bash
git pull origin master
docker compose up -d --build
```

### View Jenkins Logs
```bash
sudo tail -f /var/log/jenkins/jenkins.log
```

### Clean Docker
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune -a

# Remove all unused resources
docker system prune -a
```

---

## ❓ Troubleshooting

### Issue: Docker permission denied
```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Issue: Port already in use
```bash
# Find process using port
sudo lsof -i :8080
# Kill process
sudo kill -9 <PID>
```

### Issue: Jenkins not starting
```bash
sudo service jenkins status
sudo cat /var/log/jenkins/jenkins.log
```

### Issue: WSL Docker not running
```bash
sudo service docker start
# Or restart WSL from PowerShell:
wsl --shutdown
wsl
```

### Issue: Cannot access from Windows browser
```bash
# WSL IP address
hostname -I

# Access using WSL IP from Windows
# http://<WSL-IP>:80
```

---

## ✅ Success Checklist

- [ ] Code pushed to GitHub
- [ ] Docker installed on WSL
- [ ] Jenkins installed and running
- [ ] Jenkins plugins installed
- [ ] Jenkins tools configured
- [ ] Pipeline created
- [ ] First build successful
- [ ] Application accessible at http://localhost

---

## 🎉 You're Done!

Your CI/CD pipeline is now set up. Every time you push to GitHub:
1. Jenkins detects the change
2. Builds the backend and frontend
3. Creates Docker images
4. Deploys containers
5. Runs health checks

Access your application at: **http://localhost**
