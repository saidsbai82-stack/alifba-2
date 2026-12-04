import {
  User,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  BLUEPRINT_LIMITS,
  buildFirestoreErrorInfo,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export interface RegistrationRequestDoc {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  learnerNote: string;
  status: RegistrationStatus;
  hasSecretCode: boolean;
  codeRedeemed: boolean;
  redeemedCode: string;
  adminNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SecretCodeDoc {
  code: string;
  targetEmail: string;
  targetUid: string;
  targetName: string;
  issuedBy: string;
  used: boolean;
  usedByUid: string;
  usedByEmail: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function isSupervisorUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

function clampString(value: string | null | undefined, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

export function generateRandomSecretCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomValues = new Uint32Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < 6; i++) {
      suffix += alphabet[randomValues[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `BROTES-${suffix}`;
}

export function subscribeToMyRequest(
  uid: string,
  onData: (req: RegistrationRequestDoc | null) => void
): () => void {
  const path = `registration_requests/${uid}`;
  const docRef = doc(db, 'registration_requests', uid);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(snapshot.data() as RegistrationRequestDoc);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeToAllRequests(
  onData: (requests: RegistrationRequestDoc[]) => void
): () => void {
  const path = 'registration_requests';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: RegistrationRequestDoc[] = snapshot.docs.map(
        (d) => d.data() as RegistrationRequestDoc
      );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToAllSecretCodes(
  onData: (codes: SecretCodeDoc[]) => void
): () => void {
  const path = 'secret_codes';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: SecretCodeDoc[] = snapshot.docs.map(
        (d) => d.data() as SecretCodeDoc
      );
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function submitRegistrationRequest(
  user: User,
  learnerNote: string
): Promise<void> {
  const path = `registration_requests/${user.uid}`;
  const docRef = doc(db, 'registration_requests', user.uid);
  const safeDisplayName =
    clampString(user.displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) ||
    clampString(user.email?.split('@')[0], BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) ||
    'مستخدم';
  const safeEmail = clampString(user.email, BLUEPRINT_LIMITS.EMAIL_MAX);
  const safePhoto = clampString(user.photoURL, BLUEPRINT_LIMITS.PHOTO_URL_MAX);
  const safeNote = clampString(learnerNote, BLUEPRINT_LIMITS.LEARNER_NOTE_MAX);

  try {
    await setDoc(docRef, {
      uid: user.uid,
      email: safeEmail,
      displayName: safeDisplayName,
      photoURL: safePhoto,
      learnerNote: safeNote,
      status: 'pending',
      hasSecretCode: false,
      codeRedeemed: false,
      redeemedCode: '',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminUpdateRequestStatus(
  uid: string,
  status: RegistrationStatus,
  adminNote: string
): Promise<void> {
  const path = `registration_requests/${uid}`;
  const docRef = doc(db, 'registration_requests', uid);
  const safeAdminNote = clampString(adminNote, BLUEPRINT_LIMITS.ADMIN_NOTE_MAX);

  try {
    await updateDoc(docRef, {
      status,
      adminNote: safeAdminNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminIssueSecretCode(params: {
  adminUser: User;
  rawCode: string;
  targetEmail?: string;
  targetUid?: string;
  targetName?: string;
  adminNote?: string;
}): Promise<string> {
  const normalizedCode = params.rawCode.trim().toUpperCase();
  if (
    normalizedCode.length < BLUEPRINT_LIMITS.CODE_MIN ||
    normalizedCode.length > BLUEPRINT_LIMITS.CODE_MAX ||
    !BLUEPRINT_LIMITS.ID_REGEX.test(normalizedCode)
  ) {
    throw new Error(
      'يجب أن يتكون الرمز السري من 6 إلى 32 حرفاً أو رقماً باللغة الإنجليزية (أو الشرطة -).'
    );
  }

  const safeTargetEmail = clampString(
    params.targetEmail?.toLowerCase(),
    BLUEPRINT_LIMITS.EMAIL_MAX
  );
  const safeTargetUid = clampString(params.targetUid, 128);
  const safeTargetName = clampString(
    params.targetName,
    BLUEPRINT_LIMITS.DISPLAY_NAME_MAX
  );
  const safeIssuedBy = clampString(
    params.adminUser.email,
    BLUEPRINT_LIMITS.EMAIL_MAX
  );

  const codePath = `secret_codes/${normalizedCode}`;
  const batch = writeBatch(db);
  const codeRef = doc(db, 'secret_codes', normalizedCode);

  batch.set(codeRef, {
    code: normalizedCode,
    targetEmail: safeTargetEmail,
    targetUid: safeTargetUid,
    targetName: safeTargetName,
    issuedBy: safeIssuedBy,
    used: false,
    usedByUid: '',
    usedByEmail: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (safeTargetUid) {
    const reqRef = doc(db, 'registration_requests', safeTargetUid);
    const updatePayload: Record<string, unknown> = {
      hasSecretCode: true,
      updatedAt: serverTimestamp(),
    };
    if (typeof params.adminNote === 'string') {
      updatePayload.adminNote = clampString(
        params.adminNote,
        BLUEPRINT_LIMITS.ADMIN_NOTE_MAX
      );
    }
    batch.update(reqRef, updatePayload);
  }

  try {
    await batch.commit();
    return normalizedCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, codePath);
  }
}

export async function adminDeleteSecretCode(code: string): Promise<void> {
  const path = `secret_codes/${code}`;
  try {
    await deleteDoc(doc(db, 'secret_codes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function redeemSecretCode(params: {
  user: User;
  rawCode: string;
  hasExistingRequest: boolean;
}): Promise<{ ok: true; code: string } | { ok: false; message: string }> {
  const normalizedCode = params.rawCode.trim().toUpperCase();
  if (
    normalizedCode.length < BLUEPRINT_LIMITS.CODE_MIN ||
    normalizedCode.length > BLUEPRINT_LIMITS.CODE_MAX ||
    !BLUEPRINT_LIMITS.ID_REGEX.test(normalizedCode)
  ) {
    return {
      ok: false,
      message: 'صيغة الرمز السري غير صحيحة. تأكد من إدخال الرمز كما أرسله المشرف.',
    };
  }

  const batch = writeBatch(db);
  const codeRef = doc(db, 'secret_codes', normalizedCode);
  const reqRef = doc(db, 'registration_requests', params.user.uid);
  const safeEmail = clampString(params.user.email, BLUEPRINT_LIMITS.EMAIL_MAX);

  batch.update(codeRef, {
    used: true,
    usedByUid: params.user.uid,
    usedByEmail: safeEmail,
    updatedAt: serverTimestamp(),
  });

  if (params.hasExistingRequest) {
    batch.update(reqRef, {
      status: 'approved',
      codeRedeemed: true,
      redeemedCode: normalizedCode,
      updatedAt: serverTimestamp(),
    });
  } else {
    const safeDisplayName =
      clampString(params.user.displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) ||
      clampString(params.user.email?.split('@')[0], BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) ||
      'مستخدم';
    const safePhoto = clampString(params.user.photoURL, BLUEPRINT_LIMITS.PHOTO_URL_MAX);

    batch.set(reqRef, {
      uid: params.user.uid,
      email: safeEmail,
      displayName: safeDisplayName,
      photoURL: safePhoto,
      learnerNote: '',
      status: 'approved',
      hasSecretCode: true,
      codeRedeemed: true,
      redeemedCode: normalizedCode,
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { ok: true, code: normalizedCode };
  } catch (error) {
    const errInfo = buildFirestoreErrorInfo(
      error,
      OperationType.WRITE,
      `secret_codes/${normalizedCode}`
    );
    console.error('Redeem secret code failed:', JSON.stringify(errInfo));
    return {
      ok: false,
      message:
        'الرمز السري غير صحيح، أو تم استخدامه مسبقاً، أو غير مخصص لهذا الحساب.',
    };
  }
}
