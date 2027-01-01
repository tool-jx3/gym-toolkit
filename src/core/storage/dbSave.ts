export interface DbSave {
  getItem: () => string | null;
  setItem: (name: string, value: string) => Promise<void>;
  removeItem: () => void;
  /** 開頁時讀一次；讀不到資料庫時不會失敗，內容只留在這個分頁，寫入時才說存不進去 */
  load: () => Promise<void>;
  /** 別的分頁存了新的內容 */
  watch: (on: () => void) => void;
}
