import axios from 'axios';
import { showAlert } from './alerts';

export const login = async (email, password) => {
  try {
    const res = await axios({
      method: 'POST',
      url: 'http://127.0.0.1:3001/login',
      data: { email, password },
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Logged In');

      setTimeout(() => {
        location.assign('/');
      }, 3000);
    }
  } catch (err) {
    showAlert(
      'danger',
      err.response.data.message || 'Password or username invalid',
    );
  }
};

export const logout = async () => {
  try {
    const res = await axios({
      method: 'GET',
      url: 'http://127.0.0.1:3001/logout',
    });

    if (res.data.status === 'success') {
      location.reload(true);
    }
  } catch (err) {
    showAlert('danger', err.response.data.message || 'Error logging out.');
  }
};

export const signup = async (data) => {
  try {
    const res = await axios({
      method: 'POST',
      url: 'http://127.0.0.1:3001/signup',
      data,
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Signed up');
      setTimeout(() => {
        location.assign('/');
      }, 4000);
    }
  } catch (err) {
    showAlert('danger', err.response.data.message || 'Error signing up');
  }
};
