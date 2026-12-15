-- عدّاد نسخة التطبيق — شغّل الكود ده مرة واحدة في Supabase SQL Editor
-- عشان تعرف كام جهاز حدّث للنسخة الجديدة من لوحة التحكم.
alter table public.app_opens
  add column if not exists app_version integer,
  add column if not exists app_version_name text;

-- السماح بتحديث سطر اليوم نفسه لما المستخدم يحدّث التطبيق في نفس اليوم
drop policy if exists "anon update app_opens" on public.app_opens;
create policy "anon update app_opens"
  on public.app_opens for update
  to anon
  using (true)
  with check (true);
