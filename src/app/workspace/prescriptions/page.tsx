"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Tesseract from "tesseract.js";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const emptyEye = {
  sph: "",
  cyl: "",
  axis: "",
  add: "",
};

export default function PrescriptionsPage() {
  const [type, setType] = useState("Single Vision");
  const [right, setRight] = useState(emptyEye);
  const [left, setLeft] = useState(emptyEye);
  const [pd, setPd] = useState("");
  const [notes, setNotes] = useState("");
  const [ocr, setOcr] = useState("");
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function scanPrescription(file: File) {
    setScanning(true);
    setMessage("Scanning prescription...");

    try {
      const result = await Tesseract.recognize(file, "eng");
      const text = result.data.text;

      setOcr(text);
      setMessage(
        "Scan complete. Review the extracted text and enter the values below."
      );

      // OCR text is retained for review.
      // Do not automatically assign uncertain optical values.
    } catch {
      setMessage("Scanning failed. Please upload a clearer image.");
    } finally {
      setScanning(false);
    }
  }

  async function savePrescription() {
    setSaving(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please sign in again.");
      }

      const { error } = await supabase
        .from("prescriptions")
        .insert({
          owner_id: user.id,
          prescription_type: type,
          right_eye: right,
          left_eye: left,
          pd,
          notes,
          original_ocr_text: ocr,
        });

      if (error) throw error;

      setMessage("Prescription saved successfully.");
      setRight(emptyEye);
      setLeft(emptyEye);
      setPd("");
      setNotes("");
      setOcr("");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save prescription."
      );
    } finally {
      setSaving(false);
    }
  }

  const eyeFields = (
    eye: typeof emptyEye,
    update: (value: typeof emptyEye) => void
  ) => (
    <div className="prescription-fields">
      {(["sph", "cyl", "axis", "add"] as const).map((field) => (
        <label key={field}>
          {field.toUpperCase()}
          <input
            value={eye[field]}
            placeholder="0.00"
            onChange={(e) =>
              update({ ...eye, [field]: e.target.value })
            }
          />
        </label>
      ))}
    </div>
  );

  return (
    <main className="prescription-page">
      <header className="prescription-header">
        <div>
          <span className="prescription-eyebrow">
            OPTIFORM / MANAGEMENT
          </span>
          <h1>Prescriptions</h1>
          <p>Manage, scan and save optical prescriptions.</p>
        </div>
        <span className="prescription-status">SMART WORKSPACE</span>
      </header>

      <section className="prescription-panel">
        <h2>AI Prescription Scanner</h2>
        <p>Upload a prescription image for OCR extraction.</p>

        <label className="prescription-upload">
          <span>{scanning ? "Scanning..." : "＋ Upload Prescription"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={scanning}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void scanPrescription(file);
            }}
          />
        </label>

        {ocr && (
          <div className="ocr-result">
            <h3>Extracted Text — Review</h3>
            <textarea
              value={ocr}
              onChange={(e) => setOcr(e.target.value)}
              rows={6}
            />
          </div>
        )}
      </section>

      <section className="prescription-panel">
        <h2>Prescription Details</h2>

        <label className="prescription-select">
          Prescription Type
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option>Single Vision</option>
            <option>Bifocal</option>
            <option>Progressive</option>
          </select>
        </label>

        <div className="eye-section">
          <h3>Right Eye (OD)</h3>
          {eyeFields(right, setRight)}
        </div>

        <div className="eye-section">
          <h3>Left Eye (OS)</h3>
          {eyeFields(left, setLeft)}
        </div>

        <label className="prescription-select">
          Pupillary Distance (PD)
          <input
            value={pd}
            onChange={(e) => setPd(e.target.value)}
            placeholder="e.g. 63"
          />
        </label>

        <label className="prescription-select">
          Additional Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </label>

        <button
          className="prescription-save"
          onClick={() => void savePrescription()}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Prescription"}
        </button>

        {message && <p className="prescription-message">{message}</p>}
      </section>
    </main>
  );
      }

