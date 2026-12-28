-- migrate:up
ALTER TABLE items ADD COLUMN fiber NUMERIC CHECK (fiber >= 0);

UPDATE items i
SET fiber = seed.fiber
FROM (VALUES
    ('Arroz branco cozido', 'g', 128, 2.5, 28.1, 0.2, 1.6),
    ('Arroz integral cozido', 'g', 124, 2.6, 25.8, 1.0, 2.7),
    ('Feijão carioca cozido', 'g', 76, 4.8, 13.6, 0.5, 8.5),
    ('Feijão preto cozido', 'g', 77, 4.5, 14.0, 0.5, 8.4),
    ('Macarrão de trigo cru', 'g', 371, 10.0, 77.9, 1.3, 2.9),
    ('Batata inglesa cozida', 'g', 52, 1.2, 11.9, 0.0, 1.3),
    ('Batata doce cozida', 'g', 77, 0.6, 18.4, 0.1, 2.2),
    ('Mandioca cozida', 'g', 125, 0.6, 30.1, 0.3, 1.6),
    ('Peito de frango sem pele grelhado', 'g', 159, 32.0, 0.0, 2.5, 0.0),
    ('Patinho bovino grelhado', 'g', 219, 35.9, 0.0, 7.3, 0.0),
    ('Carne moída (acém) cozida', 'g', 212, 26.7, 0.0, 10.9, 0.0),
    ('Atum em conserva em óleo', 'g', 166, 26.2, 0.0, 6.0, 0.0),
    ('Ovo de galinha grande', 'unit', 72, 6.3, 0.4, 4.8, 0.0),
    ('Leite integral', 'ml', 65, 2.35, 7.16, 3.04, 0.0),
    ('Leite desnatado', 'ml', 37, 3.12, 5.14, 0.4, 0.0),
    ('Iogurte natural', 'g', 51, 4.1, 1.9, 3.0, 0.0),
    ('Queijo minas frescal', 'g', 264, 17.4, 3.2, 20.2, 0.0),
    ('Queijo muçarela', 'g', 330, 22.6, 3.0, 25.2, 0.0),
    ('Requeijão cremoso', 'g', 257, 9.6, 2.4, 23.4, 0.0),
    ('Pão francês', 'g', 300, 8.0, 58.6, 3.1, 2.3),
    ('Pão de forma integral', 'g', 253, 9.4, 49.9, 3.7, 6.9),
    ('Aveia em flocos', 'g', 394, 13.9, 66.6, 8.5, 9.1),
    ('Banana prata', 'g', 98, 1.3, 26.0, 0.1, 2.0),
    ('Maçã fuji com casca', 'g', 56, 0.3, 15.2, 0.0, 1.3),
    ('Laranja pera', 'g', 37, 1.0, 8.9, 0.1, 0.8),
    ('Mamão papaia', 'g', 40, 0.5, 10.4, 0.1, 1.0),
    ('Abacate', 'g', 96, 1.2, 6.0, 8.4, 6.3),
    ('Alface crespa crua', 'g', 11, 1.3, 1.7, 0.2, 1.8),
    ('Tomate cru', 'g', 15, 1.1, 3.1, 0.2, 1.2),
    ('Cenoura crua', 'g', 34, 1.3, 7.7, 0.2, 3.2),
    ('Brócolis cozido', 'g', 25, 2.1, 4.4, 0.5, 3.4),
    ('Azeite de oliva extra virgem', 'g', 884, 0.0, 0.0, 100.0, 0.0),
    ('Manteiga com sal', 'g', 726, 0.4, 0.1, 82.4, 0.0),
    ('Amendoim torrado salgado', 'g', 606, 22.5, 18.7, 54.0, 7.8),
    ('Café coado sem açúcar', 'ml', 9, 0.7, 1.5, 0.1, 0.0)
) AS seed (name, unit, calories, protein, carbohydrate, fat, fiber)
WHERE lower(i.name) = lower(seed.name)
  AND i.unit = seed.unit::unit
  AND i.calories = seed.calories
  AND i.protein = seed.protein
  AND i.carbohydrate = seed.carbohydrate
  AND i.fat = seed.fat;

-- migrate:down
ALTER TABLE items DROP COLUMN fiber;
