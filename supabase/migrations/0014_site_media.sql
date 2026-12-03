-- Photos and video for the Collection section, uploaded from the admin (up to 50 MB, video allowed).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 52428800, array['image/webp','image/png','image/jpeg','image/avif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "admins upload site media" on storage.objects for insert to authenticated with check (bucket_id = 'site-media' and (select private.is_admin()));
create policy "admins update site media" on storage.objects for update to authenticated using (bucket_id = 'site-media' and (select private.is_admin()));
create policy "admins delete site media" on storage.objects for delete to authenticated using (bucket_id = 'site-media' and (select private.is_admin()));
