import { ExclamationCircleIcon } from "@heroicons/react/24/outline";

interface ErrorStateProps {
  message: string;
}

export default function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl shadow-xl p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <ExclamationCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-red-900 dark:text-red-200 mb-1">
            Error
          </h3>
          <p className="text-sm text-red-700 dark:text-red-300">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
