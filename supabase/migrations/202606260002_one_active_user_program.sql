create unique index if not exists user_programs_one_active_per_user_idx
on public.user_programs (user_id)
where status = 'active';
