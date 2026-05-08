'use client';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { useGetAuthorByIdQuery, useGetAuthorBooksQuery } from '@/redux/features/authorApi/authorApi';
import { useGetCurrenciesQuery } from '@/redux/features/currencyApi/currencyApi';
import { Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

interface CurrencyData {
    _id: string;
    name: string;
    currency: string;
    value: number; // Exchange rate from USD to this currency
    __v: number;
}

const AuthorDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data: author, isLoading: authorLoading, error: authorError } = useGetAuthorByIdQuery(id);
    const { data: books = [], isLoading: booksLoading } = useGetAuthorBooksQuery(author?.name || '', {
        skip: !author?.name,
    });
    const { data: locationsData } = useGetCurrenciesQuery({});

    const [selectedCurrency, setSelectedCurrency] = useState<CurrencyData | null>(null);

    // Load selected currency from localStorage (same as EbookMarketplace)
    useEffect(() => {
        if (locationsData?.length > 0) {
            const savedCurrency = localStorage.getItem('selectedCountry');
            if (savedCurrency) {
                try {
                    const parsedCurrency = JSON.parse(savedCurrency);
                    if (parsedCurrency && parsedCurrency.currency) {
                        const matchedCurrency = locationsData.find(
                            (loc: CurrencyData) => loc.currency === parsedCurrency.currency
                        ) || parsedCurrency;
                        setSelectedCurrency(matchedCurrency);
                    } else {
                        setSelectedCurrency(locationsData[0]);
                    }
                } catch (e) {
                    console.error('Error parsing saved currency:', e);
                    setSelectedCurrency(locationsData[0]);
                }
            } else {
                setSelectedCurrency(locationsData[0]);
            }
        }
    }, [locationsData]);

    // Calculate base currency conversion rates (copied from EbookMarketplace)
    const calculateConversionRate = (
        targetCurrency: CurrencyData | null,
        originalCurrency: string = 'USD'
    ): number => {
        if (!targetCurrency) return 1;
        if (originalCurrency === targetCurrency.currency) return 1;
        if (originalCurrency === 'USD') return targetCurrency.value;
        if (originalCurrency === 'NGN' && targetCurrency.currency === 'USD') {
            const ngnCurrency = locationsData?.find((c: CurrencyData) => c.currency === 'NGN');
            return ngnCurrency ? 1 / ngnCurrency.value : 1;
        }
        if (originalCurrency === 'NGN') {
            const ngnCurrency = locationsData?.find((c: CurrencyData) => c.currency === 'NGN');
            if (!ngnCurrency) return 1;
            const usdValue = 1 / ngnCurrency.value;
            return usdValue * targetCurrency.value;
        }
        return 1;
    };

    const calculateLocalPrice = (price: number, originalCurrency: string = 'USD'): number => {
        if (!selectedCurrency || price === 0) return price;
        const conversionRate = calculateConversionRate(selectedCurrency, originalCurrency);
        return price * conversionRate;
    };

    const formatCurrency = (price: number, originalCurrency: string = 'USD'): string => {
        if (!selectedCurrency || price === undefined || price === null) return 'Price varies';
        if (price === 0) return 'FREE';
        const { currency } = selectedCurrency;
        const localPrice = calculateLocalPrice(price, originalCurrency);
        try {
            return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: currency === 'NGN' ? 0 : 2,
                maximumFractionDigits: currency === 'NGN' ? 0 : 2,
            }).format(localPrice);
        } catch (error) {
            if (currency === 'NGN') return `₦${Math.round(localPrice).toLocaleString()}`;
            return `$${localPrice.toFixed(2)}`;
        }
    };

    const getDisplayPrice = (book: any) => {
        if (book.free || book.price === 0) return 'FREE';
        if (book.price && book.price > 0) {
            return formatCurrency(book.price, book.currency || 'USD');
        }
        return 'Price varies';
    };

    const createSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/ /g, '-')
            .replace(/[^\w-]+/g, '');
    };

    if (authorLoading) {
        return (
            <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
            </div>
        );
    }

    if (authorError || !author) {
        return (
            <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-2">Author not found</h2>
                    <Link to="/" className="text-yellow-400 hover:underline">← Back to home</Link>
                </div>
            </div>
        );
    }

    return (
        <>
            <Header />
            <div className="min-h-screen bg-[#1b2e39] pb-12">

                <div className="px-4 lg:px-8 py-10">
                    <Link to="/" className="inline-flex items-center text-yellow-400 hover:text-yellow-500 mb-8">
                        ← Back to home
                    </Link>

                    {/* Author profile header */}
                    <div className="bg-[#13242e] rounded-2xl overflow-hidden border border-gray-700 mb-12">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 p-8">
                            <div className="w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-yellow-500/50 shadow-xl flex-shrink-0">
                                {author.image ? (
                                    <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gray-700 flex items-center justify-center text-gray-400 text-4xl font-bold">
                                        {author.name.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{author.name}</h1>
                                <div className="flex justify-center md:justify-start gap-4 mb-4">
                                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                                        {author.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <p className="text-gray-300 text-lg leading-relaxed">{author.bio || 'No biography provided.'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Books by this author */}
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 flex items-center gap-2">
                            Books by {author.name}
                        </h2>

                        {booksLoading ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
                            </div>
                        ) : books.length === 0 ? (
                            <div className="bg-[#13242e] rounded-xl p-8 text-center border border-gray-700">
                                <p className="text-gray-400">No books found for this author.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                {books.map((book: any) => {
                                    const displayPrice = getDisplayPrice(book);
                                    // Optionally show original currency in small text
                                    const showConversionNote = selectedCurrency && book.currency && book.currency !== selectedCurrency.currency;
                                    return (
                                        <div key={book._id} className="bg-[#13242e] rounded-xl overflow-hidden border border-gray-700 hover:border-yellow-400/50 transition-all group">
                                            <div className="h-48 overflow-hidden">
                                                <img
                                                    src={book.images?.[0]?.url || '/placeholder-book.jpg'}
                                                    alt={book.name}
                                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>
                                            <div className="p-4">
                                                <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">{book.name}</h3>
                                                <p className="text-gray-400 text-sm mb-3 line-clamp-2">{book.desc}</p>
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <div className="text-yellow-400 font-bold">{displayPrice}</div>
                                                        {showConversionNote && (
                                                            <div className="text-xs text-gray-500">
                                                                Orig: {book.currency} {book.price}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <Link
                                                        to={`/book/${createSlug(book.name)}`}
                                                        className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full text-sm font-semibold transition"
                                                    >
                                                        View Details
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />
        </>

    );
};

export default AuthorDetailPage;