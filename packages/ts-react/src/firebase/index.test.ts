import { describe, expect, it } from 'vitest';

import * as firebaseEntry from './index';

describe('firebase entry', () => {
  it('exports the Firebase helpers', () => {
    // Act
    const exportedNames = Object.keys(firebaseEntry).sort();

    // Assert
    expect(exportedNames).toEqual(['FirebaseAuthenticatedHttpClient', 'FirebaseClient']);
  });
});
