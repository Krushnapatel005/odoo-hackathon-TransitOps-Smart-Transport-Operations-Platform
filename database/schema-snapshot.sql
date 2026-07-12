-- ============================================================
-- TransitOps Database Schema Snapshot
-- Database: transitops.db (SQLite)
-- ORM: Prisma 5.x
-- Generated: 2026-07-12
-- ============================================================

-- Users table
CREATE TABLE "User" (
    "id"           TEXT NOT NULL PRIMARY KEY,
    "email"        TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "name"         TEXT NOT NULL,
    "role"         TEXT NOT NULL,  -- 'Fleet Manager' | 'Dispatcher' | 'Safety Officer' | 'Financial Analyst'
    "createdAt"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    DATETIME NOT NULL
);

-- Vehicles table
CREATE TABLE "Vehicle" (
    "id"              TEXT    NOT NULL PRIMARY KEY,
    "regNo"           TEXT    NOT NULL UNIQUE,
    "name"            TEXT    NOT NULL,
    "model"           TEXT    NOT NULL,
    "type"            TEXT    NOT NULL,  -- 'Truck' | 'Mini Van' | 'Van'
    "capacity"        INTEGER NOT NULL,  -- kg
    "odometer"        INTEGER NOT NULL,  -- km
    "acquisitionCost" REAL    NOT NULL,
    "status"          TEXT    NOT NULL DEFAULT 'available',
    -- 'available' | 'on_trip' | 'dispatched' | 'in_shop' | 'off_duty' | 'retired'
    "utilization"     REAL    NOT NULL DEFAULT 0,  -- %
    "fuelEfficiency"  REAL    NOT NULL DEFAULT 0,  -- km/l
    "createdAt"       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       DATETIME NOT NULL
);

-- Drivers table
CREATE TABLE "Driver" (
    "id"                 TEXT    NOT NULL PRIMARY KEY,
    "name"               TEXT    NOT NULL,
    "licenseNo"          TEXT    NOT NULL UNIQUE,
    "vehicleCategory"    TEXT    NOT NULL,  -- 'Truck' | 'Mini Van' | 'Van'
    "expiryDate"         TEXT    NOT NULL,  -- ISO date
    "contact"            TEXT    NOT NULL,
    "tripCompletionRate" REAL    NOT NULL DEFAULT 0,   -- %
    "safetyRating"       REAL    NOT NULL DEFAULT 4.0, -- out of 5
    "status"             TEXT    NOT NULL DEFAULT 'off_duty',
    -- 'off_duty' | 'on_trip' | 'suspended'
    "avatarHue"          INTEGER NOT NULL DEFAULT 210,
    "createdAt"          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"          DATETIME NOT NULL
);

-- Trips table
CREATE TABLE "Trip" (
    "id"          TEXT NOT NULL PRIMARY KEY,
    "ref"         TEXT NOT NULL UNIQUE,
    "source"      TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "vehicleId"   TEXT NOT NULL,
    "driverId"    TEXT NOT NULL,
    "cargoWeight" REAL NOT NULL,  -- kg
    "distance"    REAL NOT NULL,  -- km
    "status"      TEXT NOT NULL DEFAULT 'draft',
    -- 'draft' | 'dispatched' | 'completed' | 'cancelled'
    "progress"    REAL NOT NULL DEFAULT 0,     -- %
    "eta"         TEXT NOT NULL DEFAULT 'Pending',
    "startedAt"   TEXT NOT NULL DEFAULT '—',
    "completedAt" TEXT,
    "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   DATETIME NOT NULL,
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id"),
    FOREIGN KEY ("driverId")  REFERENCES "Driver"("id")
);

-- Maintenance logs table
CREATE TABLE "MaintenanceLog" (
    "id"          TEXT NOT NULL PRIMARY KEY,
    "vehicleId"   TEXT NOT NULL,
    "serviceType" TEXT NOT NULL,
    "cost"        REAL NOT NULL,
    "logDate"     TEXT NOT NULL,
    "status"      TEXT NOT NULL DEFAULT 'scheduled',
    -- 'scheduled' | 'in_progress' | 'completed'
    "technician"  TEXT NOT NULL,
    "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   DATETIME NOT NULL,
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
);

-- Fuel logs table
CREATE TABLE "FuelLog" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "vehicleId" TEXT NOT NULL,
    "liters"    REAL NOT NULL,
    "cost"      REAL NOT NULL,
    "date"      TEXT NOT NULL,
    "odometer"  REAL NOT NULL,  -- km at fill
    "station"   TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
);

-- Expense logs table
CREATE TABLE "ExpenseLog" (
    "id"          TEXT NOT NULL PRIMARY KEY,
    "vehicleId"   TEXT NOT NULL,
    "category"    TEXT NOT NULL,  -- 'Toll' | 'Misc'
    "description" TEXT NOT NULL,
    "cost"        REAL NOT NULL,
    "date"        TEXT NOT NULL,
    "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
);

-- Indexes
CREATE INDEX "Trip_vehicleId_idx" ON "Trip"("vehicleId");
CREATE INDEX "Trip_driverId_idx"  ON "Trip"("driverId");
CREATE INDEX "MaintenanceLog_vehicleId_idx" ON "MaintenanceLog"("vehicleId");
CREATE INDEX "FuelLog_vehicleId_idx"        ON "FuelLog"("vehicleId");
CREATE INDEX "ExpenseLog_vehicleId_idx"     ON "ExpenseLog"("vehicleId");
