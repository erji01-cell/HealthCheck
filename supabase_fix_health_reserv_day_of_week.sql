-- 予約の曜日(day_of_week)が予約日(date)と食い違っているデータを正しい曜日に直す
-- 原因: カレンダーで直前と同じ日をクリックすると、曜日が「明日」の曜日のまま保存されていた（アプリ側は修正済み）
-- updated_at は変更しないため、予約通知メールは送られない（Edge Function が保守更新としてスキップする）
-- 修正した件数分の記録が予約の操作履歴に source = 'weekday_correction' で残る

-- 1) 事前確認：直す予定の予約の一覧（実行しても何も変更しない）
select id, date, day_of_week as current_day_of_week,
  (array['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'])[extract(dow from date)::int + 1] as correct_day_of_week,
  patient_name
from public.health_reserv
where date is not null
  and day_of_week is distinct from
    (array['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'])[extract(dow from date)::int + 1]
order by date;

-- 2) 修正（上の一覧を確認してから実行する）
begin;
select set_config('health_audit.source', 'weekday_correction', true);
update public.health_reserv
set day_of_week = (array['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'])[extract(dow from date)::int + 1]
where date is not null
  and day_of_week is distinct from
    (array['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'])[extract(dow from date)::int + 1];
commit;
