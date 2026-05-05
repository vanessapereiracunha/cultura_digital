import { RouterProvider } from "react-router-dom";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { router } from "./presentation/routes";
import { AuthProvider } from "./presentation/contexts/AuthContext";
import FriendlyErrorModalHost from "./presentation/components/common/FriendlyErrorModalHost";
import { emitFriendlyError, normalizeErrorMessage } from "./presentation/utils/friendlyErrorBus";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if ((query.meta as { skipGlobalError?: boolean } | undefined)?.skipGlobalError) {
        return;
      }

      emitFriendlyError({
        title: "Ops! Houve um erro...",
        message: normalizeErrorMessage(error),
      });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if ((mutation.meta as { skipGlobalError?: boolean } | undefined)?.skipGlobalError) {
        return;
      }

      emitFriendlyError({
        title: "Ops! Houve um erro...",
        message: normalizeErrorMessage(error),
      });
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <FriendlyErrorModalHost />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;