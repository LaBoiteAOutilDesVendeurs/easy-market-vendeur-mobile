import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Auth } from "../../types";
import { UserFormData } from "../../types";
import { setItem } from "../../utils/userStorage";
export type UserState = Auth;

const initialState: UserState = {
  user: undefined,
  token: undefined,
  form: undefined,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    onSetUser: (state, action: PayloadAction<UserState["user"]>) => {
      state.user = action.payload;
      state.form = undefined;
      setItem("auth", state);
    },
    onSetToken: (state, action: PayloadAction<UserState["token"]>) => {
      state.token = action.payload;
      state.form = undefined;
      setItem("auth", state);
    },
    onSetUserToken: (state, action: PayloadAction<UserState>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.form = undefined;
      setItem("auth", state);
    },
    onSetForm: (state, action: PayloadAction<UserFormData>) => {
      state.form = action.payload;
    },
    onLogout: (state) => {
      state.user = undefined;
      state.token = undefined;
      state.form = undefined;
      setItem("auth", state);
    },
  },
});

export const { onLogout, onSetToken, onSetUser, onSetUserToken, onSetForm } =
  userSlice.actions;

export default userSlice.reducer;
