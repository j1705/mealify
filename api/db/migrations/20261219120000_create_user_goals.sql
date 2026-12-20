-- migrate:up
CREATE TABLE user_goals (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  calories NUMERIC(7, 2) CHECK (calories > 0 AND calories <= 20000),
  protein NUMERIC(6, 2) CHECK (protein > 0 AND protein <= 2000),
  carbohydrate NUMERIC(6, 2) CHECK (carbohydrate > 0 AND carbohydrate <= 2000),
  fat NUMERIC(6, 2) CHECK (fat > 0 AND fat <= 2000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- migrate:down
DROP TABLE user_goals;
