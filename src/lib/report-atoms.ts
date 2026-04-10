"use client";

import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import {
  createDefaultStudioState,
  type BloodTestRow,
  type PatientDetails,
  type ReportBuilderState,
  type ReportColumn,
  type SignatoryDetails,
} from "@/lib/report-builder";

const defaults = createDefaultStudioState();

export const patientAtom = atomWithStorage<PatientDetails>("lab-patient", defaults.patient);
export const columnsAtom = atomWithStorage<ReportColumn[]>("lab-columns", defaults.columns);
export const rowsAtom = atomWithStorage<BloodTestRow[]>("lab-rows", defaults.rows);
export const signatoryAtom = atomWithStorage<SignatoryDetails>(
  "lab-signatory",
  defaults.signatory,
);

export const studioStateAtom = atom<ReportBuilderState>((get) => ({
  lab: defaults.lab,
  theme: defaults.theme,
  report: defaults.report,
  patient: get(patientAtom),
  columns: get(columnsAtom),
  rows: get(rowsAtom),
  signatory: get(signatoryAtom),
}));

export const resetStudioAtom = atom(null, (_get, set) => {
  const fresh = createDefaultStudioState();

  set(patientAtom, fresh.patient);
  set(columnsAtom, fresh.columns);
  set(rowsAtom, fresh.rows);
  set(signatoryAtom, fresh.signatory);
});
