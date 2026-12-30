# Built from the root of the repository, because the API reads shared/knowledge.json:
#   docker build -f backend/Dockerfile -t farmacia-ai-api .
FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 KNOWLEDGE_FILE=/app/shared/knowledge.json
WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY shared /app/shared
COPY backend .
RUN DJANGO_DEBUG=true python manage.py collectstatic --noinput \
 && useradd --system app && mkdir /data && chown app /data
USER app
EXPOSE 8000
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_products && exec gunicorn config.wsgi --bind 0.0.0.0:${PORT:-8000} --workers 2"]
