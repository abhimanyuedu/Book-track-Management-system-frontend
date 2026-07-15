import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, X, AlertCircle, ScanLine } from "lucide-react";

interface QRScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
  title: string;
  subtitle: string;
}

const containerId = "qr-scanner-container";
const isDev = import.meta.env.DEV;

export default function QRScanner({
  open,
  onClose,
  onScan,
  title,
  subtitle,
}: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const startedRef = useRef(false);
  const scannedRef = useRef(false);
  const onScanRef = useRef(onScan);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setError("");
    setStarting(true);
    startedRef.current = false;
    scannedRef.current = false;

    console.log("[QRScanner] initializing scanner for container:", containerId);

    const stopAndClean = async () => {
      const scanner = scannerRef.current;
      if (!scanner) return;
      scannerRef.current = null;
      try {
        const state = scanner.getState();
        console.log("[QRScanner] stopping scanner, current state:", state);
        if (state === 2) {
          await scanner.stop();
          console.log("[QRScanner] scanner stopped successfully");
        }
      } catch (err) {
        console.warn("[QRScanner] error stopping scanner:", err);
      }
      try {
        scanner.clear();
      } catch {
        /* already cleared */
      }
    };

    const handleScanSuccess = (decodedText: string, decodedResult: unknown) => {
      if (cancelled || scannedRef.current) return;
      scannedRef.current = true;

      console.log("[QRScanner] QR code detected:", decodedText);
      console.log("[QRScanner] decoded result:", decodedResult);

      stopAndClean().then(() => {
        if (!cancelled) {
          console.log("[QRScanner] calling onScan with:", decodedText);
          onScanRef.current(decodedText);
        }
      });
    };

    // Per-frame error — fires when no QR is found in the current frame.
    // This is normal and expected; ignore it and keep scanning.
    const handleScanError = (err: unknown) => {
      if (isDev && err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes("No QR code found") && !msg.includes("NotFoundException")) {
          console.debug("[QRScanner] per-frame scan error:", msg);
        }
      }
    };

    // Fixed scan area per official docs. A function-based qrbox can return 0
    // if the container hasn't been laid out yet, making the scan area 0x0.
    const scanConfig = {
      fps: 10,
      qrbox: 250,
    };

    const tryStart = async (
      html5Qrcode: Html5Qrcode,
      cameraIdOrConfig: string | { facingMode: string }
    ): Promise<boolean> => {
      const label =
        typeof cameraIdOrConfig === "string"
          ? `cameraId=${cameraIdOrConfig}`
          : `facingMode=${cameraIdOrConfig.facingMode}`;
      console.log("[QRScanner] attempting to start with", label);
      try {
        await html5Qrcode.start(
          cameraIdOrConfig,
          scanConfig,
          handleScanSuccess,
          handleScanError
        );
        console.log("[QRScanner] scanner started successfully with", label);
        return true;
      } catch (err) {
        console.error("[QRScanner] start attempt failed for", label, err);
        return false;
      }
    };

    const startScanner = async () => {
      if (startedRef.current) return;
      startedRef.current = true;

      try {
        console.log("[QRScanner] creating Html5Qrcode instance");
        const html5Qrcode = new Html5Qrcode(containerId, {
          verbose: isDev,
        });
        if (cancelled) {
          html5Qrcode.clear();
          return;
        }
        scannerRef.current = html5Qrcode;
        console.log("[QRScanner] Html5Qrcode instance created");

        let started = await tryStart(html5Qrcode, {
          facingMode: "environment",
        });
        if (cancelled) return;

        if (!started) {
          started = await tryStart(html5Qrcode, { facingMode: "user" });
          if (cancelled) return;
        }

        if (!started) {
          console.log("[QRScanner] enumerating cameras");
          try {
            const cameras = await Html5Qrcode.getCameras();
            if (cancelled) return;
            console.log(
              "[QRScanner] found cameras:",
              cameras?.map((c) => ({ id: c.id, label: c.label }))
            );
            if (cameras && cameras.length > 0) {
              for (const cam of cameras) {
                if (cancelled) return;
                started = await tryStart(html5Qrcode, cam.id);
                if (started) break;
              }
            }
          } catch (enumErr) {
            console.error("[QRScanner] camera enumeration failed:", enumErr);
          }
        }

        if (cancelled) return;

        if (!started) {
          throw new Error("Unable to start any camera on this device.");
        }

        console.log("[QRScanner] scanner is now active and scanning");
        setStarting(false);
      } catch (err) {
        console.error("[QRScanner] fatal start failure:", err);
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          setError(
            isDev
              ? `Camera error: ${msg}`
              : "Failed to start camera. Check browser console for details."
          );
          setStarting(false);
        }
      }
    };

    const timer = setTimeout(startScanner, 100);

    return () => {
      console.log("[QRScanner] cleanup — cancelling and stopping scanner");
      cancelled = true;
      clearTimeout(timer);
      startedRef.current = false;
      stopAndClean();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-white">
          <div className="flex items-center gap-2.5">
            <ScanLine className="w-5 h-5" />
            <h2 className="font-serif text-lg font-semibold">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="px-5 pt-4 text-sm text-stone-500">{subtitle}</p>

        <div className="p-5">
          {error ? (
            <div className="flex flex-col items-center text-center py-8">
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-3">
                <AlertCircle className="w-7 h-7 text-red-500" />
              </div>
              <p className="text-sm text-red-600 max-w-xs">{error}</p>
              <p className="text-xs text-stone-400 mt-2">
                Make sure your browser has camera access enabled.
              </p>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-stone-900 aspect-square">
              <div id={containerId} className="w-full h-full" />
              {starting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2">
                  <Camera className="w-8 h-8 animate-pulse" />
                  <p className="text-sm">Starting camera...</p>
                </div>
              )}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-56 h-56 border-2 border-white/70 rounded-xl relative">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 pb-5">
          <p className="text-xs text-stone-400 text-center">
            Point the camera at the QR code on the book. Scanning happens
            automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
