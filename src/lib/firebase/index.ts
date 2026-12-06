import { collection, doc, type CollectionReference, type DocumentReference } from 'firebase/firestore';
import { db } from './config';
import { categoryConverter, nomineeConverter, voteConverter } from './converters';
import type { Category, CategoryDoc, Nominee, NomineeDoc, Vote, VoteDoc } from '@/types/awards.types';

export {
  analyticsPromise,
  auth,
  db,
  storage,
  firebaseApp,
  isFirebaseConfigured,
} from './config';
export { categoryConverter, nomineeConverter, voteConverter } from './converters';

export const categoriesCollection = (): CollectionReference<Category, CategoryDoc> =>
  collection(db, 'categories').withConverter(categoryConverter);

export const categoryDocRef = (categoryId: string): DocumentReference<Category, CategoryDoc> =>
  doc(db, 'categories', categoryId).withConverter(categoryConverter);

export const nomineesCollection = (): CollectionReference<Nominee, NomineeDoc> =>
  collection(db, 'nominees').withConverter(nomineeConverter);

export const nomineeDocRef = (nomineeId: string): DocumentReference<Nominee, NomineeDoc> =>
  doc(db, 'nominees', nomineeId).withConverter(nomineeConverter);

export const votesCollection = (): CollectionReference<Vote, VoteDoc> =>
  collection(db, 'votes').withConverter(voteConverter);

export const voteDocRef = (voteId: string): DocumentReference<Vote, VoteDoc> =>
  doc(db, 'votes', voteId).withConverter(voteConverter);
