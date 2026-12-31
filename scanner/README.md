# ToolNest ClamAV scanner service

This scanner is a separate Docker service, not a Vercel serverless function.

1. Build this folder as a Docker image and deploy it to a container host with HTTPS.
2. Configure ALLOWED_ORIGIN to the exact ToolNest production origin and preview origin used for testing.
3. Set NEXT_PUBLIC_CLAMAV_SCANNER_URL to the scanner HTTPS origin in Vercel Preview and redeploy.
4. Verify GET /health, then test with the harmless EICAR test file from the official EICAR website. Never test using real malware.

POST /scan accepts raw bytes, up to 100 MB. ClamAV signatures are refreshed at startup. Production requires persistent signature storage, resource limits, rate limiting, request authentication, HTTPS, monitoring and an abuse-control layer. Do not expose this service publicly without those controls.

Clean means no known signature was detected. Encrypted archives, scan limits, recursion limits and RAR variants can prevent complete inspection.
