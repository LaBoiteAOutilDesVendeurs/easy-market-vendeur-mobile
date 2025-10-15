import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { StatusBarStyle } from "expo-status-bar";

export type StatusBarProps = { style: StatusBarStyle; bg?: string };

const initialState: StatusBarProps = {
  bg: "#FFF",
  style: "dark",
};

export const statusBarSlice = createSlice({
  name: "status-bar",
  initialState,
  reducers: {
    setStatusBarProps: (state, action: PayloadAction<StatusBarProps>) => {
      state = action.payload;
      return state;
    },
  },
});

export const { setStatusBarProps } = statusBarSlice.actions;

export default statusBarSlice.reducer;
