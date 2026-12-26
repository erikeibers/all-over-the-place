import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy, FileText, Share2, X } from 'lucide-react'
import { canShareText, copyText, shareText } from './delivery'
import './preview.css'

type Status =
  | 'sharing'
  | 'copying'
  | Awaited<ReturnType<typeof shareText | typeof copyText>>

function PreviewContent({ text }: { text: string }) {
  const { t } = useTranslation()
  const [supported] = useState(() => canShareText(text))
  const [status, setStatus] = useState<Status>()
  const busy = status === 'sharing' || status === 'copying'

  async function deliver(action: 'share' | 'copy', clicks: number) {
    if (busy || clicks > 1) return
    setStatus(action === 'share' ? 'sharing' : 'copying')
    setStatus(await (action === 'share' ? shareText(text) : copyText(text)))
  }

  return (
    <>
      {status === 'manual' ? (
        <textarea
          autoFocus
          readOnly
          aria-label={t('sharing.title')}
          aria-describedby="delivery-status"
          onFocus={(event) => event.currentTarget.select()}
          value={text}
        />
      ) : (
        <p>{text}</p>
      )}
      <div className="preview-actions">
        {supported && (
          <button
            type="button"
            aria-disabled={busy}
            onClick={(event) => void deliver('share', event.detail)}
          >
            <Share2 size={17} aria-hidden="true" />
            {t('sharing.share')}
          </button>
        )}
        <button
          type="button"
          aria-disabled={busy}
          onClick={(event) => void deliver('copy', event.detail)}
        >
          <Copy size={17} aria-hidden="true" />
          {t('sharing.copy')}
        </button>
      </div>
      <div role="status" id="delivery-status">
        {status && t('sharing.' + status)}
      </div>
    </>
  )
}

export default function Preview({ getText }: { getText: () => string }) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState('')
  return (
    <>
      <button
        type="button"
        className="preview-trigger"
        aria-haspopup="dialog"
        onClick={() => {
          setText(getText())
          dialog.current?.showModal()
        }}
      >
        <FileText size={18} aria-hidden="true" />
        {t('sharing.open')}
      </button>
      <dialog
        ref={dialog}
        className="share-preview"
        aria-labelledby="preview-title"
        onFocus={(event) => event.target.scrollIntoView({ block: 'nearest' })}
        onCancel={() => setText('')}
      >
        <div className="preview-heading">
          <h3 id="preview-title">{t('sharing.title')}</h3>
          <button
            type="button"
            aria-label={t('sharing.close')}
            onClick={() => {
              dialog.current?.close()
              setText('')
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {text && <PreviewContent text={text} />}
      </dialog>
    </>
  )
}
