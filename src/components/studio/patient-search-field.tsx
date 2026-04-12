"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, User, Check, Plus } from "lucide-react";
import { findPatient } from "@/lib/patients";
import { Patient } from "@/lib/database.types";

interface PatientSearchFieldProps {
  patientName: string;
  patientId: string;
  age: string;
  sex: string;
  onPatientChange: (patient: {
    patientName: string;
    patientId: string;
    age: string;
    sex: string;
  }) => void;
}

export function PatientSearchField({
  patientName,
  patientId,
  age,
  sex,
  onPatientChange,
}: PatientSearchFieldProps) {
  const [isSearching, setIsSearching] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [localPatientName, setLocalPatientName] = useState(patientName);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalPatientName(patientName);
  }, [patientName]);

  const handleSearch = async (term: string) => {
    setLocalPatientName(term);
    onPatientChange({
      patientName: term,
      patientId,
      age,
      sex,
    });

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
    setLocalPatientName(patient.patient_name);
    setSelectedPatient(patient);
    setShowDropdown(false);
    onPatientChange({
      patientName: patient.patient_name,
      patientId: patient.patient_id,
      age: patient.age || "",
      sex: patient.sex || "",
    });
  };

  const handleCreateNew = () => {
    console.log("Creating new patient...");
    setSelectedPatient(null);
    setShowDropdown(false);
    onPatientChange({
      patientName: localPatientName,
      patientId: "",
      age: "",
      sex: "",
    });
  };

  const handleInputBlur = () => {
    // Delay closing dropdown so clicks can register
    setTimeout(() => {
      setShowDropdown(false);
    }, 200);
  };

  return (
    <div className="relative col-span-2" ref={dropdownRef}>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Patient name *
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </div>
        <input
          type="text"
          value={localPatientName}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => {
            if (localPatientName.length >= 2) {
              setShowDropdown(true);
            }
          }}
          onBlur={handleInputBlur}
          placeholder="Search patient name..."
          className="w-full rounded-2xl border border-slate-200 bg-white pl-9 pr-10 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
        />
        {isSearching && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
          </div>
        )}
        {selectedPatient && !isSearching && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Check className="h-4 w-4 text-green-500" />
          </div>
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-xl border border-slate-200 shadow-lg max-h-60 overflow-auto">
          {patients.length > 0 ? (
            <>
              <div className="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-b border-slate-100">
                Found {patients.length} patient{patients.length !== 1 ? "s" : ""}
              </div>
              {patients.map((patient) => (
                <div
                  key={patient.id}
                  onMouseDown={() => handleSelectPatient(patient)}
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3 border-b border-slate-100 last:border-b-0 cursor-pointer"
                >
                  <User className="h-5 w-5 text-slate-400" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{patient.patient_name}</p>
                    <p className="text-sm text-slate-500">
                      ID: {patient.patient_id} • {patient.age || "N/A"} • {patient.sex || "N/A"}
                    </p>
                  </div>
                  <Check className="h-4 w-4 text-slate-300" />
                </div>
              ))}
            </>
          ) : null}

          {/* Create new patient option */}
          {localPatientName.length >= 2 && (
            <div
              onMouseDown={handleCreateNew}
              className="w-full px-4 py-3 text-left hover:bg-blue-50 flex items-center gap-3 bg-blue-50/50 border-t border-slate-100 cursor-pointer"
            >
              <Plus className="h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <p className="font-medium text-blue-900">
                  Create new patient &quot;{localPatientName}&quot;
                </p>
                <p className="text-sm text-blue-600">
                  Click to create new patient record
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
