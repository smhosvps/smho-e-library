import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface Country {
  _id: string
  name: string
  currency: string
  exchangeRate: number
}

interface CurrencyState {
  selectedCurrency: Country | null
}

const initialState: CurrencyState = {
  selectedCurrency: null
}

const currencySlice = createSlice({
  name: 'currency',
  initialState,
  reducers: {
    setSelectedCurrency: (state, action: PayloadAction<Country>) => {
      state.selectedCurrency = action.payload
    }
  }
})

export const { setSelectedCurrency } = currencySlice.actions
export default currencySlice.reducer