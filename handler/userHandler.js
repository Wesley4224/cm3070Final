const userSchema = require('./../schema/userSchema');
const asyncWrap = require('./../utility/asyncWrap');
const CustomErrorDisplay = require('./../utility/customErrorDisplay');

// Delete a user
exports.deleteMyself = asyncWrap(async (req, res, next) => {
  // Find the user with the id in the url
  const user = await userSchema.findByIdAndDelete(req.params.id);

  if (!user) {
    return next(new CustomErrorDisplay('No user found with that Id', 404));
  }

  res.status(204).json({
    status: 'success',
    message: 'User deleted',
  });
});

// Get current user
exports.getCurrentUser = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

// Display all users
exports.getAllUsers = asyncWrap(async (req, res, next) => {
  // Get all users
  const users = await userSchema.find();

  // Throw an error if there are no users
  if (users.length === 0) {
    return next(new CustomErrorDisplay('No users in database', 404));
  }

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: {
      users,
    },
  });
});

// Get a single user
exports.getSpecificUser = asyncWrap(async (req, res, next) => {
  // Get a user based on url id
  const userInfo = await userSchema.findById(req.params.id);

  if (!userInfo) {
    return next(new CustomErrorDisplay('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      userInfo,
    },
  });
});

// Update a user based on id in url
exports.updateUser = asyncWrap(async (req, res, next) => {
  // password will only be able to be changed in authHandler
  if (req.body.password || req.body.passwordConfirm) {
    return next(
      new CustomErrorDisplay('Use authentication to update password'),
    );
  }

  // Creating updated data
  const targettedUser = await userSchema.findById(req.params.id);
  const filteredData = {};
  if (req.body.displayName) filteredData.displayName = req.body.displayName;
  if (req.body.legalName) filteredData.legalName = req.body.legalName;
  if (req.body.professionalName)
    filteredData.professionalName = req.body.professionalName;
  if (req.body.onlineName) filteredData.onlineName = req.body.onlineName;
  if (req.body.nickName) filteredData.nickName = req.body.nickName;
  if (req.body.culturalNames)
    filteredData.culturalNames = {
      icelandic:
        req.body.culturalNames.icelandic ??
        targettedUser.culturalNames.icelandic ??
        '',
      latin:
        req.body.culturalNames.latin ?? targettedUser.culturalNames.latin ?? '',
      thai:
        req.body.culturalNames.thai ?? targettedUser.culturalNames.thai ?? '',
      arabic:
        req.body.culturalNames.arabic ??
        targettedUser.culturalNames.arabic ??
        '',
      indian:
        req.body.culturalNames.indian ??
        targettedUser.culturalNames.indian ??
        '',
    };
  if (req.body.bio) filteredData.bio = req.body.bio;
  if (req.body.email) filteredData.email = req.body.email;

  const updatedUser = await userSchema.findByIdAndUpdate(
    req.params.id,
    filteredData,
    {
      new: true,
      runValidators: true,
    },
  );

  res.status(200).json({
    status: 'success',
    data: { user: updatedUser },
  });
});
