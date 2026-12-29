-- migrate:up
CREATE TABLE recipes (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    servings    NUMERIC NOT NULL CHECK (servings > 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX recipes_owner_name_key ON recipes (user_id, lower(name));

CREATE TABLE recipe_items (
    id         SERIAL PRIMARY KEY,
    recipe_id  INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    item_id    INTEGER NOT NULL CONSTRAINT recipe_items_item_id_fkey REFERENCES items(id),
    quantity   NUMERIC NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_recipe_items_recipe_id ON recipe_items(recipe_id);
CREATE INDEX idx_recipe_items_item_id ON recipe_items(item_id);

-- migrate:down
DROP TABLE recipe_items;
DROP TABLE recipes;
