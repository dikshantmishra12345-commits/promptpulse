import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { PromptDetailModal } from './components/PromptDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { SubmitView } from './views/SubmitView';
import { SavedView } from './views/SavedView';
import { MoreView } from './views/MoreView';
import { AdminView } from './views/AdminView';

function AppShell() {
  const { activeTab, isLoading } = useApp();

  return (
    <div className="min-h-screen bg-[#090b10] text-slate-100 flex flex-col">
      <Header />
      <ToastContainer />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-24">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
            <p className="text-xs text-slate-400">Syncing latest AI trends & prompts...</p>
          </div>
        ) : (
          <>
            {activeTab === 'home' && <HomeView />}
            {activeTab === 'explore' && <ExploreView />}
            {activeTab === 'submit' && <SubmitView />}
            {activeTab === 'saved' && <SavedView />}
            {activeTab === 'more' && <MoreView />}
            {activeTab === 'admin' && <AdminView />}
          </>
        )}
      </main>

      <BottomNav />
      <PromptDetailModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
