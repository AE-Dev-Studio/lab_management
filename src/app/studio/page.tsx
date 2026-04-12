"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ReportStudioEnhanced } from "@/components/studio/report-studio-enhanced";
import { PatientEntryModal } from "@/components/studio/patient-entry-modal";
import { getTemplateById } from "@/lib/templates";
import { verifyToken } from "@/lib/auth";

function StudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template");
  
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPatientModal, setShowPatientModal] = useState(true);
  const [patientData, setPatientData] = useState<{
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
    phone: string;
  } | null>(null);
  const [templateName, setTemplateName] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("session_token="))
        ?.split("=")[1];

      if (!token) {
        router.push("/login");
        return;
      }

      const user = await verifyToken(token);
      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
      
      // Get template name
      if (templateId) {
        const template = getTemplateById(templateId);
        if (template) {
          setTemplateName(template.name);
        }
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, [router, templateId]);

  const handlePatientProceed = (data: {
    patientId: string;
    patientName: string;
    age: string;
    sex: string;
    phone: string;
  }) => {
    setPatientData(data);
    setShowPatientModal(false);
  };

  const handleCloseModal = () => {
    router.push("/dashboard/templates");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!userId) {
    return null;
  }

  return (
    <>
      {/* Patient Entry Modal - Shows First */}
      <PatientEntryModal
        isOpen={showPatientModal}
        onClose={handleCloseModal}
        onProceed={handlePatientProceed}
        templateName={templateName}
      />

      {/* Report Studio - Shows After Patient Entry */}
      {!showPatientModal && patientData && (
        <ReportStudioEnhanced 
          patientData={patientData}
          templateId={templateId || ""}
        />
      )}
    </>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    }>
      <StudioContent />
    </Suspense>
  );
}
