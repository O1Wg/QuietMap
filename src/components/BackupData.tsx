import { useRef, useState } from 'react'
import { tr } from '../i18n'
import { applyBackup, buildBackup, MAX_BACKUP_BYTES, parseBackup } from '../utils/backup'

const linkClass = 'text-xs font-semibold text-muted underline-offset-2 hover:underline'

/** Saves trips, ratings and preferences to a file, and loads them back, so they can move to another device. Nothing is uploaded. */
export function BackupData() {
  const input = useRef<HTMLInputElement>(null)
  const [failed, setFailed] = useState(false)

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(buildBackup(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `quietmap-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importFile = async (file: File | undefined) => {
    if (!file) return
    const backup = file.size <= MAX_BACKUP_BYTES ? parseBackup(await file.text()) : null
    if (!backup || !applyBackup(backup)) {
      setFailed(true)
      return
    }
    window.location.reload()
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <button type="button" onClick={exportFile} className={linkClass}>
        {tr('backup.export')}
      </button>
      <button type="button" onClick={() => input.current?.click()} className={linkClass}>
        {tr('backup.import')}
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          setFailed(false)
          void importFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <p role="status" className="m-0 w-full text-xs text-muted">
        {failed ? tr('backup.invalid') : ''}
      </p>
    </div>
  )
}
