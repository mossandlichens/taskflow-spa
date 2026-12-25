# Builds the app and serves it under /taskflow/. How to use it: README.md, "Run it with Docker".
FROM node:22.24.0-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts
COPY . .
ENV PUBLIC_BASE=/taskflow/
# The types are checked before this, in the Code check.
RUN npx vite build

FROM nginx:1.30.9-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
LABEL org.opencontainers.image.source="https://github.com/mossandlichens/taskflow-spa"
LABEL org.opencontainers.image.description="TaskFlow, a Kanban board that runs entirely in the browser"
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --start-interval=1s \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
