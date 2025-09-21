module.exports = (input) => {
  return (req, res, next) => {
    input(req, res, next).catch((err) => next(err));
  };
};
