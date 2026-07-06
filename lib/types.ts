export type Material = {
  id: string; // crypto.randomUUID()
  name: string; // 教材名（自由入力）
};

export type Session = {
  date: string; // ローカル日付 "YYYY-MM-DD"
  materialId: string; // 教材への参照
  repetitions: number; // その日の反復回数
};

export type Store = {
  materials: Material[];
  sessions: Session[];
};
