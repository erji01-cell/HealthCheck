// 予約日を変更して保存したときに備考へ自動で追記する「〇月〇日から変更」の行を作る。
// 変更のたびに1行ずつ追記し、変更の経緯を備考に残す。

const parseIsoDate = (iso) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
};

// 変更前と変更後で年が違うときだけ、変更前の年を書く
export const buildDateChangeNote = (previousDate, nextDate) => {
  const previous = parseIsoDate(previousDate);
  const next = parseIsoDate(nextDate);
  if (!previous || !next || previousDate === nextDate) return '';
  const yearPrefix = previous.year !== next.year ? `${previous.year}年` : '';
  return `${yearPrefix}${previous.month}月${previous.day}日から変更`;
};

const DATE_CHANGE_NOTE_PATTERN = /^(\d{4}年)?\d{1,2}月\d{1,2}日から変更$/;

export const appendDateChangeNote = (others, previousDate, nextDate) => {
  const note = buildDateChangeNote(previousDate, nextDate);
  const current = String(others || '');
  if (!note) return current;
  // 保存失敗後の再保存などで、直前と同じ行を二重に足さない
  const lastDateNote = current.split('\n').map(line => line.trim()).filter(line => DATE_CHANGE_NOTE_PATTERN.test(line)).pop();
  if (lastDateNote === note) return current;
  const trimmed = current.replace(/\s+$/, '');
  return trimmed ? `${trimmed}\n${note}` : note;
};
