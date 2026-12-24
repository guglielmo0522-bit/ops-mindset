import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from '@react-native-firebase/firestore';

import { db, LOCAL_TIMES } from '@/lib/firebase';
import { COLLECTIONS, paths, type AnnouncementDoc, type WithId } from '@/types';

/** Admin messages for app users: sent messages only (the app filters by audience and dates). Works offline. */
export function watchSentMessages(onChange: (list: WithId<AnnouncementDoc>[]) => void) {
  return onSnapshot(
    query(collection(db, COLLECTIONS.announcements), where('status', '==', 'sent'), orderBy('sentAt', 'desc')),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data(LOCAL_TIMES) as AnnouncementDoc) }))),
    () => onChange([]),
  );
}

export function markMessagesRead(uid: string) {
  updateDoc(doc(db, paths.user(uid)), { messagesReadAt: serverTimestamp(), updatedAt: serverTimestamp() }).catch(() => undefined);
}
