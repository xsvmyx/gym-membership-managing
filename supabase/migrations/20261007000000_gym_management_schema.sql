-- Gym Management System Database Schema
-- Matches prompt.md technical specifications

-- 1. Members Table
CREATE TABLE IF NOT EXISTS members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    last_name VARCHAR(100) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    phone VARCHAR(50) NOT NULL UNIQUE,
    birth_date DATE,
    registration_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for member searching
CREATE INDEX IF NOT EXISTS idx_members_name ON members (last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_members_phone ON members (phone);

-- 2. Subscriptions Table
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    plan_type VARCHAR(100) NOT NULL,
    total_sessions INTEGER, -- NULL for unlimited
    remaining_sessions INTEGER NOT NULL DEFAULT 0,
    purchase_date TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for quick lookup of active member subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_member_active ON subscriptions (member_id, is_active);

-- 3. Sessions (Check-ins) Table
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time TIME NOT NULL DEFAULT CURRENT_TIME,
    duration INTEGER NOT NULL DEFAULT 60, -- minutes
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for session queries
CREATE INDEX IF NOT EXISTS idx_sessions_member_date ON sessions (member_id, date);
