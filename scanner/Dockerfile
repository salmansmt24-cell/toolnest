FROM debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends clamav clamav-daemon clamav-freshclam python3 ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY server.py /srv/server.py
RUN printf '%s\\n' \
  'DatabaseDirectory /var/lib/clamav' \
  'LogTime yes' \
  'Foreground yes' \
  'TCPSocket 3310' \
  'TCPAddr 127.0.0.1' \
  'User clamav' \
  'MaxFileSize 100M' \
  'StreamMaxLength 110M' \
  'MaxScanSize 250M' \
  'MaxRecursion 20' \
  'MaxFiles 10000' \
  > /etc/clamav/clamd.conf \
 && mkdir -p /var/lib/clamav /run/clamav \
 && chown -R clamav:clamav /var/lib/clamav /run/clamav
EXPOSE 8080
CMD ["python3","/srv/server.py"]
