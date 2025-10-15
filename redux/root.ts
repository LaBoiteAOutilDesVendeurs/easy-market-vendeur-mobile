import { configureStore } from "@reduxjs/toolkit";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { User } from "../types";
import { ContactUsApi } from "./../utils/api/contact/contactUs.api";

import { AuthApi } from "../utils/api/auth/auth.api";
import { useDeleteToken, UserApi, VersionApi } from "../utils/api/user.api";

import { router } from "expo-router";
import { CategoryApi } from "../utils/api/category.api";
import { ExpenseApi } from "../utils/api/cc";
import { OrderApi } from "../utils/api/order.api";
import { ProductApi } from "../utils/api/product.api";
import { PromotionApi } from "../utils/api/promotion.api";
import { statistiquesApi } from "../utils/api/statistiques/statistique.api";
import { actionSlice } from "./slices/action.slice";
import { CanalSlice } from "./slices/canal.slice";
import { locationSlice } from "./slices/location.slice";
import { NotificationCountSlice } from "./slices/notification-count.slice";
import { OrderFormSlice } from "./slices/order-form.slice";
import passwordResetReducer from "./slices/password-reset.slice";
import { SellersSlice, updateSellerUser } from "./slices/sellers.slice";
import { statusBarSlice } from "./slices/status-bar.slice";
import { statusSlice } from "./slices/status.slice";
import { onLogout, onSetUser, userSlice } from "./slices/user.slice";

const store = configureStore({
  reducer: {
    [AuthApi.reducerPath]: AuthApi.reducer,
    [UserApi.reducerPath]: UserApi.reducer,
    [CategoryApi.reducerPath]: CategoryApi.reducer,
    [PromotionApi.reducerPath]: PromotionApi.reducer,
    [VersionApi.reducerPath]: VersionApi.reducer,
    [ProductApi.reducerPath]: ProductApi.reducer,
    [ContactUsApi.reducerPath]: ContactUsApi.reducer,
    [OrderApi.reducerPath]: OrderApi.reducer,
    [actionSlice.name]: actionSlice.reducer,
    [statusSlice.name]: statusSlice.reducer,
    [NotificationCountSlice.name]: NotificationCountSlice.reducer,
    [locationSlice.name]: locationSlice.reducer,
    [userSlice.name]: userSlice.reducer,
    [OrderFormSlice.name]: OrderFormSlice.reducer,
    [statusBarSlice.name]: statusBarSlice.reducer,
    [CanalSlice.name]: CanalSlice.reducer,
    [SellersSlice.name]: SellersSlice.reducer,
    [statistiquesApi.reducerPath]: statistiquesApi.reducer,
    [ExpenseApi.reducerPath]: ExpenseApi.reducer,
    passwordReset: passwordResetReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      //  Optimisations de performance pour le middleware
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST', 
          'persist/REHYDRATE',
          // Ignorer les actions RTK Query
          'api/executeQuery',
          'api/executeMutation',
        ],
        ignoredActionsPaths: [
          'meta.arg', 
          'payload.timestamp',
          'meta.baseQueryMeta',
          'meta.request',
        ],
        ignoredPaths: [
          '_persist',
          'api.queries',
          'api.mutations',
        ],
      },
      immutableCheck: {
        ignoredPaths: [
          '_persist',
          'api.queries',
          'api.mutations',
        ],
      },
      //  Désactiver les vérifications coûteuses en production
      ...(process.env.NODE_ENV === 'production' && {
        serializableCheck: false,
        immutableCheck: false,
      }),
    })
      .concat(AuthApi.middleware)
      .concat(UserApi.middleware)
      .concat(ContactUsApi.middleware)
      .concat(ProductApi.middleware)
      .concat(OrderApi.middleware)
      .concat(PromotionApi.middleware)
      .concat(VersionApi.middleware)
      .concat(CategoryApi.middleware)
      .concat(statistiquesApi.middleware)
      .concat(ExpenseApi.middleware),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>(); // Export a hook that can be reused to resolve types
export function useAppSelector<T>(cb: (root: RootState) => T) {
  return useSelector(cb);
}

export default store;

export function useUser() {
  const user = useAppSelector((s) => s?.user?.user as User);
  const passwordResetState = useAppSelector((s) => s?.passwordReset);

  // Retourner undefined si reset actif pour bloquer toute logique dépendante du user
  if (passwordResetState?.isResetting) {
    console.log("🔒 Réinitialisation en cours - Utilisateur bloqué");
    return undefined;
  }
  return user;
}

export function useMeQuery() {
  const [getMe, { data, error }] = UserApi.useLazyMeQuery();
  const user = useUser();
  const dispatch = useAppDispatch();
  const onDelete = useDeleteToken();
  const passwordResetState = useAppSelector((s) => s?.passwordReset);

  useEffect(() => {
    if (data && !passwordResetState?.isResetting) {
      if (!data.is_active) {
        onDelete(data.slug);
        dispatch(onLogout());
        router.replace("/(auth)/login");
      } else {
        dispatch(onSetUser(data));
        dispatch(updateSellerUser(data));
      }
    } else if (data && passwordResetState?.isResetting) {
      console.log(
        "🔒 Réinitialisation en cours - Restauration utilisateur bloquée"
      );
    }
  }, [data, passwordResetState?.isResetting]);

  useEffect(() => {
    // NE PAS lancer getMe si reset actif
    if (user?.slug && !passwordResetState?.isResetting) {
      getMe(user?.slug);
      const int = setInterval(() => getMe(user?.slug), 60 * 1000);
      return () => clearInterval(int);
    } else if (passwordResetState?.isResetting) {
      console.log("🔒 Réinitialisation en cours - Requête getMe bloquée");
    }
  }, [user?.slug, passwordResetState?.isResetting]);

  useEffect(() => {
    if (error) {
      if ("status" in error) {
        const { status } = error;
        if (status === 401) {
          dispatch(onLogout());
          router.replace("/(auth)/login");
        }
      }
    }
  }, [error]);

  return null;
}

export function useSellerQuery() {
  const user = useUser();
  const { data, error, refetch } = UserApi.useVendeurQuery(user?.slug || "");
  const dispatch = useAppDispatch();
  const onDelete = useDeleteToken();
  const passwordResetState = useAppSelector((s) => s?.passwordReset);
  useEffect(() => {
    if (data && !passwordResetState?.isResetting) {
      if (!data.is_active) {
        onDelete(data.slug);
        dispatch(onLogout());
        router.replace("/(auth)/login");
      } else {
        dispatch(onSetUser(data));
      }
    } else if (data && passwordResetState?.isResetting) {
      console.log(
        "🔒 Réinitialisation en cours - Restauration vendeur bloquée"
      );
    }
  }, [data, passwordResetState?.isResetting]);

  useEffect(() => {
    // NE PAS lancer refetch si reset actif
    if (!passwordResetState?.isResetting) {
      const int = setInterval(() => refetch(), 60 * 1000);
      return () => clearInterval(int);
    }
  }, [passwordResetState?.isResetting]);

  useEffect(() => {
    if (error) {
      if ("status" in error) {
        const { status } = error;
        if (status === 401) {
          dispatch(onLogout());
          router.replace("/(auth)/login");
        }
      }
    }
  }, [error]);

  return null;
}
