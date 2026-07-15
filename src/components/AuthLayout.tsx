import { type ReactNode } from "react";
import { BookOpen, BookMarked, Library, Search } from "lucide-react";

export default function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-stone-50">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 bg-stone-900 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-xl font-bold text-stone-900">
                BookTrack
              </span>
              <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">
                Library Management
              </span>
            </div>
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900 mb-2">
            {title}
          </h1>
          <p className="text-stone-500 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex flex-1 bg-stone-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-amber-200 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-md text-white">
          <h2 className="font-serif text-4xl font-bold leading-tight mb-6">
            Your complete library, beautifully organized.
          </h2>
          <p className="text-stone-300 text-lg mb-10 leading-relaxed">
            Track every book, manage borrowing requests, and keep your collection
            in perfect order — all in one elegant platform.
          </p>
          <div className="space-y-5">
            <Feature
              icon={<Library className="w-5 h-5" />}
              title="Browse the Collection"
              desc="Explore available books with rich details and real-time status."
            />
            <Feature
              icon={<BookMarked className="w-5 h-5" />}
              title="Seamless Borrowing"
              desc="Request, track, and return books with an intuitive workflow."
            />
            <Feature
              icon={<Search className="w-5 h-5" />}
              title="Powerful Admin Tools"
              desc="Dashboard, QR codes, history tracking, and user management."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-white mb-0.5">{title}</h3>
        <p className="text-sm text-stone-400">{desc}</p>
      </div>
    </div>
  );
}
