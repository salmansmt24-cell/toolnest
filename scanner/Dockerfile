FROM debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends clamav clamav-daemon clamav-freshclam python3 ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY server.py /srv/server.py
RUN mkdir -p /var/lib/clamav /run/clamav && chown -R clamav:clamav /var/lib/clamav /run/clamav
EXPOSE 8080
CMD ["python3","/srv/server.py"]
