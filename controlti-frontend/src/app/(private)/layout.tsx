"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authStatus, setAuthStatus] = useState<
    "checking" | "authorized" | "unauthorized"
  >("checking");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const token = localStorage.getItem("token");

      setAuthStatus(token ? "authorized" : "unauthorized");
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (authStatus === "unauthorized") {
      router.replace("/login");
    }
  }, [authStatus, router]);

  if (authStatus !== "authorized") {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar />
      <div className="min-w-0 flex-1 overflow-y-auto p-6">{children}</div>
    </div>
  );
}
