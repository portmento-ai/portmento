-- Create the user
CREATE USER agentruntimeapp WITH PASSWORD 'SBj06YGQpaja6MF1191z6EIf';

-- Grant connect privilege to the database
GRANT CONNECT ON DATABASE portmento TO agentruntimeapp;

-- Grant usage privilege on the schema (assuming public schema)
GRANT USAGE ON SCHEMA public TO agentruntimeapp;

-- Grant select, insert, update, and delete privileges on all current tables in the public schema
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO agentruntimeapp;

-- Additionally, grant select, insert, update, and delete privileges on all future tables in the public schema
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO agentruntimeapp;

-- Grant the same privileges on all sequences for auto-increment columns
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO agentruntimeapp;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO agentruntimeapp;