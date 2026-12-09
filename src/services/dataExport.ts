import { httpsCallable } from '@react-native-firebase/functions';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { functions } from '@/lib/firebase';
import { CALLABLES, type ExportDataRequest, type ExportDataResponse } from '@/types';

/**
 * Downloads a JSON copy of the account (or of one owned profile) and opens the share sheet,
 * so the user can save it to Files, AirDrop it or email it to themselves.
 * The temporary file is removed afterwards so no copy stays on the device.
 */
export async function exportMyData(athleteId?: string): Promise<void> {
  const call = httpsCallable<ExportDataRequest, ExportDataResponse>(functions, CALLABLES.exportData);
  const { data } = await call(athleteId ? { athleteId } : {});

  const file = new File(Paths.cache, data.fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(JSON.stringify(data.export, null, 2));
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing isn’t available on this device.');
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      UTI: 'public.json',
      dialogTitle: 'Your OPS Mindset data',
    });
  } finally {
    if (file.exists) file.delete();
  }
}
