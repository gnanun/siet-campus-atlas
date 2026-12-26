FROM node:24-slim
WORKDIR /app
COPY server.mjs ops.mjs google.mjs schema.sql ./
COPY web web
RUN mkdir /state && chown node /state
ENV STORE=/state HOST=0.0.0.0 PORT=8080 SECURE=1
USER node
VOLUME /state
EXPOSE 8080
CMD ["node","server.mjs"]
