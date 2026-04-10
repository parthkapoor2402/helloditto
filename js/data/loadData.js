import {
  MOCK_BUDGET_ALLOCATION,
  MOCK_CAMPAIGNS,
  MOCK_GEO_PAID,
  MOCK_KPI,
  MOCK_LEAD_FORECAST,
} from "./mockData.js";

/**
 * @returns {Promise<{ kpi: object, leadForecast: object, budget: object, campaigns: object[], geoPaid: object, asOf?: string }>}
 */
export function loadDashboardData() {
  return Promise.resolve({
    kpi: MOCK_KPI,
    leadForecast: MOCK_LEAD_FORECAST,
    budget: MOCK_BUDGET_ALLOCATION,
    campaigns: MOCK_CAMPAIGNS,
    geoPaid: MOCK_GEO_PAID,
    asOf: new Date().toISOString(),
  });
}
