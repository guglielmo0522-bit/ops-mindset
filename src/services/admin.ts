import { collection, onSnapshot, orderBy, query } from '@react-native-firebase/firestore';
import { httpsCallable } from '@react-native-firebase/functions';

import { db, functions, LOCAL_TIMES } from '@/lib/firebase';
import {
  CALLABLES,
  COLLECTIONS,
  type AdminDoc,
  type ClaimOwnerRoleRequest,
  type ClaimOwnerRoleResponse,
  type SetAdminRoleRequest,
  type SetAdminRoleResponse,
  type WithId,
} from '@/types';

export async function claimOwnerRole(): Promise<void> {
  await httpsCallable<ClaimOwnerRoleRequest, ClaimOwnerRoleResponse>(functions, CALLABLES.claimOwnerRole)({});
}

/** Owner only. */
export async function setAdminRole(email: string, grant: boolean): Promise<SetAdminRoleResponse> {
  const call = httpsCallable<SetAdminRoleRequest, SetAdminRoleResponse>(functions, CALLABLES.setAdminRole);
  return (await call({ email, grant })).data;
}

/** Owner and admins: everyone with a role, owner first, then by when access was given. */
export function watchAdmins(onChange: (admins: WithId<AdminDoc>[]) => void) {
  return onSnapshot(
    query(collection(db, COLLECTIONS.admins), orderBy('grantedAt')),
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AdminDoc) }));
      onChange([...list.filter((a) => a.role === 'owner'), ...list.filter((a) => a.role !== 'owner')]);
    },
    () => onChange([]),
  );
}
