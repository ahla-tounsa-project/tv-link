# Firebase setup — TV LINK

This guide is for the owner setting up the separate backend. Do not use any Firebase or Supabase project belonging to Ahla Tounsa or Zad Alkhair.

1. Open https://console.firebase.google.com/ and sign in.
2. Create a new project named `tv-link`.
3. Keep the project on the **Spark (no-cost)** plan. Do not add a billing account or upgrade to Blaze.
4. Register a Web app inside this Firebase project (the web app registration itself does not create a paid service).
5. Open Build → Realtime Database and create a database. Review the region before confirming.
6. Do not select test mode as a permanent configuration. Database rules must be configured before enabling the TV or phone clients.
7. Do not send passwords, service-account JSON, private keys, or billing details in chat. The Firebase web configuration is intended for client setup, but database rules are what protect the data.

## Free-plan guardrails

The current Spark Realtime Database allowance is 1 GB stored data, 10 GB/month downloads, and 100 simultaneous connections. If a Spark quota is exceeded, Firebase can disable the affected service until the quota resets. Monitor usage in the Firebase console.

## Stop conditions

Stop and send a screenshot if the console asks for a billing account, Blaze upgrade, paid product, or any unfamiliar confirmation. Do not accept it. Also stop before publishing database rules; the rules must be reviewed for the exact data model first.
