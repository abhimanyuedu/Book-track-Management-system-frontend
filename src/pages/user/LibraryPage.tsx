import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  Library as LibraryIcon,
  BookOpen,
  ScanLine,
  BookCheck,
  CheckCircle,
} from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader, Spinner } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import QRScanner from "../../components/QRScanner";
import Modal from "../../components/Modal";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

interface BookRow {
  bookId?: string;
  title?: string;
  author?: string;
  category?: string;
  isbn?: string;
  status?: string;
  quantity?: number;
  price?: number;
  publisher?: string;
  shelfLocation?: string;
  description?: string;
}

type ScanMode = "borrow" | "return" | null;

function extractBooks(data: unknown): BookRow[] {
  if (Array.isArray(data)) return data as BookRow[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const key of ["books", "data", "content", "result", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as BookRow[];
    }
  }
  return [];
}

export default function LibraryPage() {
  const { showToast } = useToast();
  const [books, setBooks] = useState<BookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [scanMode, setScanMode] = useState<ScanMode>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannedId, setScannedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    api
      .getAllBooks()
      .then((data) => setBooks(extractBooks(data)))
      .catch(() => showToast("Failed to load books", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const categories = useMemo(() => {
    const cats = new Set(books.map((b) => b.category).filter(Boolean));
    return ["All", ...Array.from(cats).sort()];
  }, [books]);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      const matchesSearch =
        !search ||
        b.title?.toLowerCase().includes(search.toLowerCase()) ||
        b.author?.toLowerCase().includes(search.toLowerCase()) ||
        b.isbn?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || b.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [books, search, category]);

  const handleScan = useCallback((decodedText: string) => {
    console.log("[LibraryPage] QR scan result received:", decodedText);
    // Close scanner immediately; keep scanMode for the confirmation dialog
    setScannerOpen(false);
    setScannedId(decodedText);
  }, []);

  const confirmBorrow = async () => {
    if (!scannedId) return;
    setActionLoading(true);
    try {
      await api.requestBook({ bookId: scannedId });
      showToast("Book request sent successfully!", "success");
      setScannedId(null);
      setScanMode(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to request book",
        "error"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const confirmReturn = async () => {
    if (!scannedId) return;
    setActionLoading(true);
    try {
      await api.submissionRequestOfBook({ copyId: scannedId });
      showToast("Book return request sent successfully!", "success");
      setScannedId(null);
      setScanMode(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to submit book return",
        "error"
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1">
          Library Collection
        </h1>
        <p className="text-stone-500">
          Browse {books.length} books. Scan a book's QR code to borrow or
          return.
        </p>
      </div>

      {/* Scan Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <button
          onClick={() => {
            setScanMode("borrow");
            setScannerOpen(true);
          }}
          className="group card p-6 flex items-center gap-4 hover:shadow-md hover:border-stone-400 transition-all duration-200 text-left"
        >
          <div className="w-14 h-14 bg-stone-900 rounded-xl flex items-center justify-center text-white group-hover:bg-stone-800 transition flex-shrink-0">
            <ScanLine className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-stone-900">
              Scan to Borrow
            </h3>
            <p className="text-sm text-stone-500">
              Scan a book's QR code to request borrowing it.
            </p>
          </div>
        </button>

        <button
          onClick={() => {
            setScanMode("return");
            setScannerOpen(true);
          }}
          className="group card p-6 flex items-center gap-4 hover:shadow-md hover:border-stone-400 transition-all duration-200 text-left"
        >
          <div className="w-14 h-14 bg-emerald-600 rounded-xl flex items-center justify-center text-white group-hover:bg-emerald-700 transition flex-shrink-0">
            <BookCheck className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-stone-900">
              Scan to Return
            </h3>
            <p className="text-sm text-stone-500">
              Scan a book's QR code to submit its return.
            </p>
          </div>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, or ISBN..."
            className="input-field pl-11"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-56"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Book Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<LibraryIcon className="w-7 h-7" />}
          title="No books found"
          message="Try adjusting your search or filters to find what you're looking for."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((book, idx) => (
            <div
              key={book.bookId || idx}
              className="card p-5 flex flex-col hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 animate-fade-up"
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-16 bg-gradient-to-br from-stone-200 to-stone-300 rounded-md flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-stone-500" />
                </div>
                <StatusBadge status={book.status} />
              </div>
              <h3 className="font-serif font-semibold text-stone-900 leading-snug mb-1 line-clamp-2">
                {book.title || "Untitled"}
              </h3>
              <p className="text-sm text-stone-500 mb-3">
                by {book.author || "Unknown"}
              </p>
              {book.category && (
                <span className="inline-block self-start text-xs font-medium px-2 py-0.5 bg-stone-100 text-stone-600 rounded mb-3">
                  {book.category}
                </span>
              )}
              <div className="text-xs text-stone-400 space-y-0.5 flex-1">
                {book.isbn && <p>ISBN: {book.isbn}</p>}
                {book.publisher && <p>Publisher: {book.publisher}</p>}
                {book.shelfLocation && <p>Shelf: {book.shelfLocation}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScanner
        open={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          setScanMode(null);
        }}
        onScan={handleScan}
        title={scanMode === "borrow" ? "Scan to Borrow" : "Scan to Return"}
        subtitle={
          scanMode === "borrow"
            ? "Scan the QR code on the book you want to borrow."
            : "Scan the QR code on the book you want to return."
        }
      />

      {/* Confirmation Modal */}
      {scannedId && (
        <Modal
          open
          onClose={() => {
            if (!actionLoading) {
              setScannedId(null);
              setScanMode(null);
            }
          }}
          title={scanMode === "borrow" ? "Confirm Borrow Request" : "Confirm Return Request"}
          size="sm"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 bg-stone-50 rounded-lg border border-stone-200">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  scanMode === "borrow"
                    ? "bg-stone-900 text-white"
                    : "bg-emerald-600 text-white"
                }`}
              >
                {scanMode === "borrow" ? (
                  <BookOpen className="w-5 h-5" />
                ) : (
                  <BookCheck className="w-5 h-5" />
                )}
              </div>
              <p className="text-sm text-stone-600">
                {scanMode === "borrow"
                  ? "A book was detected. Do you want to borrow this book? The admin will review and approve your request."
                  : "A book was detected. Do you want to return this book? The admin will review and confirm the return."}
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setScannedId(null);
                  setScanMode(null);
                }}
                className="btn-secondary"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={scanMode === "borrow" ? confirmBorrow : confirmReturn}
                className={scanMode === "borrow" ? "btn-primary" : "btn-primary !bg-emerald-600 hover:!bg-emerald-700"}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <Spinner className="w-4 h-4 text-white" />
                ) : scanMode === "borrow" ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirm Borrow
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirm Return
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
