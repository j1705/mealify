-- migrate:up
ALTER TABLE items ALTER COLUMN name TYPE VARCHAR(100);

-- migrate:down
ALTER TABLE items ALTER COLUMN name TYPE VARCHAR(50);
