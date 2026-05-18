import { Link } from "react-router-dom";

type AuthShellProps = {
  title: string;
  subtitle: string;
  footerLabel: string;
  footerLink: string;
  footerText: string;
  children: React.ReactNode;
};

export const AuthShell = ({ title, subtitle, footerLabel, footerLink, footerText, children }: AuthShellProps) => (
  <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
    <div className="w-full max-w-md">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-mint">Smart Leads</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-950 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{subtitle}</p>
      </div>
      <div className="rounded-md border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {children}
      </div>
      <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-300">
        {footerText}{" "}
        <Link className="font-semibold text-mint hover:text-teal-600" to={footerLink}>
          {footerLabel}
        </Link>
      </p>
    </div>
  </div>
);

