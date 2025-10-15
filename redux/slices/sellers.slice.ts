import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SellerItem, User } from "../../types";
import { setItem } from "../../utils/userStorage";

const initialState: SellerItem[] = [];

export const SellersSlice = createSlice({
  name: "sellers",
  initialState,
  reducers: {
    addSeller: (state, action: PayloadAction<SellerItem>) => {
      const newState = [...state];
      const index = newState.findIndex(
        (i) => i.user.email === action.payload.user.email
      );
      if (index === -1) {
        newState.push(action.payload);
      } else {
        newState[index] = { ...newState[index], ...action.payload };
      }
      setItem("sellers", newState);
      return newState;
    },
    updateSellerUser: (state, action: PayloadAction<User>) => {
      const newState = [...state];
      const index = newState.findIndex(
        (i) => i.user.email === action.payload.email
      );
      if (index !== -1) {
        newState[index] = {
          ...newState[index],
          user: action.payload,
        };
      }
      setItem("sellers", newState);
      return newState;
    },
    setSellers: (state, action: PayloadAction<SellerItem[]>) => {
      setItem("sellers", action.payload);
      return action.payload;
    },
  },
});

export const { addSeller, setSellers, updateSellerUser } = SellersSlice.actions;

export default SellersSlice.reducer;
