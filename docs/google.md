# Optional Sign in with Google

Campus exploration and password sign-in work without Google. Google is confined to /admin.html and is disabled until the server receives GOOGLE_CLIENT_ID. The button uses Google Identity Services. There is no embedded secret and no credential is required for rendering or routing.

1. In the institution's Google Cloud project configure the consent screen and a Web OAuth client. Register the exact JavaScript origins, e.g. http://localhost:8080 for local testing and the actual HTTPS host for production. Add authorized test users if needed. This popup flow does not need an OAuth client secret in the app.
2. In a private terminal run the commands below for a college user. Replace the example values. Obtain the account's stable Google subject ID from an institutionally verified identity record. Email matching alone never grants a role. The admin role uses password authentication only.
3. Set GOOGLE_CLIENT_ID on the server and restart. Visit /admin.html from an authorized origin. Google access needs an internet connection and a browser that permits its popup. The client challenge is valid for five minutes and the server session for one hour. Reload to obtain a fresh challenge.

PowerShell example

    node backend/server.mjs user student@example.org student
    node backend/server.mjs link-google student@example.org VERIFIED_GOOGLE_SUBJECT
    $env:GOOGLE_CLIENT_ID = "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com"
    node backend/server.mjs

For Docker, pass the client ID at runtime and use the same persistent volume for provisioning. For systemd add it via a service environment override. Never publish the SQLite store, generated passwords or user identifiers with the source.

The browser posts the credential to the same origin. The verifier uses Google's published key set, issuer, client audience, signature, expiry, issued-at window, challenge nonce and verified email. The database must match both subject and email. Only non-admin roles can sign in with Google. Offline tests use disposable local provider keys. This cannot confirm live Google consent, client ownership, browser popup policy or the configured domain.

[Google web client configuration](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) and [server verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
