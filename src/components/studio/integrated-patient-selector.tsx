"use client";

import { useState, useEffect } from "react";
import { Search, User, Loader2, Check, Plus } from "lucide-react";
import { findPatient, getOrCreatePatient } from "@/lib/patients";
import { Patient } from "@/lib/database.types";

interface IntegratedPatientSelectorProps {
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

export function IntegratedPatientSelector({ onPatientSelect, initialPatient }: IntegratedPatientSelectorProps) {
  const [patientName, setPatientName] = useState(initialPatient?.patientName || "");
  const [patientId, setPatientId] = useState(initialPatient?.patientId || "");
  const [age, setAge] = useState(initialPatient?.age || "");
  const [sex, setSex] = useState(initialPatient?.sex || "");
  const [isSearching, setIsSearching] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isNewPatient, setIsNewPatient] = useState(false);

  useEffect(() => {
    if (initialPatient) {
      setPatientName(initialPatient.patientName);
      setPatientId(initialPatient.patientId);
      setAge(initialPatient.age);
      setSex(initialPatient.sex);
    }
  }, [initialPatient]);

  const handleNameChange = async (value: string) => {
    setPatientName(value);
    setShowDropdown(true);
    
    if (value.length >= 2) {
      setIsSearching(true);
      const result = await findPatient(value);
      if (result.success && result.patients) {
        setPatients(result.patients);
        setIsNewPatient(result.patients.length === 0);
      } else {
        setPatients([]);
        setIsNewPatient(true);
      }
      setIsSearching(false);
    } else {
      setPatients([]);
      setIsNewPatient(false);
    }
  };

  const handleSelectPatient = (patient: Patient) => {
    setPatientName(patient.patient_name);
    setPatientId(patient.patient_id);
    setAge(patient.age || "");
    setSex(patient.sex || "");
    setSelectedPatient(patient);
    setShowDropdown(false);
    setIsNewPatient(false);
    onPatientSelect({
      patientId: patient.patient_id,
      patientName: patient.patient_name,
      age: patient.age || "",
      sex: patient.sex || "",
    });
  };

  const handleCreateNewPatient = async () => {
    if (!patientName || !patientId) return;
    
    const result = await getOrCreatePatient(
      patientId.toUpperCase(),
      patientName,
      age,
      sex
    );
    
    if (result.success && result.patient) {
      handleSelectPatient(result.patient);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    switch (field) {
      case "patientId":
        setPatientId(value);
        break;
      case "age":
        setAge(value);
        break;
      case "sex":
        setSex(value);
        break;
    }
    
    // Update parent with current values
    onPatientSelect({
      patientId,
      patientName,
      age,
      sex,
    });
  };

  return (
    <div className="space-y-4">
      {/* Patient Name with Search */}
      <div className="relative">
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
            onChange={(e) => handleNameChange(e.target.value)}
            onFocus={() => patientName.length >= 2 && setShowDropdown(true)}
            placeholder="Type patient name to search or create new..."
            className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          />
          {isSearching && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
            </div>
          )}
          {selectedPatient && !isNewPatient && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <Check className="h-5 w-5 text-green-500" />
            </div>
          )}
        </div>

        {/* Dropdown Results */}
        {showDropdown && (patients.length > 0 || (patientName.length >= 2 && isNewPatient)) && (
          <div className="absolute z-10 w-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-lg max-h-60 overflow-auto">
            {patients.length > 0 ? (
              <>
                <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase bg-slate-50">
                  Found {patients.length} patient{patients.length !== 1 ? 's' : ''}
                </div>
                {patients.map((patient) => (
                  <button
                    key={patient.id}
                    onClick={() => handleSelectPatient(patient)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center gap-3 border-b border-slate-100 last:border-b-0"
                  >
                    <User className="h-5 w-5 text-slate-400" />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">
                        {patient.patient_name}
                      </p>
                      <p className="text-sm text-slate-500">
                        ID: {patient.patient_id} | Age: {patient.age || "N/A"} | Sex: {patient.sex || "N/A"}
                      </p>
                    </div>
                    <div className="text-xs text-slate-400">
                      Click to select
                    </div>
                  </button>
                ))}
              </>
            ) : null}
            
            {isNewPatient && (
              <div className="p-4 bg-blue-50 border-t border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <Plus className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    Create new patient &quot;{patientName}&quot;
                  </span>
                </div>
                <p className="text-xs text-blue-600 mb-3">
                  Fill in the Patient ID, Age, and Sex below, then save the report.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Other Patient Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Patient ID *
          </label>
          <input
            type="text"
            value={patientId}
            onChange={(e) => handleFieldChange("patientId", e.target.value)}
            placeholder="Enter patient ID"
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
            onChange={(e) => handleFieldChange("age", e.target.value)}
            placeholder="e.g., 35 Years"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Sex
          </label>
          <select
            value={sex}
            onChange={(e) => handleFieldChange("sex", e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Selected Patient Indicator */}
      {selectedPatient && !isNewPatient && (
        <div className="rounded-xl bg-green-50 border border-green-200 p-3 flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700">
            Patient loaded: {selectedPatient.patient_name} (ID: {selectedPatient.patient_id})
          </span>
        </div>
      )}

      {isNewPatient && patientName.length >= 2 && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3">
          <div className="flex items-center gap-2 mb-1">
            <Plus className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              New Patient
            </span>
          </div>
          <p className="text-xs text-blue-700">
            This will create a new patient record when you save the report.
          </p>
        </div>
      )}
    </div>
  );
}
