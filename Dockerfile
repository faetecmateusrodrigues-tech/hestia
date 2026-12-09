# syntax=docker/dockerfile:1

# --- Frontend build ---------------------------------------------------------
FROM node:22-slim AS web

WORKDIR /app
RUN npm install --global pnpm@11.25.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY index.html tsconfig.json vite.config.ts vitest.config.ts ./
COPY public ./public
COPY src ./src
RUN pnpm build

# --- API runtime ------------------------------------------------------------
FROM python:3.12-slim AS api

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY backend ./backend
RUN pip install --upgrade pip && pip install -e "./backend[postgres]"

COPY --from=web /app/dist ./dist

RUN useradd --create-home --uid 10001 hestia \
    && chown -R hestia:hestia /app
USER hestia

WORKDIR /app/backend
ENV PORT=8000
EXPOSE 8000

# Migrates, creates the first admin and seeds demo data before starting.
CMD ["sh", "-c", "python -m app.cli init && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
