const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_SIZE_MB = 10;

export function validateImageFile(file) {
  if (!file) {
    return 'Please select an image file';
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Only .jpg, .jpeg, and .png files are allowed';
  }

  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!['jpg', 'jpeg', 'png'].includes(ext)) {
    return 'Invalid file extension';
  }

  const maxBytes = MAX_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File must be smaller than ${MAX_SIZE_MB}MB`;
  }

  return null;
}

export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}
