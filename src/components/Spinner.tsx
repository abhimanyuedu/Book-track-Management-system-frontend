import { Loader2 } from "lucide-react";

export function Spinner({ className = "w-5 h-5" }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin text-stone-400`} />;
}

export function FullPageLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-stone-50">
      <Spinner className="w-8 h-8" />
      <p className="text-stone-500 text-sm font-medium">{message}</p>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner className="w-8 h-8" />
    </div>
  );
}

export function ButtonLoader() {
  return <Spinner className="w-4 h-4 text-white" />;
}
