#!/bin/bash

# Resume Generator - Docker Run Script (using .env file)
# This script builds and runs the PDF generator worker in Docker

set -e

echo "🐳 Building Docker image..."
docker build -t resume-generator:latest .

echo ""
echo "🚀 Starting resume-generator container..."
docker run -it --rm \
  --name resume-generator \
  --env-file .env \
  resume-generator:latest

echo ""
echo "✅ Container stopped"
