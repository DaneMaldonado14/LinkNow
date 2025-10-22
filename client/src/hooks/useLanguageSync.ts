import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

export function useLanguageSync() {
  const { i18n } = useTranslation();
  
  const { data: profile } = useQuery({
    queryKey: ['/api/profile'],
    retry: false,
  });

  useEffect(() => {
    if (profile?.language && i18n.language !== profile.language) {
      i18n.changeLanguage(profile.language);
    }
  }, [profile?.language, i18n]);

  return { changeLanguage: i18n.changeLanguage };
}
