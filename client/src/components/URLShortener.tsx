"use client";
import React, { useState } from "react";
import { urlAPI } from "@/utils/api";
import { ShortenResponse } from "@/types";
import toast from "react-hot-toast";
import {
  Copy,
  ExternalLink,
  Settings,
  Link2,
  Sparkles,
  Clock,
  Check,
  ChevronDown,
  Zap,
} from "lucide-react";

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
  message?: string;
}

const URLShortener: React.FC = () => {
  const [url, setUrl] = useState("");
  const [customKey, setCustomKey] = useState("");
  const [expiresIn, setExpiresIn] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ShortenResponse | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      toast.error("URL must start with http:// or https://");
      return;
    }

    setLoading(true);

    try {
      const data = {
        url: url.trim(),
        ...(customKey.trim() && { custom_key: customKey.trim() }),
        ...(expiresIn && { expires_in: Number(expiresIn) * 3600 }),
      };

      const response = await urlAPI.shorten(data);
      setResult(response);
      toast.success("URL shortened successfully!");
    } catch (err: unknown) {
      const error = err as ApiError;
      const errorMessage =
        error.response?.data?.error || error.message || "Failed to shorten URL";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const resetForm = () => {
    setUrl("");
    setCustomKey("");
    setExpiresIn("");
    setResult(null);
    setShowAdvanced(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full mb-6">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-700">
            Lightning Fast URL Shortener
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent mb-4">
          Shorten & Share
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Transform your lengthy URLs into powerful, trackable short links in
          seconds
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 sm:p-12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 rounded-3xl"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full -translate-y-32 translate-x-32"></div>

        <div className="relative z-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* URL Input Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                  <Link2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Enter Your URL
                  </h2>
                  <p className="text-gray-600">Paste your long URL below</p>
                </div>
              </div>

              <div className="relative group">
                <input
                  type="url"
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/very-long-url-that-needs-shortening"
                  className="w-full px-6 py-4 text-lg bg-white border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 shadow-sm group-hover:shadow-md text-black"
                  disabled={loading}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Zap className="w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
              </div>
            </div>

            {/* Advanced Options */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors group"
              >
                <Settings className="w-4 h-4" />
                Advanced Options
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showAdvanced ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-50/80 rounded-2xl border border-gray-100">
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-800">
                      Custom Short Key
                    </label>
                    <input
                      type="text"
                      value={customKey}
                      onChange={(e) => setCustomKey(e.target.value)}
                      placeholder="my-awesome-link"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                      disabled={loading}
                      maxLength={10}
                    />
                    <p className="text-xs text-gray-500">
                      4-10 characters, letters and numbers only
                    </p>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                      <Clock className="w-4 h-4" />
                      Expiration Time
                    </label>
                    <select
                      value={expiresIn}
                      onChange={(e) =>
                        setExpiresIn(
                          e.target.value ? Number(e.target.value) : ""
                        )
                      }
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                      disabled={loading}
                    >
                      <option value="">Never expires</option>
                      <option value="1">1 hour</option>
                      <option value="24">24 hours</option>
                      <option value="168">1 week</option>
                      <option value="720">30 days</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-white/30 border-t-white"></div>
                  <span className="text-lg">Creating Magic...</span>
                </>
              ) : (
                <>
                  <Zap className="w-6 h-6" />
                  <span className="text-lg">Shorten URL</span>
                </>
              )}
            </button>
          </form>

          {/* Success Result */}
          {result && (
            <div className="mt-10 p-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl border-2 border-green-100 relative overflow-hidden">
              {/* Success Animation Background */}
              <div className="absolute top-4 right-4">
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center animate-pulse">
                  <Check className="w-8 h-8 text-white" />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-green-800 mb-2 flex items-center gap-3">
                    <Sparkles className="w-6 h-6" />
                    Success! Your Link is Ready
                  </h3>
                  <p className="text-green-700">
                    Your shortened URL is ready to share with the world
                  </p>
                </div>

                {/* Result URL Display */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-medium text-gray-600 mb-2">
                        Your shortened URL:
                      </p>
                      <p className="text-xl font-bold text-blue-600 truncate">
                        {result.short_url}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => copyToClipboard(result.short_url)}
                        className={`p-3 rounded-xl transition-all duration-200 ${
                          copied
                            ? "bg-green-100 text-green-600"
                            : "bg-blue-100 text-blue-600 hover:bg-blue-200"
                        }`}
                        title="Copy to clipboard"
                      >
                        {copied ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <Copy className="w-5 h-5" />
                        )}
                      </button>

                      <a
                        href={result.short_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-purple-100 text-purple-600 hover:bg-purple-200 rounded-xl transition-all duration-200"
                        title="Open in new tab"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    </div>
                  </div>

                  {result.expires_at && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                      <p className="text-sm text-amber-800 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Expires: {new Date(result.expires_at).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={resetForm}
                    className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-xl border border-gray-200 transition-all duration-200 hover:shadow-md"
                  >
                    Create Another Link
                  </button>

                  <button
                    onClick={() => copyToClipboard(result.short_url)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        {[
          {
            icon: Zap,
            title: "Lightning Fast",
            description:
              "Generate short URLs instantly with our optimized system",
          },
          {
            icon: Settings,
            title: "Customizable",
            description:
              "Add custom keys and set expiration times for your links",
          },
          {
            icon: ExternalLink,
            title: "Trackable",
            description:
              "Monitor clicks and engagement with detailed analytics",
          },
        ].map((feature, index) => (
          <div
            key={index}
            className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-300"
          >
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl w-fit mb-4">
              <feature.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {feature.title}
            </h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default URLShortener;
