export interface FunnelStep {
  step: string;
  users: number;
  dropoffRate: number; // percentage 0-100
}

export interface CohortData {
  cohort: string; // e.g., "Week 1"
  size: number;
  retention: number[]; // e.g., [100, 80, 60...]
}

export interface SessionDurationData {
  range: string; // e.g., "0-10s"
  count: number;
}

export interface GeoData {
  country: string;
  users: number;
}

export const getFunnelData = (days: number = 30): FunnelStep[] => {
  // Mock logic: generate base users based on days
  // More days -> more users
  const multiplier = days / 30;
  const baseUsers = 5000 * multiplier;

  return [
    { step: "Landing Page", users: Math.floor(baseUsers), dropoffRate: 0 },
    { step: "Sign Up", users: Math.floor(baseUsers * 0.45), dropoffRate: 55 },
    { step: "Onboarding", users: Math.floor(baseUsers * 0.45 * 0.8), dropoffRate: 20 },
    { step: "First Action", users: Math.floor(baseUsers * 0.45 * 0.8 * 0.6), dropoffRate: 40 },
    { step: "Retained", users: Math.floor(baseUsers * 0.45 * 0.8 * 0.6 * 0.7), dropoffRate: 30 },
  ];
};

export const getCohortData = (): CohortData[] => {
  // 5 weeks of data
  // Week 1 is oldest (full data), Week 5 is newest (only initial data)
  const weeks = ["Jan 1", "Jan 8", "Jan 15", "Jan 22", "Jan 29"];

  return weeks.map((week, i) => {
    const size = 500 + Math.floor(Math.random() * 200);
    const retention = [100];
    let current = 100;

    // Total 5 columns max.
    // i=0 (Jan 1): needs 4 more points (Weeks 1,2,3,4) -> Total 5
    // i=4 (Jan 29): needs 0 more points -> Total 1

    const remainingWeeks = 4 - i;

    for (let j = 0; j < remainingWeeks; j++) {
       // Decay factor random between 0.8 and 0.95
       const decay = 0.8 + Math.random() * 0.15;
       current = current * decay;
       retention.push(Math.round(current));
    }

    return {
      cohort: week,
      size,
      retention,
    };
  });
};

export const getSessionDurationData = (): SessionDurationData[] => {
  return [
    { range: "0-10s", count: 450 },
    { range: "11-30s", count: 320 },
    { range: "31-60s", count: 210 },
    { range: "1-3m", count: 150 },
    { range: "3-5m", count: 80 },
    { range: ">5m", count: 40 },
  ];
};

export const getGeoData = (): GeoData[] => {
  return [
    { country: "United States", users: 1200 },
    { country: "United Kingdom", users: 800 },
    { country: "Germany", users: 600 },
    { country: "Japan", users: 550 },
    { country: "Canada", users: 400 },
    { country: "France", users: 350 },
    { country: "Australia", users: 300 },
  ];
};
