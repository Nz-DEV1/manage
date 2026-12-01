import { format, parseISO } from 'date-fns'
import { Copy, Download, FileUp, RotateCcw, Share2, Upload } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { makeBackup, parseBackup, type ParseResult } from '@/lib/schema'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/useStore'

const backupFileName = (d: Date = new Date()) => `study-hub-backup-${format(d, 'yyyy-MM-dd')}.json`

function summary(items: { type: string }[]) {
  const n = (t: string) => items.filter((i) => i.type === t).length
  return `${n('program')} programs, ${n('scholarship')} scholarships, ${n('resource')} resources`
}

export function BackupDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { items, replaceAll, resetToSeed } = useStore()
  const [pasted, setPasted] = useState('')
  const [result, setResult] = useState<ParseResult | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileId = useId()
  const pasteId = useId()

  const json = () => JSON.stringify(makeBackup(items), null, 2)
  const file = () => new File([json()], backupFileName(), { type: 'application/json' })
  const canShareFiles = typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file()] })

  const download = () => {
    const url = URL.createObjectURL(file())
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Backup downloaded')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json())
      toast.success('Backup copied. Paste it on your other device.')
    } catch {
      toast.error('Copy is blocked here. Use Download instead.')
    }
  }

  const share = async () => {
    try {
      await navigator.share({ files: [file()], title: 'Study Abroad Hub backup' })
    } catch {
      /* user cancelled */
    }
  }

  const check = (text: string) => setResult(text.trim() ? parseBackup(text) : null)

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const text = await f.text()
    setPasted(text)
    check(text)
  }

  const restore = () => {
    if (!result?.ok) return
    replaceAll(result.backup.items)
    toast.success(`Restored ${result.backup.items.length} items`)
    onOpenChange(false)
  }

  const reset = () => {
    if (!confirmReset) return setConfirmReset(true)
    resetToSeed()
    toast.success('Starting data restored')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background max-h-[92dvh] gap-5 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="pr-10 text-2xl font-bold">Backup / restore</DialogTitle>
          <DialogDescription className="text-subtle text-sm">
            Your data is saved only in this browser. To use the same data on your computer and your phone,
            save a backup on one device and restore it on the other. Restoring replaces the data on that
            device.
          </DialogDescription>
        </DialogHeader>

        <section className="grid gap-3" aria-labelledby="backup-export">
          <h3 id="backup-export" className="text-[17px] font-bold">
            Save a backup
          </h3>
          <p className="text-subtle text-sm">
            <span className="num">{items.length}</span> items: {summary(items)}.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={download}>
              <Download aria-hidden="true" />
              Download
            </Button>
            <Button variant="outline" onClick={copy}>
              <Copy aria-hidden="true" />
              Copy
            </Button>
            {canShareFiles && (
              <Button variant="outline" onClick={share}>
                <Share2 aria-hidden="true" />
                Share
              </Button>
            )}
          </div>
        </section>

        <Separator />

        <section className="grid gap-3" aria-labelledby="backup-import">
          <h3 id="backup-import" className="text-[17px] font-bold">
            Restore from a backup
          </h3>
          <div>
            <input
              id={fileId}
              type="file"
              accept=".json,application/json"
              className="peer sr-only"
              onChange={onFile}
            />
            <Button
              variant="outline"
              asChild
              className="peer-focus-visible:ring-ring/50 peer-focus-visible:ring-3"
            >
              <label htmlFor={fileId} className="cursor-pointer">
                <FileUp aria-hidden="true" />
                Choose a file
              </label>
            </Button>
          </div>
          <label htmlFor={pasteId} className="text-subtle text-[13px] font-semibold">
            Or paste the backup text
          </label>
          <Textarea
            id={pasteId}
            value={pasted}
            onChange={(e) => {
              setPasted(e.target.value)
              check(e.target.value)
            }}
            rows={5}
            spellCheck={false}
            className="num bg-card [field-sizing:fixed] h-32 text-[13px]"
            placeholder='{"app":"study-abroad-hub", …}'
          />
          {result && (
            <div
              role="status"
              className={cn(
                'rounded-xl border px-3.5 py-3 text-sm',
                result.ok ? 'bg-accent text-accent-foreground' : 'chip-urgent font-semibold',
              )}
            >
              {result.ok ? (
                <>
                  Backup from {format(parseISO(result.backup.exportedAt), 'd MMM yyyy, HH:mm')}
                  {result.legacy && ' (earlier version, converted)'}:{' '}
                  <span className="num">{result.backup.items.length}</span> items,{' '}
                  {summary(result.backup.items)}. Restoring replaces the{' '}
                  <span className="num">{items.length}</span> items here.
                </>
              ) : (
                <>Nothing was changed. {result.error}</>
              )}
            </div>
          )}
          <div>
            <Button onClick={restore} disabled={!result?.ok}>
              <Upload aria-hidden="true" />
              Restore
            </Button>
          </div>
        </section>

        <Separator />

        <section className="flex flex-wrap items-center gap-2" aria-label="Reset">
          <Button
            variant="outline"
            onClick={reset}
            className={cn(
              confirmReset
                ? 'border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : 'text-text-urgent',
            )}
          >
            <RotateCcw aria-hidden="true" />
            {confirmReset ? 'Press again: this erases your data' : 'Reset to starting data'}
          </Button>
          {confirmReset && (
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          )}
        </section>
      </DialogContent>
    </Dialog>
  )
}
