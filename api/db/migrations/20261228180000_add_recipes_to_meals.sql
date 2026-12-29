-- migrate:up
CREATE TABLE meal_recipes (
    id          SERIAL PRIMARY KEY,
    meal_id     INTEGER NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
    recipe_id   INTEGER REFERENCES recipes(id) ON DELETE SET NULL,
    name        VARCHAR(100) NOT NULL,
    portions    NUMERIC NOT NULL CHECK (portions > 0),
    customized  BOOLEAN NOT NULL DEFAULT FALSE,
    position    SMALLINT NOT NULL
);
CREATE INDEX idx_meal_recipes_meal_id ON meal_recipes(meal_id);
CREATE INDEX idx_meal_recipes_recipe_id ON meal_recipes(recipe_id);

ALTER TABLE meal_items
    ADD COLUMN meal_recipe_id INTEGER REFERENCES meal_recipes(id) ON DELETE CASCADE;
CREATE INDEX idx_meal_items_meal_recipe_id ON meal_items(meal_recipe_id);

-- migrate:down
ALTER TABLE meal_items DROP COLUMN meal_recipe_id;
DROP TABLE meal_recipes;
