const customErrorDisplay = require('./../utility/customErrorDisplay');

// Error for an invalid token
const jwtError = () => new customErrorDisplay('Invalid token.', 401);

// Error for an expired token
const jwtExpireError = () =>
  new customErrorDisplay('Token expired. Log in again.', 401);

// Send a different error the url starts with 'cm3070' because this means we are in postman and want a more descriptive error
const sendError = (err, req, res) => {
  if (req.originalUrl.startsWith('/cm3070')) {
    res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  } else {
    console.log('Error', err);
    res.status(err.statusCode).render('error', {
      title: 'An error occurred',
      msg: err.message,
    });
  }
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = { ...err, name: err.name };

  if (error.name === 'JsonWebTokenError') error = jwtError();
  if (error.name === 'TokenExpiredError') error = jwtExpireError();
  sendError(error, req, res);
};
