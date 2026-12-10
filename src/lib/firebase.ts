import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Ensure persistent session across tabs/reloads via Firebase Auth secure token management
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Could not enforce browserLocalPersistence:', err);
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export interface MappedAuthError {
  message: string;
  code: string;
  isDuplicateAccount?: boolean;
  isProviderDisabled?: boolean;
}

export function mapFirebaseAuthError(err: unknown): MappedAuthError {
  const rawCode =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code || '')
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err);

  switch (rawCode) {
    case 'auth/email-already-in-use':
      return {
        code: rawCode,
        isDuplicateAccount: true,
        message:
          'An account with this email address already exists. Sign in instead or reset your password.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code: rawCode,
        message: 'Incorrect email or password. Please check your credentials and try again.',
      };
    case 'auth/invalid-email':
      return {
        code: rawCode,
        message: 'Please enter a valid email address.',
      };
    case 'auth/weak-password':
      return {
        code: rawCode,
        message:
          'Password is too weak. Use at least 8 characters including uppercase, lowercase, and a number.',
      };
    case 'auth/too-many-requests':
      return {
        code: rawCode,
        message:
          'Too many attempts were made. Please wait a moment before trying again.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return {
        code: rawCode,
        message: 'Google sign-in was closed before completing. Please try again.',
      };
    case 'auth/popup-blocked':
      return {
        code: rawCode,
        message:
          'Your browser blocked the sign-in popup. Please allow popups for this site and try again.',
      };
    case 'auth/account-exists-with-different-credential':
      return {
        code: rawCode,
        isDuplicateAccount: true,
        message:
          'An account already exists with this email using a different sign-in method.',
      };
    case 'auth/operation-not-allowed':
      return {
        code: rawCode,
        isProviderDisabled: true,
        message:
          'Email/password sign-in is not yet enabled in the Firebase Console for this project. Enable Email/Password under Authentication > Sign-in method, or use Continue with Google.',
      };
    case 'auth/expired-action-code':
      return {
        code: rawCode,
        message: 'This verification or reset link has expired. Request a fresh link below.',
      };
    case 'auth/invalid-action-code':
      return {
        code: rawCode,
        message: 'This action link is invalid or has already been used.',
      };
    case 'auth/user-disabled':
      return {
        code: rawCode,
        message: 'This account has been disabled. Contact support for assistance.',
      };
    case 'auth/network-request-failed':
      return {
        code: rawCode,
        message: 'Network error while reaching authentication servers. Check your connection.',
      };
    default:
      return {
        code: rawCode || 'auth/unknown',
        message: rawMessage || 'Authentication failed. Please try again.',
      };
  }
}
