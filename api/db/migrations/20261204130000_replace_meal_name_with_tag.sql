-- migrate:up
CREATE TABLE tags (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(50) NOT NULL,
    position    SMALLINT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT tags_position_only_for_system CHECK ((user_id IS NULL) = (position IS NOT NULL))
);

CREATE UNIQUE INDEX tags_owner_name_key ON tags (coalesce(user_id, 0), lower(name));
CREATE INDEX idx_tags_user_id ON tags(user_id);

INSERT INTO tags (name, position) VALUES
    ('Café da manhã', 1),
    ('Lanche da manhã', 2),
    ('Almoço', 3),
    ('Lanche da tarde', 4),
    ('Jantar', 5),
    ('Ceia', 6);

ALTER TABLE meals ADD COLUMN tag_id INTEGER REFERENCES tags(id);

UPDATE meals m
SET tag_id = t.id
FROM tags t
WHERE t.user_id IS NULL
  AND lower(unaccent(t.name)) = lower(unaccent(regexp_replace(btrim(m.name), '\s+', ' ', 'g')));

INSERT INTO tags (user_id, name)
SELECT DISTINCT ON (m.user_id, lower(normalized.name)) m.user_id, normalized.name
FROM meals m
CROSS JOIN LATERAL (SELECT regexp_replace(btrim(m.name), '\s+', ' ', 'g') AS name) normalized
WHERE m.tag_id IS NULL
ORDER BY m.user_id, lower(normalized.name), m.id;

UPDATE meals m
SET tag_id = t.id
FROM tags t
WHERE m.tag_id IS NULL
  AND t.user_id = m.user_id
  AND lower(t.name) = lower(regexp_replace(btrim(m.name), '\s+', ' ', 'g'));

ALTER TABLE meals ALTER COLUMN tag_id SET NOT NULL;
ALTER TABLE meals DROP COLUMN name;

CREATE INDEX idx_meals_user_id_tag_id ON meals(user_id, tag_id);

-- migrate:down
ALTER TABLE meals ADD COLUMN name VARCHAR(50);

UPDATE meals m SET name = t.name FROM tags t WHERE t.id = m.tag_id;

ALTER TABLE meals ALTER COLUMN name SET NOT NULL;

DROP INDEX idx_meals_user_id_tag_id;
ALTER TABLE meals DROP COLUMN tag_id;

DROP TABLE tags;
