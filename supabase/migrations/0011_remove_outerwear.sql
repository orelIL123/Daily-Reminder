-- 0011 — the Outerwear category is retired (it had no products). Applied 30.11.2026 together with
-- clearing the test data: analytics_events, test orders 1004/1006/1007 and their newsletter sign-ups.
delete from public.categories where slug = 'outerwear';
