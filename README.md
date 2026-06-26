# TrulyIndian — Next.js scaffold

## What's here

This is the backend foundation only — auth, DB connection, and the
core API routes (places + ratings + admin approve), rewritten as
Next.js App Router Route Handlers. No pages/UI yet — that's next.

## Setup

```bash
npx create-next-app@latest truly-indian --js --eslint --app --no-tailwind --no-src-dir
# then copy these files into the generated project, overwriting where they overlap
cd truly-indian
npm install
cp .env.example .env.local   # fill in real values
npm run dev
```

`JWT_SECRET` — generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## What changed vs. your old Express app

| Issue              | Old behavior                                                                        | New behavior                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Passwords          | stored in plaintext                                                                 | bcrypt-hashed, `password` field has `select:false` so it's never accidentally returned              |
| Sessions           | none — frontend just trusted `localStorage`                                         | signed httpOnly JWT cookie (`ti_session`), set/verified server-side                                 |
| Admin routes       | `/approve/:id` etc. had **no server-side check** — anyone could call them directly  | every admin route calls `requireAdmin()`, which reads and verifies the cookie before doing anything |
| DB connection      | `process.exit(1)` on failure (fine for a long-running server, fatal for serverless) | cached connection on `global`, reused across warm Vercel invocations, no `process.exit`             |
| Ratings            | embedded `userEmail` string per rating                                              | embedded `user: ObjectId` ref — email can change, this can't get out of sync                        |
| `mongoose` version | `^9.4.1` in package.json (doesn't exist)                                            | `^8.9.5`, the real current major                                                                    |

## Still to build (UI layer)

- `app/page.js` — home / browse places
- `app/places/[slug]/page.js` — place detail + subplaces + rating UI
- `app/login/page.js`, `app/register/page.js`
- `app/account/page.js`, `app/admin/page.js`
- `app/submit/page.js` — new place submission form
- Remaining admin routes: reject, subplace approve/reject/delete (same pattern as `approve/route.js` — copy the `requireAdmin()` check)
- Image uploads — don't write to local disk on Vercel (read-only, ephemeral filesystem). Use Cloudinary or Vercel Blob.

## Vercel deployment notes

- Set `MONGO_URI` and `JWT_SECRET` in Vercel's Environment Variables (Project Settings → Environment Variables), not just `.env.local`.
- Atlas: allow access from `0.0.0.0/0` in Network Access, since Vercel's serverless IPs aren't static (or use Atlas's Vercel integration for scoped access).
