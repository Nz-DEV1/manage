import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { BackupDialog } from '@/components/BackupDialog'
import { ItemFormDialog, type FormTarget } from '@/components/ItemFormDialog'
import type { ItemType } from '@/lib/types'
import { DialogsContext, type DialogsValue } from './context'

export function DialogsProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<FormTarget | null>(null)
  const [backupOpen, setBackupOpen] = useState(false)
  const [backupKey, setBackupKey] = useState(0)
  // A new key per opening resets the form state cleanly.
  const [formKey, setFormKey] = useState(0)

  const openCreate = useCallback((type: ItemType = 'program') => {
    setFormKey((k) => k + 1)
    setForm({ mode: 'create', type })
  }, [])
  const openEdit = useCallback((id: string) => {
    setFormKey((k) => k + 1)
    setForm({ mode: 'edit', id })
  }, [])
  const openBackup = useCallback(() => {
    setBackupKey((k) => k + 1)
    setBackupOpen(true)
  }, [])

  const value = useMemo<DialogsValue>(
    () => ({ openCreate, openEdit, openBackup }),
    [openCreate, openEdit, openBackup],
  )

  return (
    <DialogsContext.Provider value={value}>
      {children}
      <ItemFormDialog key={formKey} target={form} onClose={() => setForm(null)} />
      <BackupDialog key={backupKey} open={backupOpen} onOpenChange={setBackupOpen} />
    </DialogsContext.Provider>
  )
}
