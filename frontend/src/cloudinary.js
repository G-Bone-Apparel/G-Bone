export const uploadToCloudinary = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ecommerce_products'); // We'll create this next
    formData.append('cloud_name', 'diseomvve'); // Your cloud name

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/diseomvve/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Upload failed');
    }

    const data = await response.json();
    return data.secure_url; // This is the image URL
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};