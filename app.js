const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');
const customErrorDisplay = require('./utility/customErrorDisplay');
const errorHandler = require('./handler/errorHandler');

// Route handlers
const backEndrouter = require('./routes/userRoutes');
const frontEndRouter = require('./routes/frontRoutes');

// Express app
const app = express();

// Set app to Pug engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

// Limit number of request from an IP to 100 an hour
const requestLimit = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests. Try again later',
});
app.use('/api', requestLimit);

// Body parsers for JSON, data and cookies
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Data sanitization to prevent query injection
app.use(mongoSanitize());

// Routes
app.use('/', frontEndRouter);
app.use('/cm3070/user', backEndrouter);

// Route for undefined routes
app.all('*', (req, res, next) => {
  next(
    new customErrorDisplay(
      `Cannot find ${req.originalUrl} on this server`,
      404,
    ),
  );
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
