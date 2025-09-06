import axios from "axios";
import { ShortenRequest, ShortenResponse, URLStats } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const urlAPI = {
  shorten: async (data: ShortenRequest): Promise<ShortenResponse> => {
    const response = await api.post("/api/v1/shorten", data);
    return response.data;
  },

  getStats: async (shortKey: string): Promise<URLStats> => {
    const response = await api.get(`/api/v1/stats/${shortKey}`);
    return response.data;
  },

  redirect: (shortKey: string): string => {
    return `${API_BASE_URL}/${shortKey}`;
  },
};
