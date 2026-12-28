-- migrate:up
ALTER TABLE meal_items ADD COLUMN fiber NUMERIC CHECK (fiber >= 0);

UPDATE meal_items mi
SET fiber = i.fiber * mi.quantity / b.base
FROM items i
CROSS JOIN LATERAL (SELECT CASE WHEN i.unit = 'unit' THEN 1 ELSE 100 END AS base) b
WHERE i.id = mi.item_id
  AND abs(mi.calories - i.calories * mi.quantity / b.base) < 0.01
  AND abs(mi.protein - i.protein * mi.quantity / b.base) < 0.01
  AND abs(mi.carbohydrate - i.carbohydrate * mi.quantity / b.base) < 0.01
  AND abs(mi.fat - i.fat * mi.quantity / b.base) < 0.01;

-- migrate:down
ALTER TABLE meal_items DROP COLUMN fiber;
