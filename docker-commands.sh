#!/bin/bash
# Quick reference commands for resume-generator Docker container

# View real-time logs
docker logs -f resume-generator

# Stop and remove container
docker stop resume-generator && docker rm resume-generator

# Rebuild and restart (after code changes)
docker build -t resume-generator:latest . && \
docker stop resume-generator && docker rm resume-generator && \
docker run -d --name resume-generator --env-file .env resume-generator:latest

# Check if container is running
docker ps | grep resume-generator

# View last 50 log lines
docker logs --tail 50 resume-generator

# Execute shell inside running container (for debugging)
docker exec -it resume-generator /bin/bash

# View container stats (CPU, memory usage)
docker stats resume-generator --no-stream

# View container details
docker inspect resume-generator

# Remove container and image (clean slate)
docker stop resume-generator && docker rm resume-generator && docker rmi resume-generator:latest
