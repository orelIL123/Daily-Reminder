-- hats, kippot and luggage are sold without a size: their single "M" variant becomes "ONE SIZE"
update product_variants v set size = 'ONE SIZE'
from products p join categories c on c.id = p.category_id
where v.product_id = p.id and c.slug in ('hats', 'kippot', 'luggage') and v.size = 'M'
  and not exists (select 1 from product_variants v2 where v2.product_id = p.id and v2.size <> 'M');
