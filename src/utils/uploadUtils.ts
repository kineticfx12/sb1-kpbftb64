import { supabase } from '../lib/supabase';

export interface UploadResult {
  success: boolean;
  fileUrl?: string;
  error?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

// Upload utilities for Supabase Storage
export const uploadUtils = {
  // Upload PDF file to Supabase Storage
  async uploadPDF(
    file: File, 
    category: 'weekly' | 'daily' | 'research' | 'modules',
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    try {
      // Validate file type
      if (file.type !== 'application/pdf') {
        return { success: false, error: 'File harus berformat PDF' };
      }

      // Validate file size (150MB = 150 * 1024 * 1024 bytes)
      const maxSize = 150 * 1024 * 1024;
      if (file.size > maxSize) {
        return { success: false, error: 'Maksimal ukuran file adalah 150MB' };
      }

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileName = `${category}/${timestamp}_${randomString}_${file.name}`;

      // Simulate progress for better UX
      if (onProgress) {
        onProgress({ loaded: 0, total: file.size, percentage: 0 });
      }

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('resources')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw new Error(error.message);
      }

      // Simulate progress completion
      if (onProgress) {
        onProgress({ loaded: file.size, total: file.size, percentage: 100 });
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('resources')
        .getPublicUrl(fileName);

      if (!urlData?.publicUrl) {
        throw new Error('Failed to get public URL');
      }

      return { 
        success: true, 
        fileUrl: urlData.publicUrl 
      };

    } catch (error) {
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  },

  // Delete file from Supabase Storage
  async deleteFile(fileUrl: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Extract file path from URL
      const url = new URL(fileUrl);
      const pathParts = url.pathname.split('/');
      const fileName = pathParts.slice(-2).join('/'); // Get category/filename

      const { error } = await supabase.storage
        .from('resources')
        .remove([fileName]);

      if (error) {
        throw new Error(error.message);
      }

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: (error as Error).message 
      };
    }
  },

  // Validate PDF file
  validatePDF(file: File): { isValid: boolean; error?: string } {
    // Check file type
    if (file.type !== 'application/pdf') {
      return { isValid: false, error: 'File harus berformat PDF' };
    }

    // Check file size (150MB)
    const maxSize = 150 * 1024 * 1024;
    if (file.size > maxSize) {
      return { isValid: false, error: 'Maksimal ukuran file adalah 150MB' };
    }

    // Check file name length
    if (file.name.length > 100) {
      return { isValid: false, error: 'Nama file terlalu panjang (maksimal 100 karakter)' };
    }

    return { isValid: true };
  },

  // Format file size for display
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Get file extension from filename
  getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  },

  // Generate safe filename
  generateSafeFilename(originalName: string, category: string): string {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = uploadUtils.getFileExtension(originalName);
    const safeName = originalName
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .substring(0, 50);
    
    return `${category}/${timestamp}_${randomString}_${safeName}.${extension}`;
  }
};