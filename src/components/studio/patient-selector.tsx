"use client";

import { useState, useEffect } from "react";
import { Search, User, Loader2 } from "lucide-react";
import { findPatient, getOrCreatePatient } from "@/lib/patients";
import { Patient } from "@/lib/database.types";

interface PatientSelectorProps {
  onPatientSelect: (patient: {
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
  }) => void;
  initialPatient?: {
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
  };
}

export function PatientSelector({ onPatientSelect, initialPatient }: PatientSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");

  useEffect(() => {
    if (initialPatient) {
      setSelectedPatient({
        id: "",
        patient_id: initialPatient.patientId,
        patient_name: initialPatient.patientName,
        age: initialPatient.age,
        sex: initialPatient.sex,
        phone: "",
        created_at: "",
        updated_at: "",
      });
    }
  }, [initialPatient]);

  const handleSearch = async (term: string) => {
    if (term.length < 2) {
      setPatients([]);
      return;
    }

    setIsSearching(true);
    const result = await findPatient(term);
    if (result.success && result.patients) {
      setPatients(result.patients);
    }
    setIsSearching(false);
  };

  const handleSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setSearchTerm("");
    setShowDropdown(false);
    onPatientSelect({
      patientId: patient.patient_id,
      patientName: patient.patient_name,
      age: patient.age || "",
      sex: patient.sex || "",
    });
  };

  const handleCreateNew = async () => {
    if (!searchTerm || !newPatientName) return;
    
    setIsCreating(true);
    const result = await getOrCreatePatient(
      searchTerm.toUpperCase(),
      newPatientName
    );
    
    if (result.success && result.patient) {
      handleSelect(result.patient);
    }
    setIsCreating(false);
    setNewPatientName("");
  };

  return (
    <div className="space-y-4">
      {/* Search Field */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            handleSearch(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Search patient by ID or name..."
          className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
        />
        {isSearching && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
          </div>
        )}

        {/* Dropdown Results */}
        {showDropdown && (patients.length > 0 || searchTerm.length >= 2) && (
          <div className="absolute z-10 w-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-lg max-h-60 overflow-auto">
            {patients.length > 0 ? (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase bg-slate-50">
                  Found Patients
                </div>
                {patients.map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => handleSelect(patient)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3"
                  >
                    <User className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className="font-medium text-slate-900">
                        {patient.patient_name}
                      </p>
                      <p className="text-sm text-slate-500">
                        ID: {patient.patient_id} | {patient.age} | {patient.sex}
                      </p>
                    </div>
                  </button>
                ))}
              </>
            ) : (
              <div className="p-4">
                <p className="text-sm text-slate-500 mb-3">
                  No patients found with &quot;{searchTerm}&quot;
                </p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    placeholder="Enter patient name to create new"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <button
                    onClick={handleCreateNew}
                    disabled={isCreating || !newPatientName}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isCreating ? "Creating..." : "Create New Patient"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Patient Display */}
      {selectedPatient && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">
                  {selectedPatient.patient_name}
                </p>
                <p className="text-sm text-slate-600">
                  ID: {selectedPatient.patient_id} | {selectedPatient.age} | {selectedPatient.sex}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedPatient(null);
                onPatientSelect({
                  patientId: "",
                  patientName: "",
                  age: "",
                  sex: "",
                });
              }}
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              Change
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
