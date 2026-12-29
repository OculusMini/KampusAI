# Gmail activation draft

The admin Worker does not connect to the Gmail API and needs no OAuth client, refresh token, Gmail address secret, or Cloudflare Gmail secret.

After approving an application and issuing an activation code, press **Gmail taslağını aç**. The Worker checks that the code is still current and opens Gmail in a new tab with the applicant's address, a subject, and the one-time code filled in. Review the recipient and message in Gmail, then press **Gönder** yourself. Opening the draft does not send anything.

The code remains valid for the configured number of hours and can be used once. If a code expires or is replaced, create a new one and open a new draft. Treat the draft link as private because it carries the one-time code to Gmail.

For local preview, the admin page may display the code only when opened on `localhost` or `127.0.0.1`. The live admin page never displays the code directly.
