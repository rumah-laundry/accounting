#!/bin/bash
# One-liner Docker build and push to GHCR
# Usage: ./docker-build-one-liner.sh

docker buildx create --name multiarch --use 2>/dev/null || docker buildx use multiarch
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/rumah-laundry/accounting:latest --push .
