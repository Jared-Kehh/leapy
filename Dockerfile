
# ---------- Stage 1: build and test the game ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY gen.js build.js check.js template.html ./
# Generates the word lists, builds index.html, then runs the smoke test.
# If the test fails, the image build fails.
RUN npm run build && npm test

# ---------- Stage 2: serve it with nginx (non-root) ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine
LABEL org.opencontainers.image.title="Leapy" \
      org.opencontainers.image.description="Leapy word ladder game"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/index.html /usr/share/nginx/html/index.html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
