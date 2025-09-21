import { login, logout, signup } from './loginOptions';
import { updateSettings } from './updateSettings';
import { showAlert } from './alerts';
import axios from 'axios';

const loginUsed = document.querySelector('.login');
const logoutUsed = document.querySelector('.logout');
const signupUsed = document.querySelector('.signup');
const userDataForm = document.querySelector('.submit-user-data');
const userPasswordChange = document.querySelector(
  '.form-submit-user-password-change',
);
const forgotPasswordForm = document.querySelector('.forgot-password-form');
const resetPasswordForm = document.querySelector('.reset-password-form');

if (resetPasswordForm) {
  resetPasswordForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const resetToken = document.getElementById('reset-token').value;
    const newPassword = document.getElementById('new-password').value;
    const newPasswordConfirm = document.getElementById(
      'new-password-confirm',
    ).value;

    if (newPassword !== newPasswordConfirm) {
      showAlert('danger', 'Passwords do not match');
      return;
    }

    try {
      const res = await axios.patch(
        `http://127.0.0.1:3001/resetPassword/${resetToken}`,
        {
          password: newPassword,
          passwordConfirm: newPasswordConfirm,
        },
      );

      if (res.data.status === 'success') {
        showAlert('success', 'Password reset successfully');
        setTimeout(() => (window.location.href = 'login'), 4000);
      }
    } catch {
      showAlert('danger', 'Failed to reset password');
    }
  });
}

if (loginUsed) {
  loginUsed.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    login(email, password);
  });
}

if (logoutUsed) {
  logoutUsed.addEventListener('click', (event) => {
    event.preventDefault();
    logout();
  });
}

if (signupUsed) {
  const randomIcon = `icon-${Math.floor(Math.random() * 13) + 1}.png`;
  signupUsed.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = {
      displayName: document.getElementById('displayName').value,
      email: document.getElementById('email').value,
      icon: randomIcon,
      password: document.getElementById('password').value,
    };

    signup(data);
  });
}

if (userDataForm)
  userDataForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const displayName = document.getElementById('displayName').value;
    const legalName = document.getElementById('legalName').value;
    const professionalName = document.getElementById('professionalName').value;
    const onlineName = document.getElementById('onlineName').value;
    const nickName = document.getElementById('nickName').value;
    const icelandic = document.getElementById('icelandic').value;
    const latin = document.getElementById('latin').value;
    const thai = document.getElementById('thai').value;
    const arabic = document.getElementById('arabic').value;
    const indian = document.getElementById('indian').value;
    const email = document.getElementById('email').value;
    const bio = document.getElementById('bio').value;

    const data = {
      displayName,
      legalName,
      professionalName,
      onlineName,
      nickName,
      icelandic,
      latin,
      thai,
      arabic,
      indian,
      email,
      bio,
    };

    updateSettings(data, 'data');
  });

if (userPasswordChange) {
  userPasswordChange.addEventListener('submit', async (event) => {
    event.preventDefault();

    const password = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const newPasswordConfirm = document.getElementById(
      'new-password-confirm',
    ).value;

    if (newPassword !== newPasswordConfirm) {
      showAlert('danger', 'Passwords do not match');
      return;
    }

    document.querySelector('.btn-save-password').textContent = 'Updating...';

    try {
      await updateSettings(
        { password, newPassword, newPasswordConfirm },
        'password',
      );

      showAlert('success', 'Password updated');

      document.getElementById('current-password').value = '';
      document.getElementById('new-password').value = '';
      document.getElementById('new-password-confirm').value = '';
    } catch (err) {
    } finally {
      document.querySelector('.btn-save-password').textContent =
        'Update Password';
    }
  });
}

if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('forgot-email').value;

    try {
      console.log('a');
      const res = await axios.post('http://127.0.0.1:3001/forgotPassword', {
        email,
      });
      console.log('a');
      if (res.data.status === 200) {
        console.log('b');
        showAlert('success', 'Check email to reset password');
      }
      console.log('a');
    } catch (err) {
      console.error(err.response ? err.response.data : err.message);
      showAlert('danger', 'Failed to send reset link');
    }
  });
}
