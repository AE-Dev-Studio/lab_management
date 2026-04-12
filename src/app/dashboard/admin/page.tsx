"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Plus, 
  Trash2, 
  UserCheck, 
  UserX, 
  Loader2,
  CheckCircle,
  X,
  Shield,
  Key
} from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { getAllTechnicians, createTechnician, deleteTechnician, toggleTechnicianStatus, updateAdminCredentials } from "@/lib/auth-admin";
import { Technician } from "@/lib/database.types";
import { verifyToken } from "@/lib/auth";

export default function AdminPage() {
  const router = useRouter();
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [newTechnician, setNewTechnician] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [credentialsForm, setCredentialsForm] = useState({
    currentPassword: "",
    newEmail: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string>("");

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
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

    setUserRole(user.role);
    setUserId(user.id);

    // Only admins can access this page
    if (user.role !== "admin") {
      router.push("/dashboard");
      return;
    }

    loadTechnicians();
  };

  const loadTechnicians = async () => {
    setIsLoading(true);
    const result = await getAllTechnicians();
    if (result.success && result.technicians) {
      setTechnicians(result.technicians);
    }
    setIsLoading(false);
  };

  const handleCreateTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    if (!newTechnician.name || !newTechnician.email || !newTechnician.password) {
      setError("All fields are required");
      setIsSubmitting(false);
      return;
    }

    const result = await createTechnician(
      newTechnician.email,
      newTechnician.password,
      newTechnician.name
    );

    if (result.success) {
      setSuccess("Technician created successfully!");
      setNewTechnician({ name: "", email: "", password: "" });
      setShowCreateModal(false);
      loadTechnicians();
    } else {
      setError(result.error || "Failed to create technician");
    }

    setIsSubmitting(false);
  };

  const handleDeleteTechnician = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    const result = await deleteTechnician(id);
    if (result.success) {
      setSuccess("Technician deleted successfully!");
      loadTechnicians();
    } else {
      setError(result.error || "Failed to delete technician");
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const result = await toggleTechnicianStatus(id, !currentStatus);
    if (result.success) {
      loadTechnicians();
    } else {
      setError(result.error || "Failed to update status");
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    // Validate
    if (!credentialsForm.currentPassword) {
      setError("Current password is required");
      setIsSubmitting(false);
      return;
    }

    // Check if user is trying to change password
    if (credentialsForm.newPassword) {
      if (!credentialsForm.confirmPassword) {
        setError("Please confirm your new password");
        setIsSubmitting(false);
        return;
      }
      if (credentialsForm.newPassword !== credentialsForm.confirmPassword) {
        setError("New passwords do not match");
        setIsSubmitting(false);
        return;
      }
      if (credentialsForm.newPassword.length < 6) {
        setError("New password must be at least 6 characters");
        setIsSubmitting(false);
        return;
      }
    }

    // Check if anything is being changed
    const trimmedEmail = credentialsForm.newEmail.trim();
    const passwordValue = credentialsForm.newPassword;
    const hasChanges = Boolean(trimmedEmail) || Boolean(passwordValue);
    
    if (!hasChanges) {
      setError("Please enter a new email or new password");
      setIsSubmitting(false);
      return;
    }

    if (!userId) {
      setError("User ID not found. Please refresh and try again.");
      setIsSubmitting(false);
      return;
    }

    const result = await updateAdminCredentials(
      userId,
      credentialsForm.currentPassword,
      trimmedEmail || undefined,
      credentialsForm.newPassword || undefined
    );

    if (result.success) {
      setSuccess("Credentials updated successfully! Please log in again.");
      setCredentialsForm({
        currentPassword: "",
        newEmail: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowCredentialsModal(false);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        // Clear session and redirect
        document.cookie = "session_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        router.push("/login");
      }, 2000);
    } else {
      setError(result.error || "Failed to update credentials");
    }

    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              Admin Panel
            </h1>
            <p className="mt-2 text-slate-500">
              Manage technicians and system users
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                // Reset form when opening modal
                setCredentialsForm({
                  currentPassword: "",
                  newEmail: "",
                  newPassword: "",
                  confirmPassword: "",
                });
                setError("");
                setShowCredentialsModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Key className="h-5 w-5" />
              Change Credentials
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Plus className="h-5 w-5" />
              Add Technician
            </button>
          </div>
        </div>

        {/* Success/Error Messages */}
        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-2xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            {success}
          </div>
        )}

        {/* Technicians List */}
        <div className="rounded-[28px] border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Users className="h-5 w-5 text-slate-600" />
              Technicians ({technicians.length})
            </h2>
          </div>
          
          <div className="divide-y divide-slate-200">
            {technicians.map((tech) => (
              <div key={tech.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    tech.is_active ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                  }`}>
                    {tech.is_active ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{tech.name}</p>
                    <p className="text-sm text-slate-500">{tech.email}</p>
                    <p className="text-xs text-slate-400 capitalize">
                      {tech.role} • {tech.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {tech.role !== "admin" && (
                    <>
                      <button
                        onClick={() => handleToggleStatus(tech.id, tech.is_active)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                          tech.is_active
                            ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        {tech.is_active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleDeleteTechnician(tech.id, tech.name)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition"
                        title="Delete technician"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  {tech.role === "admin" && (
                    <span className="px-3 py-1.5 rounded-lg bg-blue-100 text-blue-700 text-sm font-medium">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Technician Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Add New Technician</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleCreateTechnician} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newTechnician.name}
                    onChange={(e) => setNewTechnician({ ...newTechnician, name: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter technician name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newTechnician.email}
                    onChange={(e) => setNewTechnician({ ...newTechnician, email: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="tech@lab.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={newTechnician.password}
                    onChange={(e) => setNewTechnician({ ...newTechnician, password: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter password"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Technician"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Change Credentials Modal */}
      {showCredentialsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Key className="h-5 w-5 text-blue-600" />
                  Change Credentials
                </h2>
                <button
                  onClick={() => setShowCredentialsModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleUpdateCredentials} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={credentialsForm.currentPassword}
                    onChange={(e) =>
                      setCredentialsForm({ ...credentialsForm, currentPassword: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter current password"
                    required
                    autoComplete="current-password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    New Email (optional)
                  </label>
                  <input
                    type="email"
                    name="newEmail"
                    value={credentialsForm.newEmail}
                    onChange={(e) =>
                      setCredentialsForm({ ...credentialsForm, newEmail: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Leave blank to keep current email"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={credentialsForm.newPassword}
                    onChange={(e) =>
                      setCredentialsForm({ ...credentialsForm, newPassword: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter new password"
                    autoComplete="new-password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={credentialsForm.confirmPassword}
                    onChange={(e) =>
                      setCredentialsForm({ ...credentialsForm, confirmPassword: e.target.value })
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCredentialsModal(false)}
                    className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      "Update Credentials"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
