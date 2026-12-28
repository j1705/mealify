-- migrate:up
ALTER TABLE user_goals
    ADD COLUMN fiber NUMERIC(6, 2) CHECK (fiber > 0 AND fiber <= 2000);

-- migrate:down
ALTER TABLE user_goals DROP COLUMN fiber;
