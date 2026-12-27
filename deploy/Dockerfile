FROM node:24-slim
WORKDIR /app
COPY package.json ./
COPY backend backend
COPY database database
COPY frontend frontend
COPY assets assets
COPY explore-campus explore-campus
RUN mkdir /state && chown node /state
ENV STORE=/state HOST=0.0.0.0 PORT=8080 SECURE=1
USER node
VOLUME /state
EXPOSE 8080
CMD ["node","backend/server.mjs"]
