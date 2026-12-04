const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const IMAGES_DIR = path.join(__dirname, '..', 'images');


module.exports = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const baseName =
      path
        .parse(req.file.originalname)
        .name.replace(/[^\w-]/g, '_')
        .slice(0, 50) || 'image';
    const filename = `${baseName}_${Date.now()}.webp`;

    await fs.promises.mkdir(IMAGES_DIR, { recursive: true });
    await sharp(req.file.buffer)
      .resize({ width: 600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(IMAGES_DIR, filename));

    req.file.filename = filename;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Image invalide ou impossible à traiter.' });
  }
};
