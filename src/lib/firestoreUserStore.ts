import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BookmarkedEventRecord,
  FavoriteCountryRecord,
  MapTheme,
  QuizResultRecord,
  SavedArticleRecord,
  SavedComparisonRecord,
  UserProfileRecord,
} from '../types/platform';

function safeId(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || 'item';
}

function isExcludedCode(code: string): boolean {
  const upper = code.trim().toUpperCase();
  return upper === 'ISR' || upper === '376' || upper === 'ISRAEL';
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const uid = safeId(user.uid);
  const ref = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as Partial<UserProfileRecord>;
      return {
        uid,
        displayName: data.displayName || user.displayName || 'Explorer',
        email: data.email || user.email || '',
        photoURL: data.photoURL || user.photoURL || undefined,
        preferredMapTheme: data.preferredMapTheme || 'atlas',
        preferredContinent: data.preferredContinent || 'All',
      };
    }

    const payload = {
      uid,
      displayName: (user.displayName || 'Explorer').slice(0, 120),
      email: (user.email || 'unknown@example.com').slice(0, 254),
      ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 512) } : {}),
      preferredMapTheme: 'atlas' as MapTheme,
      preferredContinent: 'All',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return {
      uid,
      displayName: payload.displayName,
      email: payload.email,
      photoURL: user.photoURL || undefined,
      preferredMapTheme: 'atlas',
      preferredContinent: 'All',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  updates: { preferredMapTheme?: MapTheme; preferredContinent?: string; displayName?: string }
): Promise<void> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}`;
  try {
    const cleanUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.preferredMapTheme) cleanUpdates.preferredMapTheme = updates.preferredMapTheme;
    if (updates.preferredContinent) {
      cleanUpdates.preferredContinent = updates.preferredContinent.slice(0, 40);
    }
    if (updates.displayName) cleanUpdates.displayName = updates.displayName.slice(0, 120);
    await updateDoc(doc(db, 'users', cleanUid), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listSavedArticles(uid: string): Promise<SavedArticleRecord[]> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/savedArticles`;
  try {
    const q = query(
      collection(db, 'users', cleanUid, 'savedArticles'),
      where('ownerId', '==', cleanUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedArticleRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveArticleBookmark(
  uid: string,
  item: { articleId: string; title: string; url: string; category: string; notes?: string }
): Promise<void> {
  const cleanUid = safeId(uid);
  const cleanArtId = safeId(item.articleId);
  const path = `users/${cleanUid}/savedArticles/${cleanArtId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'savedArticles', cleanArtId), {
      ownerId: cleanUid,
      articleId: cleanArtId,
      title: item.title.slice(0, 240),
      url: item.url.startsWith('https://') ? item.url.slice(0, 512) : 'https://ministryofepochs.wordpress.com/',
      category: (item.category || 'Article').slice(0, 80),
      ...(item.notes ? { notes: item.notes.slice(0, 1000) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedArticle(uid: string, articleId: string): Promise<void> {
  const cleanUid = safeId(uid);
  const cleanArtId = safeId(articleId);
  const path = `users/${cleanUid}/savedArticles/${cleanArtId}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'savedArticles', cleanArtId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listFavoriteCountries(uid: string): Promise<FavoriteCountryRecord[]> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/favoriteCountries`;
  try {
    const q = query(
      collection(db, 'users', cleanUid, 'favoriteCountries'),
      where('ownerId', '==', cleanUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FavoriteCountryRecord)
      .filter((c) => !isExcludedCode(c.countryCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFavoriteCountry(
  uid: string,
  country: { countryCode: string; countryName: string; region: string }
): Promise<void> {
  const code = safeId(country.countryCode).toUpperCase();
  if (isExcludedCode(code) || isExcludedCode(country.countryName)) return;
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/favoriteCountries/${code}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'favoriteCountries', code), {
      ownerId: cleanUid,
      countryCode: code.slice(0, 16),
      countryName: country.countryName.slice(0, 120),
      region: (country.region || 'World').slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeFavoriteCountry(uid: string, countryCode: string): Promise<void> {
  const cleanUid = safeId(uid);
  const code = safeId(countryCode).toUpperCase();
  const path = `users/${cleanUid}/favoriteCountries/${code}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'favoriteCountries', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listBookmarkedEvents(uid: string): Promise<BookmarkedEventRecord[]> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/bookmarkedEvents`;
  try {
    const q = query(
      collection(db, 'users', cleanUid, 'bookmarkedEvents'),
      where('ownerId', '==', cleanUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BookmarkedEventRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBookmarkedEvent(
  uid: string,
  ev: { eventId: string; title: string; era: string; yearLabel: string }
): Promise<void> {
  const cleanUid = safeId(uid);
  const cleanId = safeId(ev.eventId);
  const path = `users/${cleanUid}/bookmarkedEvents/${cleanId}`;
  try {
    await setDoc(doc(db, 'users', cleanUid, 'bookmarkedEvents', cleanId), {
      ownerId: cleanUid,
      eventId: cleanId,
      title: ev.title.slice(0, 220),
      era: ev.era.slice(0, 80),
      yearLabel: ev.yearLabel.slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeBookmarkedEvent(uid: string, eventId: string): Promise<void> {
  const cleanUid = safeId(uid);
  const cleanId = safeId(eventId);
  const path = `users/${cleanUid}/bookmarkedEvents/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'bookmarkedEvents', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listSavedComparisons(uid: string): Promise<SavedComparisonRecord[]> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/savedComparisons`;
  try {
    const q = query(
      collection(db, 'users', cleanUid, 'savedComparisons'),
      where('ownerId', '==', cleanUid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as SavedComparisonRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveComparison(
  uid: string,
  comp: { title: string; countryCodes: string[]; indicators: string[] }
): Promise<string> {
  const cleanUid = safeId(uid);
  const filteredCodes = comp.countryCodes
    .map((c) => c.trim().toUpperCase())
    .filter((c) => c && !isExcludedCode(c))
    .slice(0, 4);
  if (filteredCodes.length < 2) {
    throw new Error('Comparison requires at least 2 valid country codes.');
  }
  const filteredIndicators = comp.indicators.slice(0, 10);
  const path = `users/${cleanUid}/savedComparisons`;
  try {
    const ref = await addDoc(collection(db, 'users', cleanUid, 'savedComparisons'), {
      ownerId: cleanUid,
      title: comp.title.slice(0, 160),
      countryCodes: filteredCodes,
      indicators: filteredIndicators.length > 0 ? filteredIndicators : ['SP.POP.TOTL'],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteComparison(uid: string, comparisonId: string): Promise<void> {
  const cleanUid = safeId(uid);
  const cleanId = safeId(comparisonId);
  const path = `users/${cleanUid}/savedComparisons/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', cleanUid, 'savedComparisons', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listQuizResults(uid: string): Promise<QuizResultRecord[]> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/quizResults`;
  try {
    const q = query(
      collection(db, 'users', cleanUid, 'quizResults'),
      where('ownerId', '==', cleanUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as QuizResultRecord) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordQuizResult(
  uid: string,
  result: Omit<QuizResultRecord, 'ownerId' | 'id'>
): Promise<string> {
  const cleanUid = safeId(uid);
  const path = `users/${cleanUid}/quizResults`;
  const total = Math.max(1, Math.min(50, Math.round(result.total)));
  const score = Math.max(0, Math.min(total, Math.round(result.score)));
  try {
    const ref = await addDoc(collection(db, 'users', cleanUid, 'quizResults'), {
      ownerId: cleanUid,
      category: result.category.slice(0, 64),
      difficulty: result.difficulty,
      score,
      total,
      mode: result.mode,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
