# Production v19 web app (start.py + gunicorn). Coolify: set build context to repo root,
# Dockerfile path infra/coolify/Dockerfile, port 8000, domain https://framekit.us
FROM python:3.12-slim

WORKDIR /app

RUN pip install --no-cache-dir gunicorn==23.0.0

COPY start.py .
COPY index.html .
COPY landing ./landing
COPY studio ./studio
COPY account ./account
COPY assets ./assets
COPY guides ./guides
COPY system ./system
COPY wireframes ./wireframes
COPY phase1 ./phase1
COPY hub.html sitemap.xml robots.txt AUTH.md ./ 
COPY README.md AI-RULES.md ./

ENV PORT=8000
EXPOSE 8000

# FRAMEKIT_ORIGIN, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY required (see AUTH.md)
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "1", "--threads", "8", "start:production()"]