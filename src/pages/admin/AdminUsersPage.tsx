import { useState } from "react";
import { ShieldCheck, UserX, AlertCircle } from "lucide-react";
import Layout from "../../components/Layout";
import Modal from "../../components/Modal";
import { Spinner } from "../../components/Spinner";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [showMakeAdmin, setShowMakeAdmin] = useState(false);
  const [showDeactivate, setShowDeactivate] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleMakeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.makeAdmin({ email });
      showToast("User promoted to admin successfully!", "success");
      setShowMakeAdmin(false);
      setEmail("");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to make admin",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.deactivateUser({ email });
      showToast("User deactivated successfully", "success");
      setShowDeactivate(false);
      setEmail("");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to deactivate user",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1">
          User Management
        </h1>
        <p className="text-stone-500">
          Promote users to admin or deactivate accounts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl">
        <div className="card p-6 flex flex-col">
          <div className="w-12 h-12 bg-stone-900 rounded-xl flex items-center justify-center text-white mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1.5">
            Make Admin
          </h3>
          <p className="text-sm text-stone-500 mb-4 flex-1">
            Grant admin privileges to a user by their email address.
          </p>
          <button
            onClick={() => {
              setShowMakeAdmin(true);
              setEmail("");
            }}
            className="btn-primary w-full"
          >
            <ShieldCheck className="w-4 h-4" />
            Promote User
          </button>
        </div>

        <div className="card p-6 flex flex-col">
          <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white mb-4">
            <UserX className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1.5">
            Deactivate User
          </h3>
          <p className="text-sm text-stone-500 mb-4 flex-1">
            Deactivate a user account by their email address. This action is
            reversible.
          </p>
          <button
            onClick={() => {
              setShowDeactivate(true);
              setEmail("");
            }}
            className="btn-danger w-full"
          >
            <UserX className="w-4 h-4" />
            Deactivate User
          </button>
        </div>
      </div>

      {showMakeAdmin && (
        <Modal
          open
          onClose={() => setShowMakeAdmin(false)}
          title="Make Admin"
          size="sm"
        >
          <form onSubmit={handleMakeAdmin} className="space-y-4">
            <p className="text-sm text-stone-500">
              Enter the email address of the user you want to promote to admin.
            </p>
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="user@example.com"
                required
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowMakeAdmin(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <Spinner className="w-4 h-4 text-white" />
                ) : (
                  "Promote to Admin"
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showDeactivate && (
        <Modal
          open
          onClose={() => setShowDeactivate(false)}
          title="Deactivate User"
          size="sm"
        >
          <form onSubmit={handleDeactivate} className="space-y-4">
            <div className="flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                This will deactivate the user's account. They will no longer be
                able to log in.
              </p>
            </div>
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="user@example.com"
                required
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeactivate(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-danger" disabled={loading}>
                {loading ? (
                  <Spinner className="w-4 h-4 text-white" />
                ) : (
                  "Deactivate"
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
