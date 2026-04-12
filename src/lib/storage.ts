import { supabaseAdmin, supabaseStorage } from './supabase';

const REPORTS_BUCKET = 'reports';

// Upload PDF to Supabase Storage using STORAGE BYPASS key (S3 configuration)
export async function uploadPDF(
  fileName: string,
  fileBlob: Blob
): Promise<{ success: boolean; path?: string; url?: string; error?: string }> {
  try {
    console.log("Starting PDF upload with bypass key...");
    console.log("Bucket:", REPORTS_BUCKET);
    console.log("File:", fileName);
    console.log("Size:", fileBlob.size);

    // Use storage bypass client to bypass RLS policies
    const client = supabaseStorage;
    
    const { data, error } = await client.storage
      .from(REPORTS_BUCKET)
      .upload(fileName, fileBlob, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (error) {
      console.error("Storage upload error:", error);
      throw new Error(`Upload failed: ${error.message}`);
    }

    console.log("Upload successful:", data);

    // Get public URL using regular admin client
    const { data: urlData } = supabaseAdmin.storage
      .from(REPORTS_BUCKET)
      .getPublicUrl(data.path);

    console.log("Public URL:", urlData.publicUrl);

    return {
      success: true,
      path: data.path,
      url: urlData.publicUrl,
    };
  } catch (error: any) {
    console.error("Upload PDF error:", error);
    return { 
      success: false, 
      error: error.message || 'Failed to upload PDF' 
    };
  }
}

// Download PDF from Supabase Storage
export async function downloadPDF(
  path: string
): Promise<{ success: boolean; blob?: Blob; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin.storage
      .from(REPORTS_BUCKET)
      .download(path);

    if (error) throw error;

    return { success: true, blob: data };
  } catch (error: any) {
    console.error('Download PDF error:', error);
    return { success: false, error: error.message };
  }
}

// Delete PDF from Supabase Storage
export async function deletePDF(
  path: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin.storage
      .from(REPORTS_BUCKET)
      .remove([path]);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Delete PDF error:', error);
    return { success: false, error: error.message };
  }
}

// Get public URL for a file
export function getPublicUrl(path: string): string {
  const { data } = supabaseAdmin.storage
    .from(REPORTS_BUCKET)
    .getPublicUrl(path);
  
  return data.publicUrl;
}
