// Extended Jenkinsfile for CI/CD with Docker Push + Secret Injection

pipeline {
    agent any
    
    tools {
        jdk 'jdk17'
        maven 'maven'
        nodejs 'NodeJS-18'
     
    }
    
    environment {
        APP_NAME = 'techjobadda'
        DOCKER_NETWORK = 'techjobadda-network'
        REGISTRY = 'docker.io' // or your private registry
        IMAGE_NAME = 'amitkkp/techjobadda'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "✅ Code checked out successfully"
            }
        }
        
        stage('Frontend - Build') {
            steps {
                dir('frontend') {
                    sh '''
                        echo "🔨 Building React Frontend..."
                        npm ci
                        npm run build
                    '''
                }
                echo "✅ Frontend built successfully"
            }
        }
        
        stage('Copy Frontend to Spring Boot') {
            steps {
                sh '''
                    echo "📦 Copying frontend to Spring Boot static resources..."
                    mkdir -p src/main/resources/static
                    find src/main/resources/static -type f ! -name '.gitkeep' -delete 2>/dev/null || true
                    cp -r frontend/dist/* src/main/resources/static/
                    ls -la src/main/resources/static/
                '''
                echo "✅ Frontend bundled into Spring Boot"
            }
        }
        
        stage('Backend - Build') {
            steps {
                sh '''
                    echo "🔨 Building Spring Boot Backend..."
                    chmod +x mvnw
                    ./mvnw clean package -DskipTests -B
                '''
                echo "✅ Backend JAR built"
            }
            post {
                success {
                    archiveArtifacts artifacts: 'target/*.jar', fingerprint: true
                }
            }
        }
        
        stage('Docker - Build Image') {
            steps {
                sh '''
                    echo "🐳 Building Docker Image..."
                    docker build -f docker/Dockerfile.backend -t ${APP_NAME}:latest .
                    docker images | grep ${APP_NAME}
                '''
            }
        }
        
        stage('Docker - Push Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh '''
                        echo "📤 Logging into Docker registry..."
                        echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin ${REGISTRY}
                        
                        echo "📤 Tagging and pushing image..."
                        docker tag ${APP_NAME}:latest ${IMAGE_NAME}:latest
                        docker push ${IMAGE_NAME}:latest
                        
                        echo "✅ Image pushed to ${IMAGE_NAME}:latest"
                    '''
                }
            }
        }
        
        stage('Docker - Deploy') {
            steps {
                withCredentials([
                    string(credentialsId: 'db-password', variable: 'DATABASE_PASSWORD'),
                    file(credentialsId: 'firebase-service-account', variable: 'FIREBASE_JSON')
                ]) {
                    sh '''
                        echo "🚀 Deploying with Docker..."
                        
                        docker stop ${APP_NAME}-app ${APP_NAME}-postgres 2>/dev/null || true
                        docker rm ${APP_NAME}-app ${APP_NAME}-postgres 2>/dev/null || true
                        docker network create ${DOCKER_NETWORK} 2>/dev/null || true
                        
                        echo "Starting PostgreSQL..."
                        docker run -d \
                            --name ${APP_NAME}-postgres \
                            --network ${DOCKER_NETWORK} \
                            -e POSTGRES_DB=jobportal_db \
                            -e POSTGRES_USER=postgres \
                            -e POSTGRES_PASSWORD=$DATABASE_PASSWORD \
                            -p 5432:5432 \
                            postgres:15-alpine
                        
                        sleep 15
                        
                        echo "Starting Application..."
                        docker run -d \
                            --name ${APP_NAME}-app \
                            --network ${DOCKER_NETWORK} \
                            -e DATABASE_URL=jdbc:postgresql://${APP_NAME}-postgres:5432/jobportal_db \
                            -e DATABASE_USERNAME=postgres \
                            -e DATABASE_PASSWORD=$DATABASE_PASSWORD \
                            -e SPRING_PROFILES_ACTIVE=production \
                            -v $FIREBASE_JSON:/app/firebase/service-account.json \
                            -e FIREBASE_KEY_PATH=/app/firebase/service-account.json \
                            -p 8085:8085 ${IMAGE_NAME}:latest
                        
                        docker ps
                    '''
                }
            }
        }
        
        stage('Health Check') {
            steps {
                sh '''
                    echo "🏥 Running Health Checks..."
                    sleep 30
                    docker ps --filter "name=${APP_NAME}"
                    curl -s http://localhost:8085/actuator/health || echo "App starting..."
                '''
            }
        }
    }
    
    post {
        success {
            echo "✅ Deployment successful at http://localhost:8085"
        }
        failure {
            echo "❌ Deployment failed. Check logs."
            sh 'docker logs ${APP_NAME}-app --tail 50 2>/dev/null || true'
        }
    }
}
