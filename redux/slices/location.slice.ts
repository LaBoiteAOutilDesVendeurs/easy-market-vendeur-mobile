import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CurrentLocation } from "../../types";

export type LocationState = CurrentLocation;

// @ts-ignore
const initialState: LocationState = null;

export const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setCurrentLocation: (state, action: PayloadAction<CurrentLocation>) =>
      action.payload,
  },
});

export const { setCurrentLocation } = locationSlice.actions;

export default locationSlice.reducer;
