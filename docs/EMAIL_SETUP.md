# GrowPartner email setup

Configure SMTP on the server using `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM`, `AUTH_SECRET` and the public `APP_URL` / `NEXT_PUBLIC_APP_URL`. Use a verified sender domain and store credentials in the deployment environment; do not commit them or send them in chat. Ports and TLS settings must match the provider; port 465 uses implicit TLS, and 587 negotiates STARTTLS when offered by the provider.

`EMAIL_DELIVERY_MODE=direct` is the default. It sends mail during the request and logs delivery failures without logging OTPs or passwords. Queue mode is opt-in (`EMAIL_DELIVERY_MODE=queue`) and requires a working Redis and compatible worker deployment; enqueueing is not proof of email delivery. SMTP acceptance also is not proof of inbox delivery. Configure monitoring and check the sender's delivery logs.

New partner registrations and company-created partner or company-admin invitations send a single email containing a setup link and a six-digit OTP. The recipient sets their own password and enters the OTP on that page. The link and code expire after 30 minutes, and five failed attempts lock the code. Existing unexpired invitation links without a code cannot be used; request a replacement. Password resets use separate one-time links.

Public company requests remain pending until business-email OTP verification, after which they are sent for Super Admin review. After approval and workspace setup, a separate administrator invitation is sent, so this particular approval-driven flow still requires two emails at different stages. Partner application updates may also produce operational notification emails. SMTP delivery and retry are not guaranteed; check delivery logs.


Test with a sandbox SMTP server and isolated data before deployment. Never use real customer addresses in automated tests. Delivery depends on actual SMTP credentials, DNS and the provider's policies. The app does not configure external services or DNS automatically.
