import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { OnNavigateProps } from "../../types";

export type NavigateState = { navigate: OnNavigateProps | null };

const initialState: NavigateState = { navigate: null };

export const navigateSlice = createSlice({
  name: "navigate",
  initialState,
  reducers: {
    onNavigate: (state, action: PayloadAction<NavigateState>) => {
      state.navigate = action.payload.navigate;
    },
  },
});

export const { onNavigate } = navigateSlice.actions;

export default navigateSlice.reducer;
