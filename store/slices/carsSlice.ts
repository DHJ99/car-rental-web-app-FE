import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Car, SearchFilters } from '../../lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

interface CarsState {
  cars: Car[];
  filteredCars: Car[];
  selectedCar: Car | null;
  filters: SearchFilters;
  loading: boolean;
  error: string | null;
}

const initialState: CarsState = {
  cars: [],
  filteredCars: [],
  selectedCar: null,
  filters: {
    location: '',
    startDate: null,
    endDate: null,
    category: [],
    priceRange: [0, 200],
    features: [],
  },
  loading: false,
  error: null,
};

export const fetchCars = createAsyncThunk<Car[]>(
  'cars/fetchCars',
  async (_, { rejectWithValue }) => {
    try {
      const snap = await getDocs(collection(db, 'cars'));
      const cars: Car[] = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      return cars;
    } catch (e: any) {
      return rejectWithValue(e?.message || 'Failed to fetch cars');
    }
  }
);

const carsSlice = createSlice({
  name: 'cars',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setCars: (state, action: PayloadAction<Car[]>) => {
      state.cars = action.payload;
      state.filteredCars = action.payload;
    },
    setSelectedCar: (state, action: PayloadAction<Car | null>) => {
      state.selectedCar = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<SearchFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    filterCars: (state) => {
      let filtered = state.cars;

      if (state.filters.category.length > 0) {
        filtered = filtered.filter(car => 
          state.filters.category.includes(car.category)
        );
      }

      if (state.filters.priceRange) {
        filtered = filtered.filter(car => 
          car.pricePerDay >= state.filters.priceRange[0] && 
          car.pricePerDay <= state.filters.priceRange[1]
        );
      }

      if (state.filters.features.length > 0) {
        filtered = filtered.filter(car =>
          state.filters.features.some(feature => 
            car.features.includes(feature)
          )
        );
      }

      state.filteredCars = filtered;
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.filteredCars = state.cars;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCars.fulfilled, (state, action: PayloadAction<Car[]>) => {
        state.loading = false;
        state.cars = action.payload;
        state.filteredCars = action.payload;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Failed to fetch cars';
      });
  }
});

export const { 
  setLoading, 
  setCars, 
  setSelectedCar, 
  setFilters, 
  filterCars, 
  clearFilters 
} = carsSlice.actions;
export default carsSlice.reducer;