import { AlertTriangle } from "lucide-react";
import { Button } from "./UI/Button";

type Props = { error: Error; resetError: () => void };

export function ErrorFallback({ error, resetError }: Props) {
  return (
    <div className="flex items-center justify-center min-h-screen from-red-50 via-white to-red-100 px-4">
      <div className="w-full max-w-2xl p-10 bg-white rounded-3xl shadow-2xl border border-red-300">
        <div className="flex flex-col items-center text-center space-y-6">
          <AlertTriangle className="size-16 text-red-500" />
          <h2 className="text-3xl font-bold text-red-600">
            Oops! Something went wrong.
          </h2>
          <p className="text-gray-700 text-base max-w-md">
            We apologize, but an unexpected error has occurred. You can try
            again or contact support if the issue persists.
          </p>
          <pre className="w-full max-h-60 overflow-auto bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-lg">
            {error.message}
          </pre>
          <Button
            onClick={resetError}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white"
          >
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
