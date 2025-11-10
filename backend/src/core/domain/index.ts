// This file defines the pure business objects (entities)
// for our application. These have no dependencies on frameworks
// or databases.

// ----------------------------------------------------
// 1. Route
// Represents a single, specific shipping route.
// This is richer than the DB model, including calculated fields.
// ----------------------------------------------------

export type Route = {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;    // gCO₂e/MJ
  fuelConsumption: number; // in tonnes (t)
  distance: number;        // in km
  totalEmissions: number;  // in tonnes (t)
  isBaseline: boolean;
};

// ----------------------------------------------------
// 2. Comparison
// Represents the result of comparing a route to a baseline.
// ----------------------------------------------------

export type ComparisonResult = {
  route: Route;
  baseline: Route;
  targetIntensity: number;
  percentDiff: number; // % difference from baseline
  isCompliant: boolean;  // Is it below the target?
};

// ----------------------------------------------------
// 3. Compliance
// Represents the core Compliance Balance (CB) for a ship.
// ----------------------------------------------------

export type ComplianceBalance = {
  shipId: string;
  year: number;
  // The calculated Compliance Balance in gCO₂e
  // Positive = Surplus, Negative = Deficit
  cbGco2eq: number;
  // The inputs used for the calculation
  actualIntensity: number;
  targetIntensity: number;
  energyInScope: number; // in MJ
};

// ----------------------------------------------------
// 4. Banking
// Represents a record of a banked surplus (Article 20).
// ----------------------------------------------------

export type BankEntry = {
  id: string;
  shipId: string;
  year: number;         // The year the surplus was *earned*
  amountGco2eq: number; // The amount banked
  isApplied: boolean;   // Has this been used up?
};

// ----------------------------------------------------
// 5. Pooling
// Represents the inputs and outputs for a pool (Article 21).
// ----------------------------------------------------

// A single member's data *before* pooling
export type PoolMemberInput = {
  shipId: string;
  // The ship's CB *after* all banking applications
  adjustedCb: number; 
};

// A single member's data *after* pooling logic
export type PoolMemberOutput = {
  shipId: string;
  cbBefore: number; // cbBefore (same as adjustedCb)
  cbAfter: number;  // cbAfter (the final allocated amount)
};

// The complete result of a successful pool creation
export type PoolResult = {
  poolId: string;
  year: number;
  totalPoolBalance: number; // Sum of all cbBefore
  members: PoolMemberOutput[];
};