const multer = require('multer');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];


const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) return callback(null, true);
  const error = new Error("Format d'image non supporté (jpg, png ou webp uniquement).");
  error.status = 400;
  return callback(error);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo
}).single('image');
