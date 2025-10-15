import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PasswordResetState {
  isResetting: boolean;
  email?: string;
  code?: string;
}

const initialState: PasswordResetState = {
  isResetting: false,
  email: undefined,
  code: undefined,
};

export const passwordResetSlice = createSlice({
  name: "passwordReset",
  initialState,
  reducers: {
    startPasswordReset: (state, action: PayloadAction<{ email: string }>) => {
      state.isResetting = true;
      state.email = action.payload.email;
      state.code = undefined;
    },
    setResetCode: (state, action: PayloadAction<{ code: string }>) => {
      state.code = action.payload.code;
    },
    completePasswordReset: (state) => {
      state.isResetting = false;
      state.email = undefined;
      state.code = undefined;
    },
    cancelPasswordReset: (state) => {
      state.isResetting = false;
      state.email = undefined;
      state.code = undefined;
    },
  },
});

export const {
  startPasswordReset,
  setResetCode,
  completePasswordReset,
  cancelPasswordReset,
} = passwordResetSlice.actions;

export default passwordResetSlice.reducer;
