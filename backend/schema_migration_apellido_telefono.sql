ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS apellido VARCHAR(255);
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefono VARCHAR(50);

UPDATE usuarios
SET apellido = '-'
WHERE apellido IS NULL OR TRIM(COALESCE(apellido, '')) = '';

UPDATE usuarios
SET telefono = '000000000'
WHERE telefono IS NULL OR TRIM(COALESCE(telefono, '')) = '' OR telefono = '-';

ALTER TABLE usuarios ALTER COLUMN apellido SET NOT NULL;
ALTER TABLE usuarios ALTER COLUMN telefono SET NOT NULL;
