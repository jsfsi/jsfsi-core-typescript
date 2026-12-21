import { describe, expect, it } from 'vitest';

import * as root from './index';

describe('root entry', () => {
  it('does not export the Firebase helpers, which live in @jsfsi-core/ts-react/firebase', () => {
    // Arrange
    const firebaseExports = ['FirebaseClient', 'FirebaseAuthenticatedHttpClient'];

    // Act
    const exportedNames = Object.keys(root);

    // Assert
    expect(exportedNames.filter((name) => firebaseExports.includes(name))).toEqual([]);
  });
});
