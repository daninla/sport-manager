import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useLoginMutation } from '../../../entities/user/api/userApi';
import { setAccessToken } from '../../../shared/lib/accessToken';

function useLoginForm() {
  const { t } = useTranslation('auth');
  const [login] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = (values) => {
    const signInPromise = (async () => {
      const user = await login(values).unwrap();

      setAccessToken(user.accessToken);
      navigate('/');

      return user;
    })();

    return toast.promise(signInPromise, {
      loading: t('loading'),
      success: t('success'),
      error: (err) =>
        `${t('signInError')}: ${err.message || t('unknownError')}`,
    });
  };

  const handleClickShowPassword = () => {
    setShowPassword((visible) => !visible);
  };
  return { t, showPassword, handleClickShowPassword, handleSignIn };
}

export default useLoginForm;
