import { useState } from "react";
import { QrCode, Download } from "lucide-react";
import Layout from "../../components/Layout";
import { Spinner } from "../../components/Spinner";
import { api } from "../../api/client";
import { useToast } from "../../context/ToastContext";

export default function AdminQRCodesPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await api.generateQRCodes();
      setResult(data);
      showToast("QR codes generated successfully!", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to generate QR codes",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;
    if (typeof result === "string") {
      return (
        <div className="mt-6 card p-6">
          <h3 className="font-serif text-lg font-semibold text-stone-900 mb-3">
            Generated QR Codes
          </h3>
          <pre className="text-sm text-stone-600 bg-stone-50 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap break-words">
            {result}
          </pre>
        </div>
      );
    }
    if (Array.isArray(result)) {
      return (
        <div className="mt-6 card p-6">
          <h3 className="font-serif text-lg font-semibold text-stone-900 mb-3">
            Generated QR Codes ({result.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {result.map((item, idx) => (
              <div
                key={idx}
                className="border border-stone-200 rounded-lg p-4 bg-stone-50"
              >
                <pre className="text-xs text-stone-600 whitespace-pre-wrap break-words">
                  {typeof item === "string"
                    ? item
                    : JSON.stringify(item, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="mt-6 card p-6">
        <h3 className="font-serif text-lg font-semibold text-stone-900 mb-3">
          Generated QR Codes
        </h3>
        <pre className="text-sm text-stone-600 bg-stone-50 rounded-lg p-4 overflow-x-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      </div>
    );
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-1">
          QR Code Generation
        </h1>
        <p className="text-stone-500">
          Generate QR code strings for all books in the library.
        </p>
      </div>

      <div className="card p-8 flex flex-col items-center text-center max-w-lg mx-auto">
        <div className="w-16 h-16 bg-stone-900 rounded-2xl flex items-center justify-center text-white mb-5">
          <QrCode className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-xl font-semibold text-stone-900 mb-2">
          Generate All QR Codes
        </h2>
        <p className="text-sm text-stone-500 mb-6">
          Click the button below to generate QR code strings for every book in
          your library. These can be printed and attached to physical copies.
        </p>
        <button
          onClick={handleGenerate}
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading ? (
            <Spinner className="w-4 h-4 text-white" />
          ) : (
            <>
              <Download className="w-4 h-4" />
              Generate QR Codes
            </>
          )}
        </button>
      </div>

      {renderResult()}
    </Layout>
  );
}
