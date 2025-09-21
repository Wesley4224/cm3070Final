const crypto = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const userSchema = require('./../schema/userSchema');
const CustomErrorDisplay = require('./../utility/customErrorDisplay');
const EmailOptions = require('./../utility/emailOptions');
const asyncWrap = require('./../utility/asyncWrap');

const authToken = (user, statusCode, res) => {
  // Create JWT token with user id
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  // Send cookie as response
  res.cookie('jwt', token, {
    httpOnly: true,
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 86400000,
    ),
  });
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: { user },
  });
};

exports.makeUserInfo = (req) => {
  const {
    displayName,
    legalName,
    professionalName,
    onlineName,
    nickName,
    culturalNames,
    bio,
    email,
    password,
    passwordConfirm,
  } = req.body;

  const randomNum = Math.floor(Math.random() * 13) + 1;
  const icon = `icon-${randomNum}.png`;

  const userInfo = {
    displayName,
    legalName: legalName || '',
    professionalName: professionalName || '',
    onlineName: onlineName || '',
    nickName: nickName || '',
    culturalNames: {
      icelandic: (culturalNames && culturalNames.icelandic) || '',
      latin: (culturalNames && culturalNames.latin) || '',
      thai: (culturalNames && culturalNames.thai) || '',
      arabic: (culturalNames && culturalNames.arabic) || '',
      indian: (culturalNames && culturalNames.indian) || '',
    },
    bio,
    icon,
    email,
    password,
    passwordConfirm,
  };

  return userInfo;
};

// Register a user with postman
exports.registerAPI = asyncWrap(async (req, res, next) => {
  // Data from request body
  const userInfo = exports.makeUserInfo(req);

  // Create new user in database
  const newUser = await userSchema.create(userInfo);

  authToken(newUser, 201, res);
});

// Register a user front end version
exports.registerHTML = asyncWrap(async (req, res, next) => {
  // Data from request body
  const userInfo = exports.makeUserInfo(req);

  // Create new user in database
  const newUser = await userSchema.create(userInfo);

  // Seed greeting email to new user's email
  const userInfoUrl = `${req.protocol}://${req.get('host')}/profile`;
  await new EmailOptions(newUser, userInfoUrl).sendGreetings();

  // Create JWT token with user id
  const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  // Send cookie as response
  res.cookie('jwt', token, {
    httpOnly: true,
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 86400000,
    ),
  });

  res.redirect('/');
});

// Log a user out
exports.logout = (req, res) => {
  // Sets token to empty on logout
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 5000),
    httpOnly: true,
  });
  res
    .status(200)
    .json({ status: 'success', message: 'You have been logged out' });
};

// Log a user in
exports.login = asyncWrap(async (req, res, next) => {
  const { email } = req.body;
  if (!req.body.password || !req.body.email) {
    return next(
      new CustomErrorDisplay('Please enter an email or password.', 400),
    );
  }
  // Check if there is a user and that the password matches the password in the database
  const user = await userSchema.findOne({ email }).select('+password');

  const passwordMatching = await user.matchingPassword(
    req.body.password,
    user.password,
  );

  if (!user || !passwordMatching) {
    return next(new CustomErrorDisplay('Incorrect email or password.', 401));
  }

  authToken(user, 200, res);
});

// Makes sure the user is authenticated
exports.authenticate = asyncWrap(async (req, res, next) => {
  let authTok;

  if (req.headers.authorization?.startsWith('Bearer')) {
    authTok = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    authTok = req.cookies.jwt;
  }

  // If no token is found throw an error
  if (!authTok) {
    return next(
      new CustomErrorDisplay('you are not logged in. Please log in.', 401),
    );
  }

  const decodedToken = await promisify(jwt.verify)(
    authTok,
    process.env.JWT_SECRET,
  );

  // Find user using ID from decoded token
  const user = await userSchema.findById(decodedToken.userId);

  if (!user) {
    return next(new CustomErrorDisplay('This user does not exist.', 401));
  }

  // Make sure user did not change password since the token was issued
  if (user.didPasswordChange(decodedToken.iat)) {
    return next(
      new CustomErrorDisplay(
        'User recently changed password. Please log in again.',
        401,
      ),
    );
  }

  req.user = user;
  res.locals.user = user;
  next();
});

