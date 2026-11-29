-- The EM300-DI decoder now skips the device information channels (0xFF …)
-- that a device sends after it powers on. Before, such a channel ended the
-- walk, so an uplink that began with one lost its pulse count. Mark those
-- uplinks, so the decode worker decodes them again.

-- +goose Up
UPDATE uplinks SET decode_pending = true
WHERE decoder = 'milesight_em300_di' AND pulse_count IS NULL AND substring(payload FROM 1 FOR 1) = '\xff'::bytea;

-- +goose Down
-- The decoded values stay; a decode again changes nothing that needs undoing.
SELECT 1;
