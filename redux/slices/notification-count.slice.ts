import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Count = number;
export type StatusState = { count: Count };

const initialState: StatusState = { count: 0 };

export const NotificationCountSlice = createSlice({
  name: "notification_count",
  initialState,
  reducers: {
    setNotificationCount: (state, action: PayloadAction<Count>) => {
      state.count = action.payload;
    },
  },
});

export const { setNotificationCount } = NotificationCountSlice.actions;

export default NotificationCountSlice.reducer;
