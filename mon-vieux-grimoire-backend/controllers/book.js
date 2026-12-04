const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Book = require('../models/Book');

const IMAGES_DIR = path.join(__dirname, '..', 'images');

/* ---------- Fonctions utilitaires ---------- */

const buildImageUrl = (req, filename) =>
  `${req.protocol}://${req.get('host')}/images/${filename}`;


const deleteImageFile = async (imageUrl) => {
  if (!imageUrl) return;
  try {
    await fs.promises.unlink(path.join(IMAGES_DIR, path.basename(imageUrl)));
  } catch (error) {
    
  }
};

const isValidGrade = (grade) => Number.isInteger(grade) && grade >= 0 && grade <= 5;

const computeAverage = (ratings) => {
  if (!ratings.length) return 0;
  const total = ratings.reduce((sum, rating) => sum + rating.grade, 0);
  return Math.round((total / ratings.length) * 100) / 100;
};

const findBook = (id) => (mongoose.isValidObjectId(id) ? Book.findById(id) : null);

const handleError = (res, error) => {
  if (error instanceof SyntaxError) {
    return res.status(400).json({ message: 'Corps de requête invalide.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Données invalides.', details: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

/* ---------- Lecture ---------- */

exports.getAllBooks = async (req, res) => {
  try {
    res.status(200).json(await Book.find());
  } catch (error) {
    handleError(res, error);
  }
};

exports.getOneBook = async (req, res) => {
  try {
    const book = await findBook(req.params.id);
    if (!book) return res.status(404).json({ message: 'Livre non trouvé.' });
    res.status(200).json(book);
  } catch (error) {
    handleError(res, error);
  }
};

exports.getBestRating = async (req, res) => {
  try {
    const books = await Book.find().sort({ averageRating: -1 }).limit(3);
    res.status(200).json(books);
  } catch (error) {
    handleError(res, error);
  }
};

/* ---------- Création ---------- */

exports.createBook = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Une image est requise.' });
  }
  const imageUrl = buildImageUrl(req, req.file.filename);

  try {
    
    const { title, author, year, genre, ratings } = JSON.parse(req.body.book);

    const book = new Book({
      userId: req.auth.userId, 
      title,
      author,
      year,
      genre,
      imageUrl,
      ratings: [],
      averageRating: 0,
    });

    
    const initialGrade = Array.isArray(ratings) && ratings[0] ? Number(ratings[0].grade) : 0;
    if (isValidGrade(initialGrade) && initialGrade > 0) {
      book.ratings.push({ userId: req.auth.userId, grade: initialGrade });
      book.averageRating = computeAverage(book.ratings);
    }

    await book.save();
    res.status(201).json({ message: 'Livre enregistré !' });
  } catch (error) {
    await deleteImageFile(imageUrl); 
    handleError(res, error);
  }
};

/* ---------- Modification ---------- */

exports.modifyBook = async (req, res) => {
  const newImageUrl = req.file ? buildImageUrl(req, req.file.filename) : null;

  try {
    const book = await findBook(req.params.id);
    if (!book) {
      await deleteImageFile(newImageUrl);
      return res.status(404).json({ message: 'Livre non trouvé.' });
    }
    if (book.userId !== req.auth.userId) {
      await deleteImageFile(newImageUrl);
      return res.status(403).json({ message: 'Requête non autorisée.' });
    }

    const body = req.file ? JSON.parse(req.body.book) : req.body;
    const { title, author, year, genre } = body;
    const oldImageUrl = book.imageUrl;

    
    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (year !== undefined) book.year = year;
    if (genre !== undefined) book.genre = genre;
    if (newImageUrl) book.imageUrl = newImageUrl;

    await book.save();
    if (newImageUrl) await deleteImageFile(oldImageUrl);

    res.status(200).json({ message: 'Livre modifié !' });
  } catch (error) {
    await deleteImageFile(newImageUrl);
    handleError(res, error);
  }
};

/* ---------- Suppression ---------- */

exports.deleteBook = async (req, res) => {
  try {
    const book = await findBook(req.params.id);
    if (!book) return res.status(404).json({ message: 'Livre non trouvé.' });
    if (book.userId !== req.auth.userId) {
      return res.status(403).json({ message: 'Requête non autorisée.' });
    }

    await book.deleteOne();
    await deleteImageFile(book.imageUrl);
    res.status(200).json({ message: 'Livre supprimé !' });
  } catch (error) {
    handleError(res, error);
  }
};

/* ---------- Notation ---------- */

exports.rateBook = async (req, res) => {
  const grade = Number(req.body.rating);
  if (!isValidGrade(grade)) {
    return res.status(400).json({ message: 'La note doit être un entier entre 0 et 5.' });
  }
  if (req.body.userId && req.body.userId !== req.auth.userId) {
    return res.status(403).json({ message: 'Requête non autorisée.' });
  }

  try {
    const book = await findBook(req.params.id);
    if (!book) return res.status(404).json({ message: 'Livre non trouvé.' });

    if (book.ratings.some((rating) => rating.userId === req.auth.userId)) {
      return res.status(400).json({ message: 'Vous avez déjà noté ce livre.' });
    }

    book.ratings.push({ userId: req.auth.userId, grade });
    book.averageRating = computeAverage(book.ratings);
    await book.save();

    res.status(200).json(book);
  } catch (error) {
    handleError(res, error);
  }
};
