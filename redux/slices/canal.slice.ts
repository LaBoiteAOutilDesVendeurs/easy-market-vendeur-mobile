import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Canal = string[];

const initialState: Canal = [];

export const CanalSlice = createSlice({
  name: "canals",
  initialState,
  reducers: {
    setCanals: (state, action: PayloadAction<string[]>) => {
      return action.payload;
    },
  },
});

export const { setCanals } = CanalSlice.actions;

export default CanalSlice.reducer;
