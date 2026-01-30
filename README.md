# CI/CD Pipeline for Node.js App on AWS Fargate using Terraform and GitHub Actions

This repository contains the code and configuration for deploying a containerized Node.js application to AWS ECS Fargate. Infrastructure is provisioned using Terraform, and CI/CD is automated via GitHub Actions. The solution emphasizes security (OIDC, least privilege), high availability (multi-AZ), and minimal downtime.

## Project Overview

A simple Node.js web app built with Express.js is containerized with Docker and deployed to AWS Fargate. Terraform handles IaC for VPC, ECR, ECS, ALB, and security resources. GitHub Actions provides automated CI/CD, pushing updates to ECR and deploying to ECS on main branch pushes.

The app exposes endpoints:
- `/`: "Hello from Node server! Chalani"
- `/health`: "OK - Application is healthy!" (for ALB health checks)
- `/region`: Current AWS account and region
- `/buckets`: List of S3 buckets

## Project Goals
- Deploy a Node.js app on AWS Fargate.
- Containerize the application with Docker.
- Automate infrastructure provisioning with Terraform.
- Implement CI/CD using GitHub Actions.
- Follow security best practices (OIDC authentication, least-privilege IAM) and high availability (multi-AZ deployment).

## Architecture Diagram (textual representation)
(GitHub Push → Build Docker → Push to ECR → Update ECS Task → Deploy to Fargate → Live on ALB)


## Prerequisites
- AWS account with permissions for ECS, ECR, VPC, ALB, and IAM.
- Terraform installed (v1.0+).
- Docker installed.
- GitHub account with OIDC configured for AWS (see security section).
- Node.js 18+ for local development.

## Setup Instructions

```bash
1. Application Setup

Navigate to /app.
Install dependencies: npm install.
Run locally: node server.js (access at http://localhost:8080).

2. Docker Containerization

Build the Docker image: docker build -t chalani-node-app .
Run locally: docker run -p 8080:8080 chalani-node-app
Test endpoints in a browser.

3. Terraform Infrastructure

Navigate to /terraform.
Initialize: terraform init
Plan: terraform plan
Apply: terraform apply (creates VPC, subnets, NAT Gateways, security groups, ECR, ECS cluster/task/service, ALB).
Outputs: ALB DNS, ECR URL, ECS cluster name.

Key Resources:

VPC: chalani-node-app-vpc (CIDR 10.0.0.0/16, multi-AZ).
Subnets: Public for ALB, private for ECS.
Security Groups: ALB allows HTTP/80 from anywhere; ECS allows 8080 from ALB.
ECR: Private repo with scan-on-push.
ECS: Fargate cluster, task (0.25 vCPU, 0.5 GB), service (desired count=2).
ALB: Listens on 80, forwards to 8080, health checks on /health.

4. CI/CD Pipeline

Workflow: .github/workflows/deploy.yml
Triggers on push to main.
Steps:
Checkout code.
Build and push Docker image to ECR.
Update ECS task definition.
Deploy to ECS service.
Wait for stability.


Configure OIDC in AWS IAM for secure GitHub Actions access (no stored keys).
5. Deployment and Testing

Push to main to trigger CI/CD.
Access the app via ALB DNS (http://chalani-node-app-alb-123456789.us-east-1.elb.amazonaws.com).
Verify ECS tasks (2 running in private subnets).
Test endpoints and health checks.

High Availability & Security

HA: Multi-AZ (us-east-1a/b), 2 ECS tasks, ALB distribution, rolling updates (min 50%, max 200%).
Security: OIDC for GitHub, least-privilege IAM (S3 list, STS), security groups, ECR scanning, CloudWatch logs (7-day retention).

Troubleshooting

Terraform errors: Check AWS credentials and region (us-east-1).
CI/CD failures: Verify OIDC setup and ECR permissions.
Costs: Monitor Free Tier usage; destroy resources with terraform destroy.

Conclusion
This project demonstrates a production-ready, automated deployment pipeline following AWS best practices. For full documentation, see the assignment report PDF in the repo.
