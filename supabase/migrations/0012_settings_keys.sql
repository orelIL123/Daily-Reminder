-- store_settings only accepted 'theme' and 'seo', so saving the Collection text and the rail picks failed.
alter table store_settings drop constraint if exists store_settings_key_check;
alter table store_settings add constraint store_settings_key_check check (key = any (array['theme','seo','editorial','rails']));
