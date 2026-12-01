CREATE TABLE regions (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO regions (id, name) VALUES
    ('europe', 'Європа'),
    ('america', 'Америка'),
    ('asia', 'Азія'),
    ('oceania', 'Океанія');

CREATE TABLE cities (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(100) NOT NULL
        CHECK (char_length(btrim(name)) >= 2),
    country VARCHAR(100) NOT NULL
        CHECK (char_length(btrim(country)) >= 2),
    timezone VARCHAR(100) NOT NULL
        CHECK (char_length(btrim(timezone)) > 0),
    category VARCHAR(20) NOT NULL
        REFERENCES regions(id)
        ON UPDATE RESTRICT
        ON DELETE RESTRICT,
    description TEXT NOT NULL
        CHECK (char_length(btrim(description))
        BETWEEN 10 AND 1000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX cities_category_idx
    ON cities (category);

CREATE INDEX cities_name_idx
    ON cities (lower(name), id);

CREATE INDEX cities_country_idx
    ON cities (lower(country), id);

CREATE INDEX cities_timezone_idx
    ON cities (lower(timezone), id);

CREATE INDEX cities_category_name_idx
    ON cities (category, lower(name), id);