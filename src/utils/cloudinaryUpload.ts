export const uploadToCloudinary = async (file: File): Promise<string> => {
  console.log("=== Starting Cloudinary Upload ===");
  console.log("File:", file.name, "Type:", file.type, "Size:", file.size, "bytes");
  
  // Validate file
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are allowed');
  }
  
  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 10MB limit');
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "zrf-foundation");
  // Add timestamp to avoid caching issues
  formData.append("timestamp", Date.now().toString());

  try {
    console.log("Sending upload request...");
    
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'hatgjolc';
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
        // No headers needed for FormData
      }
    );

    console.log("Response status:", res.status, res.statusText);
    
    if (!res.ok) {
      let errorMessage = `Upload failed: ${res.status} ${res.statusText}`;
      try {
        const errorData = await res.json();
        console.error("Cloudinary error response:", errorData);
        errorMessage = errorData.error?.message || errorMessage;
      } catch (e) {
        const text = await res.text();
        console.error("Error response text:", text);
      }
      throw new Error(errorMessage);
    }

    const data = await res.json();
    console.log("Cloudinary success response:", {
      secure_url: data.secure_url,
      public_id: data.public_id,
      format: data.format,
      bytes: data.bytes,
    });

    if (!data.secure_url) {
      console.error("No secure_url in response:", data);
      throw new Error("Upload failed: No image URL returned");
    }

    console.log("=== Upload Successful ===");
    return data.secure_url;
  } catch (error: any) {
    console.error("=== Upload Failed ===");
    console.error("Error details:", error);
    
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    
    throw error;
  }
};