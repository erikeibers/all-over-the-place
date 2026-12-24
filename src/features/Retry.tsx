import { useTranslation } from 'react-i18next'
export function Retry({ retry }: { retry: () => void }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="notice">
      {t('error')}{' '}
      <button type="button" onClick={retry}>
        {t('retry')}
      </button>
    </div>
  )
}
