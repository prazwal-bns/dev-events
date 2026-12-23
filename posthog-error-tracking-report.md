# PostHog error tracking report

> ⚠️ **Needs your attention**
> - Before deploying, set `POSTHOG_PROJECT_ID` and the secret `HOG_PERSONAL_API_KEY` wherever the production `npm run build` runs.
> - Set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` in your deployment, at both build time and runtime.
> - No CI or deploy config was found, so your deploy path is not wired or tested.
> - No error has been triggered yet: check that one arrives in PostHog with a readable stack trace.

Uncaught errors in both the browser and the Next.js server are now set up to be sent to PostHog. The production build passed on this machine and uploaded source maps.

## What you still need to do

1. **Set the build variables** in your hosting or CI provider's environment variable and secret settings:

   | Name | Value | Kind |
   | --- | --- | --- |
   | `POSTHOG_PROJECT_ID` | `840038` | variable |
   | `HOG_PERSONAL_API_KEY` | a personal API key with `error_tracking:write` | secret |

   A key is already in your `.env.local`. To use a separate one for deployments, create it at https://us.posthog.com/source-maps-key.

   `POSTHOG_PROJECT_ID` turns the upload on. If it is set and there is no working login, **the build fails**.

2. **Set the app variables** `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`, for both `npm run build` and `npm run start`.

3. **Keep `posthog.json` committed** and present in the build. It gives the upload its host and project.

4. **If you later build on GitHub Actions, GitLab.com or Depot CI**, you can use short-lived logins instead of a stored key. Run this and have an organization admin approve it, then leave `HOG_PERSONAL_API_KEY` out of the job:

   ```bash
   npx hog ci setup --scope error_tracking:write
   ```

5. **If you build inside Docker**, pass the key as a BuildKit secret, not with `ARG` or `ENV`. Forward your CI's git variables with `ARG` and `ENV` so a release can link to a commit.

## How errors reach PostHog

| Where | How | File |
| --- | --- | --- |
| Browser, uncaught errors | `capture_exceptions: true` (already set before this run) | `instrumentation-client.ts` |
| Browser, React render errors | `posthog.captureException` with a fallback screen and retry button | `app/global-error.tsx` (new) |
| Server, uncaught errors | `posthog-node` with `enableExceptionAutocapture` | `lib/posthog-server.ts` (new) |
| Server, request errors | `onRequestError` | `instrumentation.ts` (new) |

The browser SDK was already set up. The server SDK, `posthog-node`, is new. A server render error may appear twice: once with server detail and once as a generic browser error.

## Source map upload

- **Files changed:** `next.config.ts`, `package.json`, `package-lock.json`, `.env.local`, `.env.example`
- **Build command:** `npm run build`
- **When it uploads:** the build is set up to upload wherever `POSTHOG_PROJECT_ID` and a PostHog login or `HOG_PERSONAL_API_KEY` are present. On this machine, `.env.local` provides them. Without `POSTHOG_PROJECT_ID`, the upload is skipped.

## Build check

`npm run build` **passed**, including the TypeScript check. It uploaded **47 symbol sets**, so your first ones have been sent to PostHog.

- 142 files were skipped because they had no PostHog chunk ID. These include `next dev` leftovers, build-time files and small wrapper files. The build still succeeded.
- The log did not name a release, so none is confirmed.
- The app was not run, and the symbol sets were not checked in the PostHog UI.

`npm install` shows peer dependency warnings between `eslint` 10 and the `eslint-config-next` plugins. They did not stop the install or the build.

## How to verify

1. Run `npm run build`, then `npm run start`.
2. Trigger an error.
3. Look for it in [Error tracking](https://us.posthog.com/project/840038/error_tracking), and check that the stack trace is readable.
4. Uploaded symbol sets appear in [Error tracking configuration](https://us.posthog.com/project/840038/error_tracking/configuration).
