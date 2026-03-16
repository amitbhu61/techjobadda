# EC2 Deployment — Step by Step

## Prerequisites
- EC2 instance (Amazon Linux 2023 / AL2) with Java 17, Nginx installed
- RDS PostgreSQL accessible from EC2 security group
- Domain `api.techcareeradda.com` pointing to EC2 public IP

---

## 1. Install Java & Nginx (if not done)
```bash
sudo yum install -y java-17-amazon-corretto nginx
sudo systemctl enable nginx
```

## 2. Create app directory
```bash
sudo mkdir -p /opt/techjobadda
sudo chown ec2-user:ec2-user /opt/techjobadda
```

## 3. Upload JAR from your local machine
```powershell
# Run this from your Windows machine (PowerShell):
scp -i "your-key.pem" F:\Techjobadda\target\techjobadda-0.0.1-SNAPSHOT.jar ec2-user@<EC2_PUBLIC_IP>:/opt/techjobadda/
```

## 4. Upload Firebase service account key
```powershell
# Run this from your Windows machine:
scp -i "your-key.pem" C:\key\firebase-service-account.json ec2-user@<EC2_PUBLIC_IP>:/tmp/
```
```bash
# On EC2:
sudo mkdir -p /etc/techjobadda
sudo mv /tmp/firebase-service-account.json /etc/techjobadda/
sudo chmod 600 /etc/techjobadda/firebase-service-account.json
```

## 5. Create environment file
```bash
sudo cp /opt/techjobadda/deploy/aws/techjobadda.env.example /etc/techjobadda/techjobadda.env
sudo chmod 600 /etc/techjobadda/techjobadda.env
# Edit with your actual values:
sudo nano /etc/techjobadda/techjobadda.env
```

## 6. Install systemd service
```bash
sudo cp /opt/techjobadda/deploy/aws/techjobadda.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable techjobadda
sudo systemctl start techjobadda

# Check status:
sudo systemctl status techjobadda
# View logs:
sudo journalctl -u techjobadda -f
```

## 7. Configure Nginx
```bash
sudo cp /opt/techjobadda/deploy/aws/nginx-api.techcareeradda.com.conf /etc/nginx/conf.d/
sudo nginx -t
sudo systemctl restart nginx
```

## 8. SSL Certificate (Let's Encrypt)
```bash
sudo yum install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.techcareeradda.com
# Follow prompts — auto-renew is enabled by default
```

## 9. Verify
```bash
curl -s https://api.techcareeradda.com/api/jobs | head -c 200
```

---

## Updating the JAR (future deploys)
```powershell
# From Windows:
scp -i "your-key.pem" F:\Techjobadda\target\techjobadda-0.0.1-SNAPSHOT.jar ec2-user@<EC2_PUBLIC_IP>:/opt/techjobadda/
```
```bash
# On EC2:
sudo systemctl restart techjobadda
sudo journalctl -u techjobadda -f
```
