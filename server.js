const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './config.env' });

const app = require('./app');

// Connect to database
mongoose
  .connect(process.env.DATABASE, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('DB connection successful.'))
  .catch((err) => console.error('DB connection error:', err));

// Start server
const port = process.env.PORT || 3001;
const server = app.listen(port, () => {
  console.log(`Server running on port ${port}...`);
});

// Catching errors outside express
process.on('uncaughtException', (err) => {
  console.log('Uncaught exception: ', err.name, '. ', err.message);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.log('Unhandled promise rejection', err.name, '. ', err.message);
  server.close(() => {
    process.exit(1);
  });
});
