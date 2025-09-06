"use client";
import React, { useState } from "react";
import { urlAPI } from "@/utils/api";
import { URLStats as URLStatsType } from "@/types";
import toast from "react-hot-toast";
import { BarChart3, ExternalLink } from "lucide-react";
import Link from "next/link";

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
  message?: string;
}

const URLStats: React.FC = () => {
  const [shortKey, setShortKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<URLStatsType | null>(null);

  const extractKeyFromInput = (input: string): string => {
    const trimmedInput = input.trim();

    // If it looks like a URL, extract the key part
    if (
      trimmedInput.startsWith("http://") ||
      trimmedInput.startsWith("https://")
    ) {
      try {
        const url = new URL(trimmedInput);
        const pathParts = url.pathname
          .split("/")
          .filter((part) => part.length > 0);
        return pathParts[pathParts.length - 1] || ""; // Get the last part of the path
      } catch {
        // If URL parsing fails, return the original input
        return trimmedInput;
      }
    }

    // If it's already just a key, return it
    return trimmedInput;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!shortKey.trim()) {
      toast.error("Please enter a short key");
      return;
    }
    const extractedKey = extractKeyFromInput(shortKey);

    if (!extractedKey) {
      toast.error("Invalid URL or key format");
      return;
    }
    setLoading(true);

    try {
      console.log(shortKey);
      const response = await urlAPI.getStats(extractedKey);
      setStats(response);
    } catch (err: unknown) {
      const error = err as ApiError;
      const errorMessage =
        error.response?.data?.error || error.message || "Failed to fetch stats";
      toast.error(errorMessage);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-2">
            <BarChart3 className="w-8 h-8 text-blue-600 mr-2" />
            <h2 className="text-2xl font-bold text-gray-900">URL Statistics</h2>
          </div>
          <p className="text-gray-600">
            View analytics for your shortened URLs
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={shortKey}
              onChange={(e) => setShortKey(e.target.value)}
              placeholder="Enter short key (e.g., abc123)"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !shortKey.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
            >
              {loading ? "Loading..." : "Get Stats"}
            </button>
          </div>
        </form>

        {stats && (
          <div className="space-y-6">
            {/* Main Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-800 mb-1">
                  Total Clicks
                </h3>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.click_count.toLocaleString()}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-green-800 mb-1">
                  Created
                </h3>
                <p className="text-sm text-green-600">
                  {new Date(stats.created_at).toLocaleDateString()}
                </p>
                <p className="text-xs text-green-500">
                  {new Date(stats.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>

            {/* URL Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                URL Details
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Short URL
                  </label>
                  <div className="flex items-center justify-between bg-white p-3 rounded border">
                    <span className="text-blue-600 font-medium truncate">
                      {stats.short_url}
                    </span>
                    <Link
                      href={stats.short_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-blue-600 transition-colors ml-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Original URL
                  </label>
                  <div className="bg-white p-3 rounded border">
                    <span className="text-gray-800 break-all">
                      {stats.original_url}
                    </span>
                  </div>
                </div>

                {stats.expires_at && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Expires At
                    </label>
                    <div className="bg-white p-3 rounded border">
                      <span className="text-red-600">
                        {new Date(stats.expires_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default URLStats;
