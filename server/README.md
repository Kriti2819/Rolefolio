# CareerFlow AI backend

This is the Express API for CareerFlow AI. It provides a health-check
endpoint, a job-application creation endpoint, separate route and middleware
modules, and consistent JSON error responses. Prisma is configured for
PostgreSQL. User registration validates input, hashes passwords, and stores
users in PostgreSQL.

## Requirements

- Node.js 20 or newer
- npm

## Setup

From this directory, install dependencies and create your local environment
file:

```sh
npm install
Copy-Item .env.example .env
```

The `.env` file is for local configuration and is ignored by Git. Do not put
secrets in frontend files or commit them.

Set `DATABASE_URL` in `.env` to your PostgreSQL connection string before
running database commands. For the local PostgreSQL instance used in this
project, the template uses port `5433` and database `careerflow`. Replace
`YOUR_POSTGRES_PASSWORD` with the password you set for the `postgres` user.
If the password contains URL-reserved characters, percent-encode them in the
connection URL. The `.env.example` value is only a template and will not
connect until you replace its placeholder.
Set `JWT_SECRET` in `.env` to a private, random value of at least 32 characters.
You can generate one locally with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep both values in `.env`; never commit them or send them in chat.

## Database

The Prisma schema is in `prisma/schema.prisma`. It defines a user with a unique
email address, a password hash, and creation/update timestamps. It also defines
job applications with company and role names, optional job details and notes,
application dates, and a controlled application status.

`JobApplication.userId` is optional so applications can exist before user
ownership is wired into the API. When present, it references a `User`. Deleting
a user sets the linked applications' `userId` to `NULL`; it does not delete
those applications.

After PostgreSQL is available and `DATABASE_URL` points to it, create and apply
the job-application migration and generate the Prisma Client:

```sh
npx prisma migrate dev --name add_job_application
```

Prisma Client can be regenerated later with `npm run db:generate`.

Check that the backend can connect to the configured database:

```sh
npm run db:check
```

The app uses the shared Prisma Client instance in `src/db/prisma.js` for
database queries. Do not log or expose the database connection string.

## Run

```sh
npm run dev
```

The API listens on port `3000` by default. Check it at
`http://localhost:3000/api/health`. Set `PORT` in `.env` to use another port.

Unknown routes return a JSON `404` response. Invalid JSON request bodies return
a JSON `400` response. Unexpected server errors are logged on the backend and
return a generic `500` response; internal error details are not sent to clients.


## Job applications API

`POST /api/applications` creates a job application. `companyName` and `jobTitle`
are required. `jobUrl`, `jobDescription`, `status`, `appliedAt`, and `notes` are
optional. If omitted, `status` defaults to `SAVED`; the other optional database
fields are stored as `NULL`. The status must be one of the values in
`ApplicationStatus` in `prisma/schema.prisma`. `appliedAt`, when supplied, must
be an ISO date-time. The API does not accept `userId`; ownership will be handled
when authentication and authorization are implemented.

A successful request returns `201` with the created application under
`data.application`. Invalid request bodies return `400` with validation details.

## Authentication API

`POST /api/auth/register` creates a user. Send a JSON body containing `email`
and `password`. Emails are normalized to lowercase. Passwords must be at least
8 characters and no more than 72 UTF-8 bytes (bcrypt's input limit).

Successful registration returns `201` with the user's ID, email, and creation
time. It never returns the password or password hash. Invalid input returns
`400`; an email already in use returns `409`.

`POST /api/auth/login` accepts the same `email` and `password` fields. A
successful login returns `200` with the user's ID and email plus a signed
one-hour JWT. The token subject (`sub`) is the user's ID. Invalid credentials
return the same `401` response whether the email is unknown or the password is
incorrect. The API requires `JWT_SECRET` to sign tokens. Protected routes and
login rate limiting are not implemented yet, so do not expose this API publicly
as a finished authentication system.

## Test

```sh
npm test
```

The authentication integration test uses the configured database. It creates
a uniquely named temporary user and deletes it after verifying registration,
password hashing, login tokens, invalid credentials, and duplicate-email
behavior.
