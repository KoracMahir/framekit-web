# Production v19 web app (start.py + gunicorn). Coolify: build context = repo root,
# Dockerfile path infra/coolify/Dockerfile, port 8000.
#
# Node stage: Studio-quality MCP compose via mcp/render_studio.mjs (same renderer as the editor).
FROM node:22-bookworm-slim AS node_deps
WORKDIR /deps
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    python3 make g++ pkg-config \
    libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev \
  && rm -rf /var/lib/apt/lists/*
COPY packages/renderer/package.json ./
RUN npm install canvas@3 sharp@0.33 jsdom@26 --no-save

FROM python:3.12-slim-bookworm

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    curl ca-certificates \
    libcairo2 libpango-1.0-0 libjpeg62-turbo libgif7 librsvg2-2 \
  && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && pip install --no-cache-dir gunicorn==23.0.0 "psycopg[binary]==3.2.3" "pillow==11.1.0" \
  && rm -rf /var/lib/apt/lists/*

COPY --from=node_deps /deps/node_modules /app/node_modules

COPY start.py store.py admin_auth.py mail.py mail_templates.py creem.py \
  mcp_compose.py mcp_http.py mcp_memory.py mcp_plans.py mcp_studio_catalog.py mcp_studio_project.py .
COPY mcp ./mcp
COPY packages/renderer/scripts packages/renderer/scripts
COPY infra/coolify/schema.sql infra/coolify/schema.sql
COPY infra/email infra/email
COPY index.html .
COPY landing ./landing
COPY studio ./studio
COPY account ./account
COPY admin ./admin
COPY assets ./assets
COPY guides ./guides
COPY system ./system
COPY wireframes ./wireframes
COPY phase1 ./phase1
COPY hub.html sitemap.xml robots.txt AUTH.md ./ 
COPY README.md AI-RULES.md ./

ENV PORT=8000
ENV FRAMEKIT_NODE=/usr/bin/node
EXPOSE 8000

CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "1", "--threads", "8", "start:production()"]