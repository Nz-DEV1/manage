import { useContext } from 'react'
import { DialogsContext, StoreContext } from './context'

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}

export function useDialogs() {
  const ctx = useContext(DialogsContext)
  if (!ctx) throw new Error('useDialogs must be used inside <DialogsProvider>')
  return ctx
}
