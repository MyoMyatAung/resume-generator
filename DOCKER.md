# Resume Generator - Docker Instructions

## Quick Start

### Option 1: Using the simple script (Recommended)
```bash
./run-docker-simple.sh
```

This will:
1. Build the Docker image
2. Run the container using your `.env` file
3. Connect to Redis and backend on your host machine using `host.docker.internal`

### Option 2: Manual Docker commands

**Build the image:**
```bash
docker build -t resume-generator:latest .
```

**Run the container:**
```bash
docker run -it --rm \
  --name resume-generator \
  --env-file .env \
  resume-generator:latest
```

## Important Notes

### Network Configuration
- The container uses `host.docker.internal` to access services running on your Mac (Redis, backend)
- Your `.env` should have `REDIS_HOST=host.docker.internal` and `WEBHOOK_BASE_URL=http://host.docker.internal:3000`
- Docker Desktop on Mac automatically provides `host.docker.internal` DNS resolution

### Environment Variables
The container needs these variables (already in your `.env`):
- `REDIS_HOST` - Redis server host (use `host.docker.internal` for local Redis)
- `REDIS_PORT` - Redis server port  
- `REDIS_URL` - Full Redis connection URL
- `AWS_ACCESS_KEY_ID` - AWS credentials for S3
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_REGION` - AWS region (ap-southeast-1)
- `S3_BUCKET_NAME` - S3 bucket name
- `WEBHOOK_BASE_URL` - Backend webhook URL (use `http://host.docker.internal:3000` for local backend)

### Stopping the Container
Press `Ctrl+C` to stop the running container.

### Viewing Logs
Since we use `-it` flags, logs will appear in your terminal in real-time.

### Running in Background (Detached Mode)
If you want to run in the background:
```bash
docker run -d \
  --name resume-generator \
  --env-file .env \
  --restart unless-stopped \
  resume-generator:latest
```

To view logs:
```bash
docker logs -f resume-generator
```

To stop:
```bash
docker stop resume-generator
docker rm resume-generator
```

## Current Status

The container is currently running in detached mode. You can:
- View logs: `docker logs -f resume-generator`
- Stop it: `docker stop resume-generator && docker rm resume-generator`
- Check status: `docker ps | grep resume-generator`

## Troubleshooting

### Redis Connection Issues
If you see "Error: connect ECONNREFUSED":
1. Make sure Redis is running: `redis-cli ping` should return `PONG`
2. Check that `REDIS_HOST=host.docker.internal` in `.env`
3. Make sure Redis is listening on all interfaces (check `redis.conf`)

### PDF Generation Success
The Docker container includes system Chromium and all required dependencies, so PDF generation works without the macOS Puppeteer errors you saw before.

### Rebuilding After Code Changes
After changing TypeScript code, rebuild and restart:
```bash
docker stop resume-generator
docker rm resume-generator
docker build -t resume-generator:latest .
docker run -d --name resume-generator --env-file .env resume-generator:latest
```

Or use the script:
```bash
docker stop resume-generator && docker rm resume-generator
./run-docker-simple.sh
```
