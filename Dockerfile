FROM nginx:1.25.2-alpine

WORKDIR /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx ./build/ ./

EXPOSE 80