// Checks if user is logged in
exports.isLoggedIn = async (req, res, next) => {
  if (req.cookies.jwt) {
    try {
      // Verify JWT token

      const decodedToken = await promisify(jwt.verify)(
        req.cookies.jwt,
        process.env.JWT_SECRET,
      );

      const user = await userSchema.findById(decodedToken.userId);

      // Check if user exists
      if (!user) {
        return next();
      }

      // Check is user changed password
      if (user.didPasswordChange(decodedToken.iat)) {
        return next();
      }
      // If all conditions passed means there is a logged in user
      res.locals.user = user;
      return next();
    } catch (err) {
      console.log('in catch block authHandler.isLoggedIn');
      return next();
    }
  }
  next();
};

exports.resetPassword = asyncWrap(async (req, res, next) => {
  const { token } = req.params;
  const { password, passwordConfirm } = req.body;

  // Check if there is no token
  if (!token) {
    return next(new CustomErrorDisplay('Reset token required.', 400));
  }

  // Hash the token
  const hashToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await userSchema.findOne({
    passwordResetToken: hashToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new CustomErrorDisplay('Token is invalid or expired.', 400));
  }

  // Update user passwords and get rid of the reset token
  user.password = password;
  user.passwordConfirm = passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();
  authToken(user, 200, res);
});

exports.forgotPassword = asyncWrap(async (req, res, next) => {
  console.log('b');
  // Get user's email
  const user = await userSchema.findOne({ email: req.body.email });

  if (!user) {
    return next(
      new CustomErrorDisplay('There is no user with this email', 404),
    );
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  try {
    const resetLink = `${req.protocol}://${req.get(
      'host',
    )}/resetPassword/${resetToken}`;
    await new EmailOptions(user, resetLink).sendPasswordReset();

    res.status(200).json({
      status: 200,
      message: 'Check email for token',
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    console.log(err);
    return next(
      new CustomErrorDisplay('There was an error. Cannot send email', 500),
    );
  }
});

exports.forgotPasswordAPI = asyncWrap(async (req, res, next) => {
  // Get user's email
  const user = await userSchema.findOne({ email: req.body.email });

  if (!user) {
    return next(
      new CustomErrorDisplay('There is no user with this email', 404),
    );
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });
  const resetLink = `${req.protocol}://${req.get(
    'host',
  )}/cm3070/user/resetPassword/${resetToken}`;

  try {
    await new EmailOptions(user, resetLink).sendMailAPI();

    res.status(200).json({
      status: 200,
      message: 'Check email for token',
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    console.log(err);
    return next(
      new CustomErrorDisplay('There was an error. Cannot send email', 500),
    );
  }
});

exports.updatePassword = asyncWrap(async (req, res, next) => {
  // password is the current password before updating
  // newPassword is what you want to change the password into
  // newPasswordConfirm must match newPassword
  const { password, newPassword, newPasswordConfirm } = req.body;

  if (!password || !newPassword || !newPasswordConfirm) {
    return next(new CustomErrorDisplay('All 3 fields are required', 400));
  }

  console.log('req.user: ', req.user);
  const user = await userSchema.findById(req.user.id).select('+password');
  if (!user) {
    return next(new CustomErrorDisplay('User not found', 404));
  }

  const matchingPasswords = await user.matchingPassword(
    password,
    user.password,
  );

  if (!matchingPasswords) {
    return next(new CustomErrorDisplay('Your password is wrong', 401));
  }

  user.password = newPassword;
  user.passwordConfirm = newPasswordConfirm;
  await user.save();

  authToken(user, 200, res);
});
