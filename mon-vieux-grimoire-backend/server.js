require('dotenv').config();

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
  process.exit(1);
}

const app = require('./app');

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Serveur à l'écoute sur le port ${port}`));
