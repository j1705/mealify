-- migrate:up
ALTER TABLE users ADD COLUMN name VARCHAR(100);

UPDATE users SET name = split_part(email, '@', 1);

ALTER TABLE users ALTER COLUMN name SET NOT NULL;

-- migrate:down
ALTER TABLE users DROP COLUMN name;
