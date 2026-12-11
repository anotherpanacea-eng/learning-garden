import {farmVersion, readableFarm, readableProgress} from './farm-data.mjs';

export const databaseName = 'lg-world-farms';
const storeName = 'farms';

export function openFarmStore(indexedDB) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(databaseName, 1);
    opening.onupgradeneeded = () => {
      const store = opening.result.createObjectStore(storeName, {keyPath: 'id'});
      store.createIndex('picture', 'picture', {unique: true});
    };
    opening.onerror = () => reject(opening.error);
    let blocked = false;
    opening.onblocked = () => {
      blocked = true;
      reject(new Error('Farm storage is busy.'));
    };
    opening.onsuccess = () => {
      const database = opening.result;
      if (blocked) return database.close();
      database.onversionchange = () => database.close();
      resolve(new FarmStore(database));
    };
  });
}

class FarmStore {
  constructor(database) { this.database = database; }

  transact(mode, work) {
    return new Promise((resolve, reject) => {
      const options = mode === 'readwrite' ? {durability: 'strict'} : undefined;
      const transaction = this.database.transaction(storeName, mode, options);
      let result;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error ?? new Error('The farm write stopped.'));
      const finish = value => { result = value; };
      work(transaction.objectStore(storeName), finish);
    });
  }

  list() {
    return this.transact('readonly', (store, finish) => {
      const all = store.getAll();
      all.onsuccess = () => finish(all.result);
    });
  }

  get(id) {
    return this.transact('readonly', (store, finish) => {
      const farm = store.get(id);
      farm.onsuccess = () => finish(farm.result);
    });
  }

  create({id, picture, progress, recovery}) {
    if (!readableProgress(progress)) return Promise.resolve({status: 'unreadable'});
    return this.transact('readwrite', (store, finish) => {
      const existing = store.count();
      existing.onsuccess = () => {
        const farm = {id, picture, version: farmVersion, revision: 0, progress};
        if (recovery !== undefined) farm.recovery = recovery;
        const request = store.add(farm);
        request.onsuccess = () => finish({status: 'saved', farm, first: existing.result === 0});
        request.onerror = event => {
          if (request.error.name !== 'ConstraintError') return;
          event.preventDefault();
          finish({status: 'occupied'});
        };
      };
    });
  }

  save(id, revision, changes) {
    return this.transact('readwrite', (store, finish) => {
      const request = store.get(id);
      request.onsuccess = () => {
        const current = request.result;
        if (!readableFarm(current) || current.revision !== revision) return finish({status: 'stale'});
        const farm = {...current, ...changes, revision: current.revision + 1};
        if (!readableFarm(farm)) return finish({status: 'unreadable'});
        const write = store.put(farm);
        write.onsuccess = () => finish({status: 'saved', farm});
      };
    });
  }
}
