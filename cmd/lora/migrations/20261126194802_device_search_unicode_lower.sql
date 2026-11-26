-- The device search folds case with the builtin pg_c_utf8 collation. The
-- default collation of a database comes from the server locale: under "C",
-- lower() changes only ASCII letters, so "кв" did not find "Кв. 12". The
-- search text in Go is lower case by Unicode rules, and pg_c_utf8 uses the
-- same rules on every server.

-- +goose Up
DROP INDEX devices_search_idx;
ALTER TABLE devices DROP COLUMN search;
ALTER TABLE devices ADD COLUMN search text GENERATED ALWAYS AS (
  lower((name || ' ' || dev_eui || ' ' || coalesce(address, '')) COLLATE pg_c_utf8)
) STORED;
CREATE INDEX devices_search_idx ON devices USING gin (search gin_trgm_ops);

-- +goose Down
DROP INDEX devices_search_idx;
ALTER TABLE devices DROP COLUMN search;
ALTER TABLE devices ADD COLUMN search text GENERATED ALWAYS AS (
  lower(name || ' ' || dev_eui || ' ' || coalesce(address, ''))
) STORED;
CREATE INDEX devices_search_idx ON devices USING gin (search gin_trgm_ops);
