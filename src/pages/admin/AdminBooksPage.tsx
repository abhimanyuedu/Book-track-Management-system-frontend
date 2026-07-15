import { useState, useEffect, useMemo } from "react";
import {
  BookMarked,
  Plus,
  Trash2,
  Pencil,
  Search,
  X,
} from "lucide-react";
import Layout from "../../components/Layout";
import { PageLoader, Spinner } from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import { StatusBadge } from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { api } from "../../api/client";
import type { BookRequest, BookDetailsUpdateDto, BookStatus } from "../../types";
import { useToast } from "../../context/ToastContext";

interface BookRow {
  bookId?: string;
  title?: string;
  author?: string;
  isbn?: string;
  publisher?: string;
  price?: number;
  category?: string;
  quantity?: number;
  status?: string;
  shelfLocation?: string;
  description?: string;
  copyId?: string;
}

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

const statusOptions: BookStatus[] = [
  "AVAILABLE",
  "PENDING",
  "BORROWED",
  "APPROVED",
  "LOST",
  "MAINTENANCE",
];

export default function AdminBooksPage() {
  const { showToast } = useToast();
  const [books, setBooks] = useState<BookRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState<BookRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BookRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBooks = () => {
    setLoading(true);
    api
      .getAllBooks()
      .then((data) => setBooks(extractBooks(data)))
      .catch(() => showToast("Failed to load books", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooks();
  }, [showToast]);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.isbn?.toLowerCase().includes(q)
      );
    });
  }, [books, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteBook([
        {
          title: deleteTarget.title || "",
          author: deleteTarget.author || "",
          isbn: deleteTarget.isbn || "",
        },
      ]);
      showToast("Book deleted successfully", "success");
      setBooks((prev) => prev.filter((b) => b !== deleteTarget));
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete book",
        "error"
      );
    } finally {
      setDeleting(false);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1">
            Manage Books
          </h1>
          <p className="text-stone-500">
            Add, edit, and remove books from the library collection.
          </p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Book
        </button>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search books..."
          className="input-field pl-11"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="w-7 h-7" />}
          title="No books found"
          message="Add your first book to start building the library collection."
          action={
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Add Book
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200">
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Title
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Author
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    ISBN
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Category
                  </th>
                  <th className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Status
                  </th>
                  <th className="text-right text-xs font-semibold text-stone-500 uppercase tracking-wider px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((book, idx) => (
                  <tr key={idx} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-stone-900">
                        {book.title || "Untitled"}
                      </div>
                      {book.shelfLocation && (
                        <div className="text-xs text-stone-400">
                          Shelf: {book.shelfLocation}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {book.author || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {book.isbn || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-600">
                      {book.category || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={book.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditTarget(book)}
                          className="btn-ghost text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                          title="Edit book"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(book)}
                          className="btn-ghost text-red-500 hover:bg-red-50 hover:text-red-700"
                          title="Delete book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <AddBookModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadBooks();
          }}
        />
      )}

      {editTarget && (
        <EditBookModal
          book={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={() => {
            setEditTarget(null);
            loadBooks();
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Book"
        message={`Are you sure you want to delete "${deleteTarget?.title}" by ${deleteTarget?.author}? This action cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}

function AddBookModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [books, setBooks] = useState<BookRequest[]>([
    {
      title: "",
      author: "",
      price: 0,
      isbn: "",
      publisher: "",
      category: "",
      quantity: 1,
      shelfLocation: "",
    },
  ]);

  const updateBook = (idx: number, field: keyof BookRequest, value: string | number) => {
    setBooks((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, [field]: value } : b))
    );
  };

  const addRow = () => {
    setBooks((prev) => [
      ...prev,
      {
        title: "",
        author: "",
        price: 0,
        isbn: "",
        publisher: "",
        category: "",
        quantity: 1,
        shelfLocation: "",
      },
    ]);
  };

  const removeRow = (idx: number) => {
    setBooks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.addBook(books);
      showToast("Book(s) added successfully!", "success");
      onSuccess();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to add book",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Add Book(s)" size="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {books.map((book, idx) => (
          <div
            key={idx}
            className="border border-stone-200 rounded-lg p-4 relative"
          >
            {books.length > 1 && (
              <button
                type="button"
                onClick={() => removeRow(idx)}
                className="absolute top-3 right-3 text-stone-400 hover:text-red-500 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Title</label>
                <input
                  type="text"
                  value={book.title}
                  onChange={(e) => updateBook(idx, "title", e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Author</label>
                <input
                  type="text"
                  value={book.author}
                  onChange={(e) => updateBook(idx, "author", e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">ISBN</label>
                <input
                  type="text"
                  value={book.isbn}
                  onChange={(e) => updateBook(idx, "isbn", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Publisher</label>
                <input
                  type="text"
                  value={book.publisher}
                  onChange={(e) => updateBook(idx, "publisher", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Category</label>
                <input
                  type="text"
                  value={book.category}
                  onChange={(e) => updateBook(idx, "category", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={book.price}
                  onChange={(e) =>
                    updateBook(idx, "price", parseFloat(e.target.value) || 0)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Quantity</label>
                <input
                  type="number"
                  value={book.quantity}
                  onChange={(e) =>
                    updateBook(idx, "quantity", parseInt(e.target.value) || 1)
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Shelf Location</label>
                <input
                  type="text"
                  value={book.shelfLocation}
                  onChange={(e) =>
                    updateBook(idx, "shelfLocation", e.target.value)
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addRow}
          className="btn-secondary w-full"
        >
          <Plus className="w-4 h-4" />
          Add Another Book
        </button>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Spinner className="w-4 h-4 text-white" /> : "Save Books"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EditBookModal({
  book,
  onClose,
  onSuccess,
}: {
  book: BookRow;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<BookDetailsUpdateDto>({
    title: book.title || "",
    author: book.author || "",
    isbn: book.isbn || "",
    publisher: book.publisher || "",
    price: book.price,
    category: book.category || "",
    quantity: book.quantity,
    description: book.description || "",
    copyId: book.copyId || "",
    status: (book.status as BookStatus) || "AVAILABLE",
    shelfLocation: book.shelfLocation || "",
  });

  const update = (field: keyof BookDetailsUpdateDto, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateBookDetails(form);
      showToast("Book updated successfully!", "success");
      onSuccess();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update book",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Edit Book" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Author</label>
            <input
              type="text"
              value={form.author}
              onChange={(e) => update("author", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">ISBN</label>
            <input
              type="text"
              value={form.isbn}
              onChange={(e) => update("isbn", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Publisher</label>
            <input
              type="text"
              value={form.publisher}
              onChange={(e) => update("publisher", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Category</label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Price</label>
            <input
              type="number"
              step="0.01"
              value={form.price ?? 0}
              onChange={(e) => update("price", parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Quantity</label>
            <input
              type="number"
              value={form.quantity ?? 1}
              onChange={(e) => update("quantity", parseInt(e.target.value) || 1)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Shelf Location</label>
            <input
              type="text"
              value={form.shelfLocation}
              onChange={(e) => update("shelfLocation", e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className="input-field"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Copy ID</label>
            <input
              type="text"
              value={form.copyId}
              onChange={(e) => update("copyId", e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className="input-field min-h-[80px] resize-y"
            rows={3}
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Spinner className="w-4 h-4 text-white" /> : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
