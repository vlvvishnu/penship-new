import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface ScriptDraft {
  id: string;
  user_id: string;
  title: string;
  type: 'script' | 'super_doc';
  content: any[];
  word_count: number;
  page_count: number;
  created_at: string;
  updated_at: string;
  copyright_status: string | null;
  synced: boolean;
  metadata?: {
    titlePage?: any;
    font?: string;
    fontSize?: number;
  };
}

interface ScriptVersion {
  id: string;
  script_id: string;
  version: string;
  timestamp: string;
  content: any[];
  word_count: number;
  page_count: number;
  note?: string;
}

interface PenshipDB extends DBSchema {
  drafts: {
    key: string;
    value: ScriptDraft;
    indexes: { 'by-updated': string; 'by-user': string };
  };
  versions: {
    key: string;
    value: ScriptVersion;
    indexes: { 'by-script': string; 'by-timestamp': string };
  };
  pendingSync: {
    key: string;
    value: {
      id: string;
      action: 'create' | 'update' | 'delete';
      data: any;
      timestamp: Date;
    };
  };
}

let db: IDBPDatabase<PenshipDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<PenshipDB>> {
  if (db) return db;

  db = await openDB<PenshipDB>('penship-db', 3, {
    upgrade(database, oldVersion) {
      // Drafts store
      if (!database.objectStoreNames.contains('drafts')) {
        const draftsStore = database.createObjectStore('drafts', { keyPath: 'id' });
        draftsStore.createIndex('by-updated', 'updated_at');
        draftsStore.createIndex('by-user', 'user_id');
      }

      // Pending sync store
      if (!database.objectStoreNames.contains('pendingSync')) {
        database.createObjectStore('pendingSync', { keyPath: 'id' });
      }

      // Versions store
      if (!database.objectStoreNames.contains('versions')) {
        const versionsStore = database.createObjectStore('versions', { keyPath: 'id' });
        versionsStore.createIndex('by-script', 'script_id');
        versionsStore.createIndex('by-timestamp', 'timestamp');
      }
    },
  });

  return db;
}

export async function saveDraft(draft: ScriptDraft): Promise<void> {
  const database = await initDB();
  await database.put('drafts', draft);
}

export async function getDraft(id: string): Promise<ScriptDraft | undefined> {
  const database = await initDB();
  return database.get('drafts', id);
}

export async function getAllDrafts(): Promise<ScriptDraft[]> {
  const database = await initDB();
  return database.getAllFromIndex('drafts', 'by-updated');
}

export async function getDraftsByUser(userId: string): Promise<ScriptDraft[]> {
  const database = await initDB();
  const allDrafts = await database.getAllFromIndex('drafts', 'by-user');
  return allDrafts.filter(draft => draft.user_id === userId).reverse();
}

export async function deleteDraft(id: string): Promise<void> {
  const database = await initDB();
  await database.delete('drafts', id);
}

export async function addPendingSync(
  id: string,
  action: 'create' | 'update' | 'delete',
  data: any
): Promise<void> {
  const database = await initDB();
  await database.put('pendingSync', {
    id,
    action,
    data,
    timestamp: new Date(),
  });
}

export async function getPendingSyncs(): Promise<Array<{
  id: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: Date;
}>> {
  const database = await initDB();
  return database.getAll('pendingSync');
}

export async function clearPendingSync(id: string): Promise<void> {
  const database = await initDB();
  await database.delete('pendingSync', id);
}

export async function clearAllPendingSyncs(): Promise<void> {
  const database = await initDB();
  await database.clear('pendingSync');
}

export async function saveVersion(version: ScriptVersion): Promise<void> {
  const database = await initDB();
  await database.put('versions', version);
}

export async function getVersion(id: string): Promise<ScriptVersion | undefined> {
  const database = await initDB();
  return database.get('versions', id);
}

export async function getVersionsByScript(scriptId: string): Promise<ScriptVersion[]> {
  const database = await initDB();
  return database.getAllFromIndex('versions', 'by-script', scriptId);
}

// Alias for compatibility
export async function getVersions(scriptId: string): Promise<ScriptVersion[]> {
  return getVersionsByScript(scriptId);
}

export async function deleteVersion(id: string): Promise<void> {
  const database = await initDB();
  await database.delete('versions', id);
}