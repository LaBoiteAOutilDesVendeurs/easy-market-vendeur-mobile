import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ClientFormData, OrderForm, OrderItem } from "../../types";
const initialState: OrderForm = {
  total: 0,
  items: [],
  client: {},
  remise: 0,
  payment: "",
};

export const OrderFormSlice = createSlice({
  name: "orderForm",
  initialState,
  reducers: {
    onClearOrderForm: (state) => {
      state.total = 0;
      state.items = [];
      state.client = {};
      state.remise = 0;
      state.payment = "";
    },
    onUpdateCLient: (state, action: PayloadAction<ClientFormData>) => {
      state.client = action.payload;
    },
    onUpdateProduct: (
      state,
      action: PayloadAction<Omit<OrderItem, "remise">>
    ) => {
      const { payload } = action;
      const newState = { ...state };
      const index = state.items.findIndex(
        (p) => p.product.id === payload.product.id
      );
      let items = [...newState.items];

      if (index === -1) {
        items.push({ ...payload, remise: 0 });
      } else {
        items[index] = { ...items[index], ...payload };
      }
      newState.items = items;
      newState.total = items.reduce((acc, cur) => acc + cur.price, 0);
      return newState;
    },
    onDeleteProduct: (state, action: PayloadAction<number>) => {
      const { payload } = action;
      const newState = { ...state };
      newState.items = newState.items.filter((i) => i.product.id !== payload);
      newState.total = newState.items.reduce((acc, cur) => acc + cur.price, 0);
      return newState;
    },
    onUpdateRemise: (state, action: PayloadAction<number>) => {
      const newState = { ...state };
      newState.remise = action.payload;
      newState.total = newState.items.reduce((acc, cur) => acc + cur.price, 0);
      return newState;
    },
  },
});

export const {
  onUpdateProduct,
  onClearOrderForm,
  onUpdateCLient,
  onDeleteProduct,
  onUpdateRemise,
} = OrderFormSlice.actions;

export default OrderFormSlice.reducer;
