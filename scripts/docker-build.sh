#!/bin/bash

# Docker Build and Push Script - One Liner
# Usage: ./docker-build.sh [tag] [platform]
# Example: ./docker-build.sh latest
# Example: ./docker-build.sh v1.0.0 linux/amd64,linux/arm64

set -e

# Configuration
REGISTRY="ghcr.io"
IMAGE_NAME="rumah-laundry/accounting"
TAG=${1:-latest}
PLATFORM=${2:-linux/amd64,linux/arm64}

echo "🚀 Building Docker Image"
echo "========================"
echo "Registry: $REGISTRY"
echo "Image: $IMAGE_NAME"
echo "Tag: $TAG"
echo "Platform: $PLATFORM"
echo ""

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    exit 1
fi

# Setup buildx
echo "🔧 Setting up Docker Buildx..."
if ! docker buildx inspect multiarch &>/dev/null; then
    docker buildx create --name multiarch --use
else
    docker buildx use multiarch
fi
docker buildx inspect --bootstrap

# Build and push in one command
echo ""
echo "🏗️  Building and pushing image..."
docker buildx build \
    --platform $PLATFORM \
    -t $REGISTRY/$IMAGE_NAME:$TAG \
    -t $REGISTRY/$IMAGE_NAME:latest \
    --push \
    .

echo ""
echo "✅ Image pushed successfully!"
echo "   - $REGISTRY/$IMAGE_NAME:$TAG"
echo "   - $REGISTRY/$IMAGE_NAME:latest"
echo ""
echo "🎉 Done!"
echo ""
echo "To run the container:"
echo "  docker run -d \\"
echo "    -p 3000:3000 \\"
echo "    -e DB_HOST=your-db-host \\"
echo "    -e DB_PORT=3306 \\"
echo "    -e DB_USER=root \\"
echo "    -e DB_PASSWORD=yourpassword \\"
echo "    -e DB_NAME=accounting_db \\"
echo "    $REGISTRY/$IMAGE_NAME:latest"
