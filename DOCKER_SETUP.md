# Docker Setup for Linera Buildathon

This project has been aligned with the [Linera buildathon template](https://github.com/linera-io/buildathon-template).

## Files Added/Modified

### New Files
- **`Dockerfile`**: Container definition with all dependencies (Rust, Node.js, Linera CLI)
- **`compose.yaml`**: Docker Compose configuration with required ports
- **`run.bash`**: Build and run script that starts all services
- **`.dockerignore`**: Excludes unnecessary files from Docker build
- **`pnpm-workspace.yaml`**: Fixes pnpm workspace configuration

### Modified Files
- **`web/vite.config.ts`**: Updated to use port 5173 (template requirement) and bind to 0.0.0.0
- **`README.md`**: Added Docker setup instructions

## Port Configuration

As per the Linera buildathon template:
- **5173**: Frontend (Vite dev server)
- **8080**: Linera faucet
- **9001**: Localnet validator's proxy
- **13001**: Localnet validator itself

## Usage

### Quick Start with Docker Compose

```bash
docker compose up --force-recreate
```

This will:
1. Build the Docker image with all dependencies
2. Install and build all contracts
3. Build all services
4. Start Linera localnet
5. Launch all backend services
6. Start the frontend

Access the application at:
- Frontend: http://localhost:5173
- GraphQL: http://localhost:4000/graphql
- Faucet: http://localhost:8080

### Manual Docker Build

```bash
# Build the image
docker build -t insightflow .

# Run the container
docker run -p 5173:5173 -p 8080:8080 -p 9001:9001 -p 13001:13001 insightflow
```

### Testing Locally (Without Docker)

The project still works locally. Just note:
- Frontend runs on port 3000 locally (or 5173 if you set it)
- Services use their default ports
- Make sure to have Linera CLI installed locally

## Healthcheck

The Dockerfile includes a healthcheck that waits for the frontend to be available on port 5173. This ensures the container is ready before marking it as healthy.

## Notes

- The `run.bash` script handles graceful error handling - if Linera CLI is not available, it continues with other services
- All services run in the background within the container
- Logs are written to `/tmp/*.log` files for debugging
- PIDs are saved to `/tmp/insightflow.pids` for cleanup

## Troubleshooting

**Port conflicts:**
```bash
# Check what's using the ports
netstat -ano | findstr :5173  # Windows
lsof -i :5173                 # Linux/Mac
```

**Docker build fails:**
- Ensure Docker has enough resources (memory, disk space)
- Check that all dependencies in Dockerfile are available
- Review build logs for specific errors

**Services not starting:**
- Check logs: `docker compose logs`
- Verify environment variables are set correctly
- Ensure Linera CLI is installed (or skip if not available)

