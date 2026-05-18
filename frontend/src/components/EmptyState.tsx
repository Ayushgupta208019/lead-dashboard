import { Inbox } from "lucide-react";

export const EmptyState = ({ title, message }: { title: string; message: string }) => (
  <div className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-900">
    <Inbox className="mb-3 h-9 w-9 text-gray-400" aria-hidden />
    <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
    <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);

