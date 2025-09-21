const asyncWrap = require('../utility/asyncWrap');
const userSchema = require('./../schema/userSchema');

exports.frontPage = asyncWrap(async (req, res, next) => {
  const users = await userSchema.find();

  res.status(200).render('frontPage', {
    title: 'Users',
    users,
  });
});

exports.userProfile = asyncWrap(async (req, res, next) => {
  const user = await userSchema.findById(req.params.id);

  res.status(200).render('userProfile', {
    title: 'Users',
    user,
  });
});

exports.getLogin = asyncWrap(async (req, res, next) => {
  res
    .status(200)
    .set(
      'Content-Security-Policy',
      "connect-src 'self' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net http://127.0.0.1:3001",
    )
    .render('login', {
      title: 'Log into your account',
    });
});

exports.getSignup = (req, res) => {
  res.status(200).render('signup', { title: 'Sign up' });
};

exports.myInfo = asyncWrap(async (req, res, next) => {
  const user = req.user;

  res.status(200).render('myInfo', {
    title: 'My Profile',
    user,
  });
});

exports.updateMyInfo = asyncWrap(async (req, res, next) => {
  const userId = req.user._id;

  const updatedUser = await userSchema.findByIdAndUpdate(
    userId,
    {
      displayName: req.body.displayName,
      legalName: req.body.legalName,
      professionalName: req.body.professionalName,
      onlineName: req.body.onlineName,
      nickName: req.body.nickName,
      email: req.body.email,
      bio: req.body.bio,
      culturalNames: {
        icelandic: req.body.culturalNames?.icelandic ?? '',
        latin: req.body.culturalNames?.latin ?? '',
        thai: req.body.culturalNames?.thai ?? '',
        arabic: req.body.culturalNames?.arabic ?? '',
        indian: req.body.culturalNames?.indian ?? '',
      },
    },
    { new: true, runValidators: true },
  );

  res.status(200).json({
    status: 'success',
    data: { user: updatedUser },
  });
});

exports.getResetPasswordForm = (req, res) => {
  const { token } = req.params;
  res.status(200).render('resetPassword', { title: 'Reset Password', token });
};

exports.deleteMyself = asyncWrap(async (req, res, next) => {
  const userSend = await userSchema.findById(req.user._id);
  try {
    await new EmailOptions(userSend).sendGoodbye();
  } catch (err) {}
  await userSchema.findByIdAndDelete(req.user._id);
  res.redirect('/');
});
