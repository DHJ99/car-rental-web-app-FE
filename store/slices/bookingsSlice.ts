import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Booking } from '../../lib/types';
import { sampleBookings } from '../../lib/data';

interface BookingsState {
  bookings: Booking[];
  currentBooking: Partial<Booking> | null;
  loading: boolean;
  error: string | null;
}

const initialState: BookingsState = {
  bookings: sampleBookings,
  currentBooking: null,
  loading: false,
  error: null,
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setBookings: (state, action: PayloadAction<Booking[]>) => {
      state.bookings = action.payload;
    },
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.bookings.push(action.payload);
    },
    updateBooking: (state, action: PayloadAction<Booking>) => {
      const index = state.bookings.findIndex(b => b.id === action.payload.id);
      if (index !== -1) {
        state.bookings[index] = action.payload;
      }
    },
    setCurrentBooking: (state, action: PayloadAction<Partial<Booking> | null>) => {
      state.currentBooking = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { 
  setLoading, 
  setBookings, 
  addBooking, 
  updateBooking, 
  setCurrentBooking, 
  setError 
} = bookingsSlice.actions;
export default bookingsSlice.reducer;