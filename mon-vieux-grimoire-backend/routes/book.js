const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/multer-config');
const optimizeImage = require('../middleware/sharp-config');
const bookCtrl = require('../controllers/book');

const router = express.Router();

router.get('/', bookCtrl.getAllBooks);

router.get('/bestrating', bookCtrl.getBestRating);
router.get('/:id', bookCtrl.getOneBook);

router.post('/', auth, upload, optimizeImage, bookCtrl.createBook);
router.put('/:id', auth, upload, optimizeImage, bookCtrl.modifyBook);
router.delete('/:id', auth, bookCtrl.deleteBook);
router.post('/:id/rating', auth, bookCtrl.rateBook);

module.exports = router;
