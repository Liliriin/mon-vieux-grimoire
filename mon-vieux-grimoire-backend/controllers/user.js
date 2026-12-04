const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

exports.signup = async (req, res) => {
  const { email, password } = req.body;

  
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ message: 'Adresse e-mail invalide.' });
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ message: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.` });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    await new User({ email, password: hash }).save();
    res.status(201).json({ message: 'Utilisateur créé !' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erreur interne du serveur.' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const invalidCredentials = { message: 'Paire identifiant/mot de passe incorrecte.' };

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Requête invalide.' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    
    if (!user) return res.status(401).json(invalidCredentials);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json(invalidCredentials);

    const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });
    res.status(200).json({ userId: user._id, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur interne du serveur.' });
  }
};
