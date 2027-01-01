# ToolNest ClamAV scanner service

This scanner is a separate Docker service, not a Vercel serverless function.

1. Build this folder as a Docker image and deploy it to a container host with HTTPS.
2. Configure ALLOWED_ORIGIN to the exact ToolNest origin (use the Preview deployment origin for testing).
3. Set the same random 32+ character secret as CLAMAV_SCANNER_SECRET on the scanner host and Vercel Preview. Set CLAMAV_ALLOWED_ORIGIN to the exact Preview origin and NEXT_PUBLIC_CLAMAV_SCANNER_URL to the scanner HTTPS origin, then redeploy. The app issues five-minute HMAC-signed upload tokens; the scanner validates signature, expiry and origin. Never expose the signing secret as a NEXT_PUBLIC variable.
4. Verify GET /health, then test with the harmless EICAR test file from the official EICAR website. Never test using real malware.

POST /scan accepts raw bytes, up to 100 MB. ClamAV signatures are refreshed at startup. Production requires persistent signature storage, resource limits, rate limiting, request authentication, HTTPS, monitoring and an abuse-control layer. Do not expose this service publicly without those controls.

Clean means no known signature was detected. Encrypted archives, scan limits, recursion limits and RAR variants can prevent complete inspection.
