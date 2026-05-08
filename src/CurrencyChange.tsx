/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Loader from "@/components/loader/Loader";
import { useDispatch } from "react-redux";
import { setSelectedCurrency } from "@/redux/currencySlice/currencySlice";
import { useGetCurrenciesQuery } from "@/redux/features/currencyApi/currencyApi";
import {
  ChevronDown,
  Shield,
  DollarSign,
  CheckCircle,
  CreditCard,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGetUserQuery } from "./redux/api/apiSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Country flag mapping
const countryFlags: Record<string, string> = {
  Nigeria: "🇳🇬",
  "United States": "🇺🇸",
  "South Africa": "🇿🇦",
  Ghana: "🇬🇭",
  Kenya: "🇰🇪",
  "United Kingdom": "🇬🇧",
  Canada: "🇨🇦",
  Australia: "🇦🇺",
  India: "🇮🇳",
  China: "🇨🇳",
};

const currencyNames: Record<string, string> = {
  USD: "US Dollar",
  NGN: "Nigerian Naira",
  ZAR: "South African Rand",
  GHS: "Ghanaian Cedi",
  KES: "Kenyan Shilling",
  GBP: "British Pound",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  INR: "Indian Rupee",
  CNY: "Chinese Yuan",
};

export default function CurrencyChange() {
  const dispatch = useDispatch();
  const { data: apiResponse, isLoading: userLoading } = useGetUserQuery();
  const user = apiResponse?.user;
  const navigate = useNavigate();
  const { data: currencies, isLoading: currencyLoading } =
    useGetCurrenciesQuery({});
  const [selectedCountry, setSelectedCountry] = useState<any>(null);

  useEffect(() => {
    if (currencies && currencies.length > 0) {
      const savedCountry = localStorage.getItem("selectedCountry");
      if (savedCountry) {
        try {
          setSelectedCountry(JSON.parse(savedCountry));
        } catch (e) {
          console.error("Error parsing saved country:", e);
          setSelectedCountry(currencies[0]);
        }
      } else {
        setSelectedCountry(currencies[0]);
      }
    }
  }, [currencies]);

  useEffect(() => {
    if (selectedCountry) {
      localStorage.setItem("selectedCountry", JSON.stringify(selectedCountry));
      dispatch(setSelectedCurrency(selectedCountry));
    }
  }, [selectedCountry, dispatch]);

  useEffect(() => {
    if (!userLoading && !user) {
      navigate("/login");
    }
  }, [user, userLoading, navigate]);

  const handleCountryChange = (value: string) => {
    const newCountry = currencies.find((c: any) => c.name === value);
    if (newCountry) {
      setSelectedCountry(newCountry);
      setTimeout(() => window.location.reload(), 500);
    }
  };

  const isLoading = userLoading || currencyLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <Loader />
          <p className="text-gray-300 mt-4">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1b2e39] py-6 px-0 lg:px-6">
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-2">
            Choose Prefered Currency
          </h1>
          <p className="text-gray-400">
            Choose your preferred currency for all transactions
          </p>
        </div>

        {/* Two-column layout for current currency and converter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Current Currency Card */}
          <Card className="bg-[#13242e] border-gray-700 rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2 text-xl">
                <CreditCard className="w-5 h-5 text-yellow-400" />
                Current Currency
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedCountry && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-800/30 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">
                        {countryFlags[selectedCountry.name] || "🇺🇸"}
                      </span>
                      <div>
                        <div className="font-bold text-white">
                          {selectedCountry.name}
                        </div>
                        <div className="text-sm text-gray-400">
                          {selectedCountry.currency} -{" "}
                          {currencyNames[selectedCountry.currency] ||
                            selectedCountry.currency}
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                      Active
                    </Badge>
                  </div>
                  <div className="p-4 bg-gray-800/30 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Exchange Rate</span>
                      <span className="font-bold text-white">
                        1 USD = {selectedCountry.value} {selectedCountry.currency}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Last Updated</span>
                      <span className="text-gray-300">Just now</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Converter Card */}
          <Card className="bg-[#13242e] border-gray-700 rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2 text-xl">
                <DollarSign className="w-5 h-5 text-blue-400" />
                Quick Converter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-gray-800/30 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400">Sample Product</span>
                    <span className="text-white font-semibold">Ebook</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Original Price</span>
                    <span className="text-lg font-bold text-yellow-400">
                      $10.00 USD
                    </span>
                  </div>
                  {selectedCountry && (
                    <div className="mt-3 pt-3 border-t border-gray-700/50 flex items-center justify-between">
                      <span className="text-gray-400">
                        Converted to {selectedCountry.currency}
                      </span>
                      <span className="text-lg font-bold text-green-400">
                        {(10 * selectedCountry.value).toFixed(2)}{" "}
                        {selectedCountry.currency}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-gray-800/30 rounded-xl">
                  <p className="text-sm text-gray-400 mb-2">How it works:</p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span>Prices auto-convert to your selected currency</span>
                    </li>
                    {/* <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span>Live exchange rates updated daily</span>
                    </li> */}
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span>No extra conversion fees</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Currency Selection Card */}
        <Card className="bg-[#13242e] border-gray-700 rounded-xl mb-8">
          <CardHeader>
            <CardTitle className="text-white">Change Currency</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 block">
                  Select Country & Currency
                </label>
                <Select
                  value={selectedCountry?.name}
                  onValueChange={handleCountryChange}
                >
                  <SelectTrigger className="w-full h-12 bg-gray-800/50 border-gray-700 hover:border-yellow-400/50 text-white rounded-full">
                    <SelectValue placeholder="Select a country">
                      {selectedCountry && (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {countryFlags[selectedCountry.name] || "🇺🇸"}
                            </span>
                            <div className="flex flex-col items-start">
                              <span className="font-medium text-white">
                                {selectedCountry.name}
                              </span>
                              <span className="text-xs text-gray-400">
                                {selectedCountry.currency} -{" "}
                                {currencyNames[selectedCountry.currency] ||
                                  selectedCountry.currency}
                              </span>
                            </div>
                          </div>
                          <ChevronDown className="w-4 h-4 text-gray-400 ml-auto" />
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-[#13242e] border-gray-700 text-white max-h-[300px] overflow-y-auto rounded-xl">
                    {currencies?.map((country: any) => (
                      <SelectItem
                        key={country._id}
                        value={country.name}
                        className="hover:bg-gray-800 focus:bg-gray-800"
                      >
                        <div className="flex items-center gap-3 py-2">
                          <span className="text-2xl">
                            {countryFlags[country.name] || "🇺🇸"}
                          </span>
                          <div className="flex flex-col items-start">
                            <span className="font-medium">{country.name}</span>
                            <span className="text-xs text-gray-400">
                              {country.currency} -{" "}
                              {currencyNames[country.currency] || country.currency}
                              {country.value &&
                                ` (1 USD = ${country.value} ${country.currency})`}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-300">
                      <span className="font-semibold">Note:</span> Changing
                      your currency will update all prices across the platform.
                      Your wallet balance will be automatically converted to the
                      new currency at the current exchange rate.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Supported Currencies Card */}
        <Card className="bg-[#13242e] border-gray-700 rounded-xl">
          <CardHeader>
            <CardTitle className="text-white">Supported Currencies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {currencies?.slice(0, 10).map((currency: any) => (
                <div
                  key={currency._id}
                  className={`p-3 rounded-xl border transition-all text-center ${
                    selectedCountry?._id === currency._id
                      ? "border-yellow-400 bg-yellow-400/10"
                      : "border-gray-700 hover:border-gray-600 bg-gray-800/30"
                  }`}
                >
                  <div className="text-sm text-gray-300">
                    1 USD = {currency.value} {currency.currency}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}