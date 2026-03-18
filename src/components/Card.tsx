"use client";
import { ReactNode } from "react";

export function Card({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-mantle-card border border-mantle-border rounded-2xl p-6 hover:border-mantle-border-light transition-colors ${className}`}
    >
      <h2 className="text-base font-semibold mb-5 flex items-center gap-2.5 text-mantle-text">
        <span className="text-mantle-primary">{icon}</span>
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
    <div className="bg-mantle-bg/60 rounded-xl p-3.5 border border-mantle-border/50">
      <div className="text-mantle-muted text-[11px] uppercase tracking-wider mb-1.5">{label}</div>
      <div className={`font-bold ${small ? "text-base" : "text-lg"} text-white leading-tight`}>
        {value}
      </div>
      {change && (
        <div
          className={`text-[11px] mt-1.5 font-medium ${isPositive ? "text-green-up" : "text-red-down"}`}
        >
          {change}
        </div>
      )}
    </div>
  );
}
