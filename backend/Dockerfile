FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY *.go ./
RUN CGO_ENABLED=0 go build -o /pirvp .

FROM alpine:3.22
RUN apk add --no-cache tzdata && adduser -D app && mkdir -p /app/uploads && chown app:app /app/uploads
WORKDIR /app
COPY --from=build /pirvp /usr/local/bin/pirvp
COPY flags ./flags
USER app
EXPOSE 8080
CMD ["pirvp"]
