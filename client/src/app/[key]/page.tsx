"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function RedirectPage() {
  const params = useParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(3);

  const key = params?.key as string;

  useEffect(() => {
    if (!key) {
      setError("Invalid short key provided.");
      setLoading(false);
      return;
    }

    const performRedirect = async () => {
      try {
        const API_BASE_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

        // Get the original URL through stats endpoint to track click
        const statsResponse = await fetch(
          `${API_BASE_URL}/api/v1/stats/${key}`
        );

        if (statsResponse.ok) {
          const data = await statsResponse.json();

          // Also call the redirect endpoint to increment click count
          fetch(`${API_BASE_URL}/${key}`, {
            method: "GET",
            redirect: "manual",
          }).catch(() => {}); // Ignore errors, just for click tracking

          // Start countdown
          const countdownInterval = setInterval(() => {
            setCountdown((prev) => {
              if (prev <= 1) {
                clearInterval(countdownInterval);
                // Perform redirect after countdown
                window.location.href = data.original_url;
                return 0;
              }
              return prev - 1;
            });
          }, 1000);

          setLoading(false);
        } else {
          const errorData = await statsResponse.json();
          setError(errorData.error || "URL not found or has expired.");
          setLoading(false);
        }
      } catch (err) {
        console.error("Redirect error:", err);
        setError("Failed to redirect. Please try again.");
        setLoading(false);
      }
    };

    performRedirect();
  }, [key]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="mb-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-600">
                  {countdown}
                </span>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Redirecting...
            </h1>
            <p className="text-gray-600">
              You'll be redirected in {countdown} second
              {countdown !== 1 ? "s" : ""}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Taking you to your destination...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-red-600 mb-2">
              URL Not Found
            </h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link
              href="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
