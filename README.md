# Rolefolio

Rolefolio is a job application tracker built with React, Express, Prisma, and
PostgreSQL. You can add applications, view your list, update application
statuses, and delete entries.

## Run locally

1. Follow the [backend setup](server/README.md) to configure PostgreSQL and start
   the Express API.
2. In a separate terminal, run these commands from the project root:

   ```powershell
   cd web
   npm ci
   npm run dev
   ```

3. Open the local URL Vite prints.