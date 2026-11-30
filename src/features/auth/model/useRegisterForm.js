import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useRegistrationMutation } from '@/entities/user/api/userApi';
import { setAccessToken } from '@/shared/lib/accessToken';

function useRegisterForm() {
  const { t } = useTranslation('auth');
  const [registration] = useRegistrationMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = ({ firstName, lastName, email, password }) => {
    const signUpPromise = (async () => {
      const newUser = await registration({
        firstName,
        lastName,
        email,
        password,
      }).unwrap();

      setAccessToken(newUser.accessToken);

      navigate('/account');

      return newUser;
    })();

    return toast.promise(signUpPromise, {
      loading: t('loading'),
      success: t('success'),
      error: (err) =>
        `${t('signUpError')}: ${err.message || t('unknownError')}`,
    });
  };

  const handleClickShowPassword = () => {
    setShowPassword((visible) => !visible);
  };

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword((visible) => !visible);
  };
  return {
    t,
    showPassword,
    handleClickShowPassword,
    showConfirmPassword,
    handleClickShowConfirmPassword,
    handleSignUp,
  };
}

export default useRegisterForm;
