-- migrate:up
ALTER TABLE items ADD COLUMN taco_code INTEGER;

UPDATE items i
SET taco_code = seed.taco_code
FROM (VALUES
    ('Arroz branco cozido', 3),
    ('Arroz integral cozido', 1),
    ('Feijão carioca cozido', 561),
    ('Feijão preto cozido', 567),
    ('Macarrão de trigo cru', 40),
    ('Batata inglesa cozida', 91),
    ('Batata doce cozida', 88),
    ('Mandioca cozida', 129),
    ('Peito de frango sem pele grelhado', 410),
    ('Patinho bovino grelhado', 377),
    ('Carne moída (acém) cozida', 326),
    ('Atum em conserva em óleo', 277),
    ('Iogurte natural', 448),
    ('Queijo minas frescal', 461),
    ('Queijo muçarela', 463),
    ('Requeijão cremoso', 468),
    ('Pão francês', 53),
    ('Pão de forma integral', 52),
    ('Aveia em flocos', 7),
    ('Banana prata', 182),
    ('Maçã fuji com casca', 222),
    ('Laranja pera', 214),
    ('Mamão papaia', 226),
    ('Abacate', 163),
    ('Alface crespa crua', 78),
    ('Tomate cru', 157),
    ('Cenoura crua', 110),
    ('Brócolis cozido', 100),
    ('Azeite de oliva extra virgem', 260),
    ('Manteiga com sal', 261),
    ('Amendoim torrado salgado', 558),
    ('Café coado sem açúcar', 471)
) AS seed (name, taco_code)
WHERE lower(i.name) = lower(seed.name);

CREATE UNIQUE INDEX items_taco_code_key ON items (taco_code);

-- migrate:down
ALTER TABLE items DROP COLUMN taco_code;
