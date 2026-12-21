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

   Same for `FirebaseAuthenticatedHttpClient`. The subpath needs `moduleResolution` set to `bundler`, `node16` or `nodenext` in your `tsconfig.json` (the default for Vite projects).

3. If you use the Firebase helpers, keep `firebase` (`>=12`) in your dependencies. If you don't, you can remove it.

No other code changes are needed.
