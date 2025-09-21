import axios from 'axios';
import { showAlert } from './alerts';

export const updateSettings = async (data, type) => {
  try {
    const link =
      type === 'password'
        ? 'http://127.0.0.1:3001/updatePassword'
        : 'http://127.0.0.1:3001/myInfo/update';

    if (type === 'data') {
      data.culturalNames = {
        icelandic: data.icelandic,
        latin: data.latin,
        thai: data.thai,
        arabic: data.arabic,
        indian: data.indian,
      };

      delete data.icelandic;
      delete data.latin;
      delete data.thai;
      delete data.arabic;
      delete data.indian;
    }
    const res = await axios({ method: 'PATCH', url: link, data });

    if (res.data.status === 'success') {
      showAlert('success', 'Data updated.');

      window.setTimeout(() => location.reload(), 2000);
    }
  } catch (err) {
    showAlert('danger', 'Data failed to update');
  }
};
