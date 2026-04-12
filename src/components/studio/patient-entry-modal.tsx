"use client";

import { useState, useRef } from "react";
import { Search, Loader2, User, Check, Plus, X, ArrowRight } from "lucide-react";
import { findPatient, getOrCreatePatient } from "@/lib/patients";
import { Patient } from "@/lib/database.types";

interface PatientEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: (patient: {
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
    phone: string;
  }) => void;
  templateName: string;
}

// Generate unique patient ID
function generatePatientId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `PT-${timestamp}-${random}`;
}

export function PatientEntryModal({ isOpen, onClose, onProceed, templateName }: PatientEntryModalProps) {
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [phone, setPhone] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [error, setError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (term: string) => {
    setPatientName(term);
    setSelectedPatient(null);
    // Clear previous patient ID when searching
    if (patientId) setPatientId("");

    if (term.length < 2) {
      setPatients([]);
      setShowDropdown(false);
      return;
    }

    setIsSearching(true);
    setShowDropdown(true);
    try {
      const result = await findPatient(term);
      if (result.success && result.patients) {
        setPatients(result.patients);
      } else {
        setPatients([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setPatients([]);
    }
    setIsSearching(false);
  };

  const handleSelectPatient = (patient: Patient) => {
    setPatientName(patient.patient_name);
    setPatientId(patient.patient_id); // Keep existing patient ID
    setAge(patient.age || "");
    setSex(patient.sex || "");
    setPhone(patient.phone || "");
    setSelectedPatient(patient);
    setShowDropdown(false);
  };

  const handleCreateNew = () => {
    setSelectedPatient(null);
    // Auto-generate patient ID for new patient
    const newId = generatePatientId();
    setPatientId(newId);
    setAge("");
    setSex("");
    setPhone("");
    setShowDropdown(false);
  };

  const handleProceed = async () => {
    if (!patientName) {
      setError("Patient name is required");
      return;
    }

    // If no patient ID (shouldn't happen), generate one
    const finalPatientId = patientId || generatePatientId();

    setError("");

    // Create or get patient in database
    const result = await getOrCreatePatient(
      finalPatientId,
      patientName,
      age,
      sex,
      phone
    );

    if (!result.success) {
      setError("Failed to save patient: " + result.error);
      return;
    }

    onProceed({
      patientId: finalPatientId,
      patientName,
      age,
      sex,
      phone,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Patient Information</h2>
              <p className="text-blue-100 text-sm mt-1">Template: {templateName}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Patient Name with Search */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Patient Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                value={patientName}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => patientName.length >= 2 && setShowDropdown(true)}
                placeholder="Search existing patient or enter new name..."
                className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
              {isSearching && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
                </div>
              )}
              {selectedPatient && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <Check className="h-5 w-5 text-green-500" />
                </div>
              )}
            </div>

            {/* Dropdown */}
            {showDropdown && (
              <div className="absolute z-50 w-full mt-1 bg-white rounded-xl border border-slate-200 shadow-lg max-h-60 overflow-auto">
                {patients.length > 0 && (
                  <>
                    <div className="px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-b">
                      Found {patients.length} patient{patients.length !== 1 ? "s" : ""}
                    </div>
                    {patients.map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => handleSelectPatient(patient)}
                        className="px-4 py-3 hover:bg-slate-50 flex items-center gap-3 cursor-pointer border-b border-slate-100 last:border-b-0"
                      >
                        <User className="h-5 w-5 text-slate-400" />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{patient.patient_name}</p>
                          <p className="text-sm text-slate-500">
                            ID: {patient.patient_id} • {patient.age || "N/A"} • {patient.sex || "N/A"} • {patient.phone || "No phone"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* Create new option */}
                {patientName.length >= 2 && (
                  <div
                    onClick={handleCreateNew}
                    className="px-4 py-3 hover:bg-blue-50 bg-blue-50/50 border-t border-slate-100 cursor-pointer flex items-center gap-3"
                  >
                    <Plus className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-900">Create new patient &quot;{patientName}&quot;</p>
                      <p className="text-sm text-blue-600">Auto-generated ID: {generatePatientId()}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Auto-generated Patient ID Display (read-only) */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500 mb-1">Patient ID (Auto-generated)</p>
            <p className="text-sm font-medium text-slate-900 font-mono">
              {patientId || "Will be auto-generated"}
            </p>
          </div>

          {/* Other Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., +1 234 567 890"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Age
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g., 35 Years"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Sex
              </label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Selected Patient Info */}
          {selectedPatient && (
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-700">
                  Using existing patient: {selectedPatient.patient_name}
                </span>
              </div>
            </div>
          )}

          {!selectedPatient && patientId && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-700">
                  Creating new patient with ID: {patientId}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full border border-slate-200 text-slate-700 font-medium hover:bg-white transition"
            >
              Cancel
            </button>
            <button
              onClick={handleProceed}
              disabled={!patientName}
              className="px-6 py-2.5 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              Proceed to Report
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
