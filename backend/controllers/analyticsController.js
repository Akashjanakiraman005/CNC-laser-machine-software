import { getAnalyticsSummary } from "../services/analyticsService.js";
import { apiResponse } from "../utils/apiResponse.js";

export const getAnalytics = async (req, res, next) => {
  try {
    const summary = await getAnalyticsSummary();
    return apiResponse(res, 200, summary, "Analytics fetched");
  } catch (error) {
    return next(error);
  }
};
