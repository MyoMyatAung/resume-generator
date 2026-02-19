#!/bin/bash

# Resume Generator - Docker Run Script
# This script builds and runs the PDF generator worker in Docker

set -e

echo "🐳 Building Docker image..."
docker build -t resume-generator:latest .

echo ""
echo "🚀 Starting resume-generator container..."
docker run -it --rm \
  --name resume-generator \
  -e REDIS_URL=redis://host.docker.internal:6379 \
  -e REDIS_HOST=host.docker.internal \
  -e REDIS_PORT=6379 \
  -e REDIS_PASSWORD= \
  -e REDIS_USERNAME= \
  -e REDIS_TLS=false \
  -e QUEUE_NAME=resume-pdf-generation \
  -e AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-}" \
  -e AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-}" \
  -e AWS_REGION=ap-southeast-1 \
  -e S3_BUCKET_NAME=tilla-resume-analyzer-bucket \
  -e WEBHOOK_BASE_URL=http://host.docker.internal:3000 \
  resume-generator:latest

echo ""
echo "✅ Container stopped"
