# ---------- Stage 1: test the game logic ----------
# The tests use only Node's standard library, so no npm install is needed.
FROM node:22-alpine AS test
WORKDIR /app
COPY package.json ./
COPY scripts/ scripts/
COPY src/ src/
# If any check fails, the image build stops here.
RUN npm test

# ---------- Stage 2: serve the tested files with nginx (non-root) ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine
LABEL org.opencontainers.image.title="Leapy" \
      org.opencontainers.image.description="Leapy word ladder game"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=test /app/src/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
