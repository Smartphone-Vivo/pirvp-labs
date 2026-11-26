CREATE TABLE sales (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    number varchar(150) NOT NULL,
    brand varchar(150) NOT NULL,
    sold_on date NOT NULL,
    manager varchar(150) NOT NULL
);

CREATE INDEX sales_number_idx ON sales (number);
CREATE INDEX sales_brand_idx ON sales (brand);
CREATE INDEX sales_sold_on_idx ON sales (sold_on);
CREATE INDEX sales_manager_idx ON sales (manager);

INSERT INTO sales (number, brand, sold_on, manager) VALUES
    ('А101АА 36', 'Lada', '2026-09-12', 'Иванов Алексей Петрович'),
    ('В202ВВ 36', 'Toyota', '2026-09-20', 'Смирнова Мария Павловна'),
    ('Е303ЕЕ 36', 'Škoda', '2026-10-02', 'Козлов Никита Игоревич');

CREATE DATABASE flags_files;
\connect flags_files
CREATE TABLE countries (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(150) NOT NULL,
    capital varchar(150) NOT NULL,
    population bigint NOT NULL CHECK (population >= 0),
    flag_name varchar(150) NOT NULL,
    mime text NOT NULL,
    width integer NOT NULL CHECK (width > 0),
    height integer NOT NULL CHECK (height > 0),
    file_size integer NOT NULL CHECK (file_size > 0),
    file_path text,
    flag_bytes bytea
);
\connect pirvp
CREATE DATABASE flags_bytes TEMPLATE flags_files;
\connect flags_files
ALTER TABLE countries ADD CHECK (file_path IS NOT NULL AND flag_bytes IS NULL);
INSERT INTO countries (name, capital, population, flag_name, mime, width, height, file_size, file_path)
SELECT name, capital, population, flag, 'image/png', 240, 160,
       octet_length(pg_read_binary_file('/seed-flags/' || flag)), 'flags/' || flag
FROM (VALUES ('Франция', 'Париж', 68000000, 'france.png'),
             ('Италия', 'Рим', 59000000, 'italy.png'),
             ('Польша', 'Варшава', 37500000, 'poland.png'))
AS seeds(name, capital, population, flag);

\connect flags_bytes
ALTER TABLE countries ADD CHECK (file_path IS NULL AND flag_bytes IS NOT NULL);
INSERT INTO countries (name, capital, population, flag_name, mime, width, height, file_size, flag_bytes)
SELECT name, capital, population, flag, 'image/png', 240, 160, octet_length(image), image
FROM (VALUES ('Франция', 'Париж', 68000000, 'france.png'),
             ('Италия', 'Рим', 59000000, 'italy.png'),
             ('Польша', 'Варшава', 37500000, 'poland.png'))
AS seeds(name, capital, population, flag)
CROSS JOIN LATERAL (SELECT pg_read_binary_file('/seed-flags/' || flag) AS image) AS flags;
