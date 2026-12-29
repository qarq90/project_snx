-- SnX schema for Neon Postgres. Safe to run more than once.
-- Column names are camelCase (quoted) to match the API payloads.

CREATE TABLE IF NOT EXISTS users (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username    text NOT NULL,
    email       text NOT NULL,
    password    text NOT NULL, -- scrypt hash, see src/lib/password.mjs
    phone       text NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS models (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email             text NOT NULL,
    name              text NOT NULL,
    "desc"            text NOT NULL DEFAULT '',
    scale             double precision NOT NULL DEFAULT 1,
    snapshot          text NOT NULL,
    "sizeType"        text NOT NULL DEFAULT 'size_M',
    "modelType"       text NOT NULL,
    "decalsData"      jsonb NOT NULL DEFAULT '[]'::jsonb,
    "modelColor"      text NOT NULL,
    "backgroundColor" text NOT NULL,
    "createdAt"       timestamptz NOT NULL DEFAULT now(),
    "updatedAt"       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cart (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email       text NOT NULL,
    name        text NOT NULL,
    img         text NOT NULL,
    type        text NOT NULL,
    price       numeric(10, 2) NOT NULL, -- line total (unit price x quantity)
    quantity    integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "firstName" text NOT NULL,
    "lastName"  text NOT NULL,
    email       text NOT NULL,
    feedback    text NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS models_email_name_key ON models (email, name);
CREATE INDEX IF NOT EXISTS models_email_updated_idx ON models (email, "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS models_type_updated_idx ON models ("modelType", "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS cart_email_created_idx ON cart (email, "createdAt" DESC);
