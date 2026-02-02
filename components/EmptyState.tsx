"use client";

import { ReactNode } from "react";
import { ClockIcon } from "@heroicons/react/24/outline";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
}

export default function EmptyState({ 
  icon, 
  title, 
  description, 
  className = "" 
}: EmptyStateProps) {
  const defaultIcon = (
    <ClockIcon className="mx-auto h-12 w-12 text-slate-400" />
  );

  return (
    <div className={`text-center py-12 text-slate-500 dark:text-slate-400 ${className}`}>
      <div className="mb-4">
        {icon || defaultIcon}
      </div>
      <p className="text-lg font-medium">{title}</p>
      {description && (
        <p className="text-sm mt-2">{description}</p>
      )}
    </div>
  );
}
