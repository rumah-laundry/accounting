# Docker Deployment Guide

Panduan untuk build dan deploy aplikasi Accounting menggunakan Docker dengan support multi-architecture.

## Prerequisites

- Docker Engine 20.10+ dengan BuildKit enabled
- GitHub account dengan access ke GHCR (GitHub Container Registry)

## Environment Variables

Environment variables akan diatur saat runtime (bukan di Dockerfile):

| Variable | Description | Required |
|----------|-------------|----------|
| `DB_HOST` | Database host | Yes |
| `DB_PORT` | Database port | Yes (default: 3306) |
| `DB_USER` | Database user | Yes |
| `DB_PASSWORD` | Database password | Yes |
| `DB_NAME` | Database name | Yes |
| `NEXT_PUBLIC_APP_NAME` | App name | No (default: Accounting) |
| `NEXT_PUBLIC_APP_VERSION` | App version | No (default: 1.0.0) |

Contoh menjalankan container dengan env:
```bash
docker run -d \
  -p 3000:3000 \
  -e DB_HOST=your-db-host \
  -e DB_PORT=3306 \
  -e DB_USER=root \
  -e DB_PASSWORD=yourpassword \
  -e DB_NAME=accounting_db \
  ghcr.io/rumah-laundry/accounting:latest
```

## Build Multi-Architecture Image untuk GHCR

### 1. Login ke GitHub Container Registry

```bash
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin
```

> **Note:** GITHUB_TOKEN adalah Personal Access Token dengan scope `write:packages` dan `read:packages`

### 2. Setup Buildx Builder

```bash
# Create new builder instance
docker buildx create --name multiarch --use

# Bootstrap the builder
docker buildx inspect --bootstrap
```

### 3. Build dan Push Multi-Architecture Image

Build untuk multiple platform (AMD64 dan ARM64):

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t ghcr.io/rumah-laundry/accounting:latest \
  -t ghcr.io/rumah-laundry/accounting:v1.0.0 \
  --push .
```

> **Note:**
> - `linux/amd64` - untuk server Intel/AMD (AWS, GCP, DigitalOcean, dll)
> - `linux/arm64` - untuk server ARM (AWS Graviton, Raspberry Pi, Apple Silicon, dll)

### 4. Build untuk Single Platform (lokal testing)

```bash
# Build untuk AMD64 saja
docker buildx build \
  --platform linux/amd64 \
  -t ghcr.io/rumah-laundry/accounting:latest \
  --push .

# Atau build tanpa push (load ke local Docker untuk testing)
docker buildx build \
  --platform linux/amd64 \
  -t accounting:local \
  --load .
```

### 5. Testing Local Build

```bash
# Build local image
docker buildx build --platform linux/amd64 -t accounting:local --load .

# Run dengan environment variables
docker run -d \
  -p 3000:3000 \
  -e DB_HOST=localhost \
  -e DB_PORT=3306 \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=accounting_db \
  --name accounting-test \
  accounting:local
```

## Docker Compose (Local Development dengan MySQL)

### Setup Environment

1. Copy environment file:
```bash
cp .env.example .env
```

2. Edit `.env` dan isi dengan password yang kuat:
```env
MYSQL_ROOT_PASSWORD=root_password_yang_kuat
DB_PASSWORD=user_password_yang_kuat
```

### Jalankan dengan Docker Compose

```bash
# Jalankan semua service (app + mysql)
docker-compose up -d

# Cek status container
docker-compose ps

# Lihat logs
docker-compose logs -f app
docker-compose logs -f mysql

# Stop semua service
docker-compose down

# Stop dan hapus volumes (data akan hilang!)
docker-compose down -v
```

### Konfigurasi Docker Compose

Service yang berjalan:
| Service | Port | Deskripsi |
|---------|------|-----------|
| `app` | 3000 | Next.js application |
| `mysql` | 3306 | MySQL 8.0 database |

### Database Auto-Migration

Saat container MySQL pertama kali dibuat, file `database/migrations/001_initial_schema.sql` akan otomatis di-execute.

### Custom Database Host (External MySQL)

Jika ingin menggunakan MySQL yang sudah ada (bukan container), edit `.env`:
```env
DB_HOST=your-mysql-server.com  # atau IP address
DB_PORT=3306
DB_USER=accounting_user
DB_PASSWORD=yourpassword
DB_NAME=accounting_db
```

Lalu jalankan hanya app saja:
```bash
docker-compose up -d app
```

## Docker Compose Deployment

Ada 2 skenario deployment dengan Docker Compose:

### Scenario 1: VPS - Full Stack (App + MySQL)
Untuk deployment di VPS dengan MySQL container internal.

**File:** `docker-compose.yaml`

**Setup:**
```bash
# Copy dan edit environment
cp .env.example .env
# Edit .env - isi MySQL password dan DB credentials
```

**Run:**
```bash
docker-compose up -d
```

**Services:**
- `app` - Next.js application (port 3000)
- `mysql` - MySQL 8.0 (port 3306)

### Scenario 2: Local Development - External MySQL (Tailscale)
Untuk local development dengan MySQL yang sudah ada di VPS, diakses via Tailscale.

**File:** `docker-compose.tailscale.yaml`

**Setup:**
```bash
# Copy dan edit environment
cp .env.example .env
# Edit .env - uncomment bagian SCENARIO 2 dan isi password MySQL
```

**Run:**
```bash
docker-compose -f docker-compose.tailscale.yaml up -d
```

**Catatan:** Pastikan Tailscale aktif di laptop:
```bash
tailscale status
```

## Health Check

Aplikasi menyediakan health check endpoint:
- `GET /api/health` - Returns 200 jika aplikasi healthy

Docker akan otomatis merestart container jika health check gagal 3 kali berturut-turut.

## Troubleshooting

### Image tidak bisa di-pull
```bash
# Pastikan sudah login ke GHCR
docker login ghcr.io -u USERNAME -p $GITHUB_TOKEN

# Cek image tersedia
docker pull ghcr.io/rumah-laundry/accounting:latest
```

### Buildx error
```bash
# Re-create builder
docker buildx rm multiarch
docker buildx create --name multiarch --use
docker buildx inspect --bootstrap
```

### Platform tidak support
Jika mendapat error platform, pastikan QEMU terinstall:
```bash
docker run --rm --privileged multiarch/qemu-user-static --reset -p yes
```

## CI/CD dengan GitHub Actions

Buat file `.github/workflows/docker-build.yml`:

```yaml
name: Build and Push Docker Image

on:
  push:
    branches: [main]
    tags: ['v*']

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up QEMU
        uses: docker/setup-qemu-action@v3

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to GHCR
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          platforms: linux/amd64,linux/arm64
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```
