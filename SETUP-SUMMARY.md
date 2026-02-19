# Resume Generator - Docker Setup Summary

## Problem Solved

The original error when running `npm run dev` was:
```
❌ PDF generation failed: Error: Failed to launch the browser process!
```

This was caused by Puppeteer/Chromium compatibility issues on Apple Silicon (M2) Mac. The bundled Chromium was having issues with macOS system libraries.

## Solution: Docker

Running the application in Docker solves this because:
1. **Linux Environment**: The container runs Debian Linux with x64 Chromium
2. **All Dependencies**: System Chromium and all required libraries are pre-installed
3. **Consistent**: Works the same way across all platforms
4. **Isolated**: No conflicts with your Mac environment

## Current Status

✅ **Docker image built successfully**
✅ **Container running and connected to Redis**
✅ **Ready to process PDF generation jobs**

Container is running in detached mode with ID: `cb842c6f7b44`

## Quick Commands

### View Logs (Real-time)
```bash
docker logs -f resume-generator
```

### Stop the Container
```bash
docker stop resume-generator
docker rm resume-generator
```

### Restart the Container
```bash
docker stop resume-generator && docker rm resume-generator
docker run -d --name resume-generator --env-file .env resume-generator:latest
```

### Check Container Status
```bash
docker ps | grep resume-generator
```

## Configuration Changes Made

### `.env` File Updates
Changed Redis and webhook URLs to use `host.docker.internal` (Docker Desktop's special DNS name for the host machine):

```bash
# Before
REDIS_HOST=localhost
WEBHOOK_BASE_URL=http://localhost:3000

# After
REDIS_HOST=host.docker.internal
WEBHOOK_BASE_URL=http://host.docker.internal:3000
```

### Scripts Created
1. **`run-docker-simple.sh`** - Easiest way to run (uses .env file)
2. **`run-docker.sh`** - Alternative with explicit environment variables
3. **`DOCKER.md`** - Full documentation

## How It Works

```
┌─────────────┐
│   Your Mac  │
│             │
│  Redis      │◄────────┐
│  :6379      │         │
│             │         │
│  Backend    │◄────┐   │
│  :3000      │     │   │
└─────────────┘     │   │
                    │   │
┌───────────────────┼───┼────────┐
│   Docker Container│   │        │
│                   │   │        │
│   resume-generator│   │        │
│   (Linux)         │   │        │
│                   │   │        │
│   Chromium ───────┼───┘        │
│   Puppeteer       │            │
│   Worker ─────────┘            │
│                                │
└────────────────────────────────┘
```

The container:
- Connects to Redis on your Mac via `host.docker.internal:6379`
- Listens for PDF generation jobs
- Generates PDFs using system Chromium
- Uploads to S3
- Sends webhooks to your backend at `host.docker.internal:3000`

## Testing PDF Generation

Once your backend sends a job to the `resume-pdf-generation` queue, you'll see logs like:

```
📥 Received PDF generation job: pdf-xxxxx
   Resume ID: xxxxx
   Template: ats-simple
🎨 Generating PDF...
[PDF Generator] Generating PDF with template: ats-simple
[PDF Generator] PDF generated successfully (12345 bytes)
✅ PDF generated and uploaded to S3
```

## Advantages of Docker Approach

1. **No M2/ARM64 issues** - Runs x64 Linux Chromium
2. **No macOS library conflicts** - Isolated environment
3. **Production-ready** - Same container can deploy to any server
4. **Easy updates** - Just rebuild the image
5. **Clean** - Doesn't pollute your Mac with dependencies

## Alternative: Fixing Native macOS Setup

If you really want to run natively on macOS (not recommended due to complexity):
1. Install Rosetta 2: `softwareupdate --install-rosetta`
2. Reinstall Puppeteer: `npm rebuild`
3. May need to download ARM64 Chromium manually
4. Configure additional launch flags

**Docker is much simpler and more reliable!**

## Next Steps

1. Trigger a PDF generation job from your backend
2. Monitor logs: `docker logs -f resume-generator`
3. Verify PDF uploads to S3
4. Check webhook callbacks to backend

## Need to Make Code Changes?

1. Edit your TypeScript files in `src/`
2. Rebuild the Docker image:
   ```bash
   docker build -t resume-generator:latest .
   ```
3. Restart the container:
   ```bash
   docker stop resume-generator && docker rm resume-generator
   docker run -d --name resume-generator --env-file .env resume-generator:latest
   ```

Or use the helper script:
```bash
docker stop resume-generator && docker rm resume-generator
./run-docker-simple.sh
```
