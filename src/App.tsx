import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Dashboard } from '@/pages/Dashboard'
import { DetailPage } from '@/pages/DetailPage'
import { ListPage } from '@/pages/ListPage'
import { NotFound } from '@/pages/NotFound'
import { DialogsProvider } from '@/store/DialogsProvider'
import { StoreProvider } from '@/store/StoreProvider'

export default function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <TooltipProvider delayDuration={300}>
          <DialogsProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="programs" element={<ListPage key="programs" kind="programs" />} />
                <Route path="scholarships" element={<ListPage key="scholarships" kind="scholarships" />} />
                <Route path="resources" element={<ListPage key="resources" kind="resources" />} />
                <Route path="deadlines" element={<ListPage key="deadlines" kind="deadlines" />} />
                <Route path="item/:id" element={<DetailPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </DialogsProvider>
        </TooltipProvider>
        <Toaster position="bottom-right" />
      </StoreProvider>
    </HashRouter>
  )
}
