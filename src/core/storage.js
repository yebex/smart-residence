/**
 * Wrapper localStorage yang aman untuk browser modern, Safari mode privat,
 * maupun environment iframe terbatas (dengan fallback ke memori).
 */
export const StorageSafe = (() => {
  const memStore = {};

  return {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return memStore[key] || null;
      }
    },
    set(key, val) {
      memStore[key] = val;
      try {
        window.localStorage.setItem(key, val);
      } catch (e) {
        // Fallback otomatis ke memory store jika storage diblokir
      }
    },
    remove(key) {
      delete memStore[key];
      try {
        window.localStorage.removeItem(key);
      } catch (e) {
        // Abaikan error
      }
    }
  };
})();
