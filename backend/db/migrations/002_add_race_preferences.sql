ALTER TABLE users
    ADD COLUMN IF NOT EXISTS race_date DATE,
    ADD COLUMN IF NOT EXISTS checklist_state JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE users
    ADD CONSTRAINT users_checklist_state_object
    CHECK (jsonb_typeof(checklist_state) = 'object');
