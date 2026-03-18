"use client";
import { ReactNode } from "react";

export function Card({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-mantle-card border border-mantle-border rounded-xl p-5 ${className}`}
    >
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>{icon}</span>
        <span>{title}</span>
      </h2>
      {children}
    </div>
  );
}

export function StatBox({
  label,
  value,
  change,
  small = false,
}: {
  label: string;
  value: string;
  change?: string;
  small?: boolean;
}) {
  const isPositive = change && !change.startsWith("-");
  return (
    <div className="bg-mantle-dark/50 rounded-lg p-3">
      <div className="text-mantle-muted text-xs mb-1">{label}</div>
      <div className={`font-bold ${small ? "text-lg" : "text-xl"} text-white`}>
        {value}
      </div>
      {change && (
        <div
          className={`text-xs mt-1 ${isPositive ? "text-green-yield" : "text-mantle-red"}`}
        >
          {change}
        </div>
      )}
    </div>
  );
}
