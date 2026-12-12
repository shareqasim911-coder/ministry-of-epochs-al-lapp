/**
 * Adversarial Security Rules Specification Runner ("Dirty Dozen" verification suite).
 * Intended to verify with @firebase/rules-unit-testing against Firestore Emulator if installed locally.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified email create user profile',
    collectionPath: '/users/alice',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'alice',
      displayName: 'Alice',
      email: 'alice@example.com',
      preferredMapTheme: 'atlas',
    },
  },
  {
    id: 2,
    name: 'Cross-user PII read on /users/alice by bob',
    collectionPath: '/users/alice',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket list query on /users',
    collectionPath: '/users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Ghost field isAdmin on /users/alice create',
    collectionPath: '/users/alice',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'alice',
      displayName: 'Alice',
      email: 'alice@example.com',
      preferredMapTheme: 'atlas',
      isAdmin: true,
    },
  },
  {
    id: 5,
    name: 'Identity spoofing ownerId != auth.uid on savedArticles',
    collectionPath: '/users/bob/savedArticles/art1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      ownerId: 'alice',
      articleId: 'art1',
      title: 'Test',
      url: 'https://ministryofepochs.wordpress.com/',
      category: 'History',
    },
  },
  {
    id: 6,
    name: 'Client timestamp forgery on quizResults',
    collectionPath: '/users/alice/quizResults/q1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      ownerId: 'alice',
      category: 'World Capitals',
      difficulty: 'beginner',
      score: 5,
      total: 5,
      mode: 'standard',
      createdAt: '2020-01-01T00:00:00Z',
    },
  },
  {
    id: 7,
    name: 'Orphaned subcollection write without /users/alice parent',
    collectionPath: '/users/alice/favoriteCountries/JPN',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      ownerId: 'alice',
      countryCode: 'JPN',
      countryName: 'Japan',
      region: 'Asia',
    },
  },
  {
    id: 8,
    name: 'ID poisoning with invalid characters',
    collectionPath: '/users/alice/savedArticles/bad$id!payload',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value poisoning on update with invalid theme enum',
    collectionPath: '/users/alice',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      preferredMapTheme: 'invalid-theme',
    },
  },
  {
    id: 10,
    name: 'Immutable createdAt mutation on savedArticles update',
    collectionPath: '/users/alice/savedArticles/art1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: {
      createdAt: '2025-01-01T00:00:00Z',
      notes: 'Updated',
    },
  },
  {
    id: 11,
    name: 'Unbounded array exhaustion on savedComparisons',
    collectionPath: '/users/alice/savedComparisons/c1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      ownerId: 'alice',
      title: 'Too many',
      countryCodes: ['USA', 'GBR', 'FRA', 'DEU', 'JPN', 'IND'],
      indicators: ['SP.POP.TOTL'],
    },
  },
  {
    id: 12,
    name: 'Out-of-bounds quiz score > total',
    collectionPath: '/users/alice/quizResults/q2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      ownerId: 'alice',
      category: 'Borders',
      difficulty: 'scholar',
      score: 99,
      total: 10,
      mode: 'standard',
    },
  },
];
