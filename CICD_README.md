# TechJobAdda CI/CD Pipeline Documentation

## Overview

This project uses a complete CI/CD pipeline with:
- **Jenkins** - CI/CD orchestration
- **Docker** - Containerization
- **Ansible** - Deployment automation

## Project Structure

```
├── Jenkinsfile                    # Main Jenkins pipeline
├── docker-compose.yml             # Production Docker Compose
├── docker-compose.dev.yml         # Development Docker Compose
├── docker/
│   ├── Dockerfile.backend         # Spring Boot backend Dockerfile
│   ├── Dockerfile.frontend        # React frontend Dockerfile
│   ├── nginx.conf                 # Nginx main configuration
│   ├── default.conf               # Nginx server configuration
│   └── init-db.sql                # Database initialization script
├── ansible/
│   ├── ansible.cfg                # Ansible configuration
│   ├── deploy.yml                 # Main deployment playbook
│   ├── rollback.yml               # Rollback playbook
│   ├── inventory/
│   │   ├── staging.ini            # Staging server inventory
│   │   └── production.ini         # Production server inventory
│   ├── vars/
│   │   ├── common.yml             # Common variables
│   │   ├── staging.yml            # Staging variables
│   │   └── production.yml         # Production variables
│   └── templates/
│       └── env.j2                 # Environment template
└── .env.example                   # Environment variables template
```

## Prerequisites

### Jenkins Server Requirements
1. Jenkins 2.x with Blue Ocean plugin
2. Required plugins:
   - Docker Pipeline
   - Ansible
   - Pipeline
   - Git
   - Credentials Binding
   - Slack Notification (optional)
   - Email Extension (optional)

### Jenkins Tools Configuration
Configure the following in Jenkins Global Tool Configuration:
- **Maven**: Maven-3.9
- **NodeJS**: NodeJS-18
- **JDK**: JDK-17

### Required Jenkins Credentials
Create these credentials in Jenkins:

| Credential ID | Type | Description |
|---------------|------|-------------|
| `docker-registry-url` | Secret text | Docker registry URL |
| `docker-credentials` | Username/Password | Docker registry credentials |
| `deploy-server-ip` | Secret text | Deployment server IP |
| `database-url` | Secret text | Database JDBC URL |
| `database-username` | Secret text | Database username |
| `database-password` | Secret text | Database password |
| `firebase-project-id` | Secret text | Firebase project ID |
| `firebase-service-account` | Secret file | Firebase service account JSON |
| `ansible-ssh-key` | SSH Private Key | SSH key for deployment servers |

## Pipeline Stages

### 1. Checkout
- Clones the repository
- Captures commit information

### 2. Build & Test
- **Backend**: Maven compile, test, and package
- **Frontend**: npm install, lint, and build

### 3. Security Scan
- OWASP Dependency Check for backend
- npm audit for frontend

### 4. Docker Build
- Builds backend and frontend Docker images
- Tags with build number and 'latest'

### 5. Docker Push
- Pushes images to Docker registry

### 6. Deploy
- **Staging**: Automatic deployment on `develop` branch
- **Production**: Manual approval required on `master` branch

### 7. Health Check
- Verifies application is running correctly

## Local Development

### Using Docker Compose (Development)
```bash
# Start development services (PostgreSQL, Redis, pgAdmin)
docker-compose -f docker-compose.dev.yml up -d

# Access services:
# - PostgreSQL: localhost:5432
# - pgAdmin: localhost:5050
# - Redis: localhost:6379
# - Redis Commander: localhost:8081
```

### Using Docker Compose (Full Stack)
```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with your values

# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Manual Deployment with Ansible

### Deploy to Staging
```bash
cd ansible

# Deploy
ansible-playbook -i inventory/staging.ini deploy.yml \
  -e "docker_registry=your-registry.azurecr.io" \
  -e "backend_image=your-registry.azurecr.io/techjobadda-backend" \
  -e "frontend_image=your-registry.azurecr.io/techjobadda-frontend" \
  -e "image_tag=latest" \
  -e "environment=staging" \
  -e "database_url=jdbc:postgresql://db:5432/jobportal_db" \
  -e "database_username=postgres" \
  -e "database_password=your-password"
```

### Deploy to Production
```bash
ansible-playbook -i inventory/production.ini deploy.yml \
  -e "environment=production" \
  # ... other variables
```

### Rollback
```bash
ansible-playbook -i inventory/production.ini rollback.yml \
  -e "environment=production" \
  -e "rollback_tag=previous-version-tag"
```

## Environment-Specific Configuration

### Staging
- Debug logging enabled
- Swagger UI enabled
- Relaxed rate limiting
- Containerized database

### Production
- Info level logging
- Swagger UI disabled
- Strict rate limiting
- Managed database (external)
- SSL enabled

## Troubleshooting

### View Container Logs
```bash
# Backend logs
docker logs techjobadda-backend -f

# Frontend logs
docker logs techjobadda-frontend -f
```

### Access Container Shell
```bash
docker exec -it techjobadda-backend sh
docker exec -it techjobadda-frontend sh
```

### Health Check Endpoints
- Backend: `http://localhost:8085/actuator/health`
- Frontend: `http://localhost:80/health`
- API: `http://localhost:80/api/health`

## Security Considerations

1. **Secrets Management**: Never commit secrets to the repository
2. **Docker Images**: Use specific version tags in production
3. **Network**: Use internal Docker networks for inter-service communication
4. **SSL**: Enable SSL/TLS in production
5. **Firewall**: Restrict access to management ports

## Monitoring (Optional)

Add monitoring with Prometheus and Grafana:
```bash
docker-compose -f docker-compose.monitoring.yml up -d
```

## Backup

Database backup script is scheduled via cron:
```bash
# Backup runs at 2 AM daily (configured in Ansible vars)
```

## Support

For issues with the CI/CD pipeline, check:
1. Jenkins build logs
2. Docker container logs
3. Ansible deployment logs
4. Application health endpoints
