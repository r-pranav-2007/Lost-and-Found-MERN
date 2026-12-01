import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Converts a multer file into the public URL path stored in the database
export const toPublicPath = (file) => (file ? `/uploads/${file.filename}` : '');

// Deletes a previously uploaded file ("/uploads/xyz.jpg"); silently ignores missing files
export const removeUpload = (publicPath) => {
  if (!publicPath || !publicPath.startsWith('/uploads/')) return;
  const filePath = path.join(UPLOADS_DIR, path.basename(publicPath));
  fs.unlink(filePath, () => {});
};
