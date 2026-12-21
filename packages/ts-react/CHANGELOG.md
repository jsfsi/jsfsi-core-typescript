# Changelog — @jsfsi-core/ts-react

## 3.0.1

### Breaking: the Firebase helpers moved to `@jsfsi-core/ts-react/firebase`

The root entry used to import `firebase/compat/auth`, so every app that used any part of this package bundled Firebase and had to install it, even without using Firebase. The Firebase helpers now live behind their own entry point:

- `FirebaseClient`
- `FirebaseConfig` (type)
- `FirebaseAuthenticatedHttpClient`

Everything else is unchanged and still imported from `@jsfsi-core/ts-react`, including `AuthProvider`, `AuthenticationAdapter`, `AuthClient`, `User` and the auth failures.

Also in this release:

- `firebase` is now an **optional** peer dependency (`peerDependenciesMeta`). Apps that don't use the Firebase helpers no longer need to install it.
- The package is marked `"sideEffects": false`, so bundlers can drop the exports you don't use.
- `@jsfsi-core/ts-crossplatform` is now a **peer** dependency (`^2`) instead of a regular one. Your app and this package share one `Failure` class, so `instanceof` checks on failures keep working. (2.x listed it as a local `file:` path, so a plain install failed with `Cannot find package '@jsfsi-core/ts-crossplatform'`.)
- Class and function names are kept in the build (no minification), so `SignInFailure.name` and the other failure names read correctly in logs.
- `exports` has a `default` condition and exposes `./package.json`.

### Migration from 2.x

1. Update the dependency:

   ```json
   "@jsfsi-core/ts-react": "3.0.1"
   ```

2. Import the Firebase helpers from the subpath:

   ```diff
   -import { AuthenticationAdapter, FirebaseClient, type FirebaseConfig, type User } from '@jsfsi-core/ts-react';
   +import { AuthenticationAdapter, type User } from '@jsfsi-core/ts-react';
   +import { FirebaseClient, type FirebaseConfig } from '@jsfsi-core/ts-react/firebase';
   ```

   Same for `FirebaseAuthenticatedHttpClient`. The package's type definitions, the root entry and the subpath alike, need `"moduleResolution": "bundler"` in your `tsconfig.json` (the default for Vite projects).

3. Install `@jsfsi-core/ts-crossplatform` alongside, if your app doesn't depend on it already:

   ```bash
   npm install @jsfsi-core/ts-crossplatform
   ```

4. If you use the Firebase helpers, keep `firebase` (`>=12`) in your dependencies. If you don't, you can remove it.

No other code changes are needed.
