-- migrate:up
ALTER TABLE tags RENAME TO meal_types;
ALTER SEQUENCE tags_id_seq RENAME TO meal_types_id_seq;
ALTER INDEX tags_pkey RENAME TO meal_types_pkey;
ALTER INDEX tags_owner_name_key RENAME TO meal_types_owner_name_key;
ALTER INDEX idx_tags_user_id RENAME TO idx_meal_types_user_id;
ALTER TABLE meal_types RENAME CONSTRAINT tags_position_only_for_system TO meal_types_position_only_for_system;
ALTER TABLE meal_types RENAME CONSTRAINT tags_user_id_fkey TO meal_types_user_id_fkey;

ALTER TABLE meals RENAME COLUMN tag_id TO meal_type_id;
ALTER TABLE meals RENAME CONSTRAINT meals_tag_id_fkey TO meals_meal_type_id_fkey;
ALTER INDEX idx_meals_user_id_tag_id RENAME TO idx_meals_user_id_meal_type_id;

-- migrate:down
ALTER INDEX idx_meals_user_id_meal_type_id RENAME TO idx_meals_user_id_tag_id;
ALTER TABLE meals RENAME CONSTRAINT meals_meal_type_id_fkey TO meals_tag_id_fkey;
ALTER TABLE meals RENAME COLUMN meal_type_id TO tag_id;

ALTER TABLE meal_types RENAME CONSTRAINT meal_types_user_id_fkey TO tags_user_id_fkey;
ALTER TABLE meal_types RENAME CONSTRAINT meal_types_position_only_for_system TO tags_position_only_for_system;
ALTER INDEX idx_meal_types_user_id RENAME TO idx_tags_user_id;
ALTER INDEX meal_types_owner_name_key RENAME TO tags_owner_name_key;
ALTER INDEX meal_types_pkey RENAME TO tags_pkey;
ALTER SEQUENCE meal_types_id_seq RENAME TO tags_id_seq;
ALTER TABLE meal_types RENAME TO tags;
