import apiClient from "./apiClient";

import type {
  MonthlySummaryResponse,
} from "../types/analytics";

export async function getMonthlySummary(
    year: number,
    month: number,
    token: string,
    signal?: AbortSignal
): Promise<MonthlySummaryResponse> {
    
    const response =
        await apiClient.get<MonthlySummaryResponse>(
            `/analytics/monthly/${year}/${month}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                signal,
            }
        );

    return response.data;
}