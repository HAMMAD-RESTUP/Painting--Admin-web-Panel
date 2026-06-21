
import api from "../lib/api";

export const fetchDashboardData = async ({
  year,
} = {}) => {
  const response = await api.get(
    "/dashboard",
    {
      params: {
        year: year || undefined,
      },
    }
  );

  return response.data;
};