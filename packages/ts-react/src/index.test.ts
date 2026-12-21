import { describe, expect, it, vi } from 'vitest';

const { firebaseImportedFailure } = vi.hoisted(() => ({
  firebaseImportedFailure: () => {
    throw new Error('The root entry must not import firebase; use @jsfsi-core/ts-react/firebase');
  },
}));

vi.mock('firebase/app', firebaseImportedFailure);
vi.mock('firebase/auth', firebaseImportedFailure);
vi.mock('firebase/compat/app', firebaseImportedFailure);
vi.mock('firebase/compat/auth', firebaseImportedFailure);

describe('root entry', () => {
  it('loads without importing firebase', async () => {
    // Act
    const loading = import('./index');

    // Assert
    await expect(loading).resolves.toHaveProperty('AuthProvider');
  });

  it('does not export the Firebase helpers, which live in @jsfsi-core/ts-react/firebase', async () => {
    // Arrange
    const firebaseExports = ['FirebaseClient', 'FirebaseAuthenticatedHttpClient'];

    // Act
    const exportedNames = Object.keys(await import('./index'));

    // Assert
    expect(exportedNames.filter((name) => firebaseExports.includes(name))).toEqual([]);
  });
});
