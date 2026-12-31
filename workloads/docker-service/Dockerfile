# Multi-stage deterministic Node 24 Alpine service for BuildKit & container CI baselining.
FROM node:24-alpine AS builder
WORKDIR /build
COPY server.mjs ./
RUN node -e "import('node:crypto').then(c => console.log(c.createHash('sha256').update(process.version).digest('hex')))" > /build/build-stamp.txt \
  && mkdir -p /build/assets \
  && node -e "import('node:fs').then(fs => { for (let i = 0; i < 64; i++) fs.writeFileSync('/build/assets/chunk-' + i + '.bin', Buffer.alloc(65536, i)); })"

FROM node:24-alpine AS runtime
WORKDIR /app
COPY --from=builder /build/server.mjs ./server.mjs
COPY --from=builder /build/assets ./assets
RUN adduser -D -u 10001 benchuser && chown -R benchuser:benchuser /app
USER benchuser
EXPOSE 8080
CMD ["node", "server.mjs"]
