/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGetBookQuery } from "./redux/features/ebooksApi/ebookApi";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  X,
  BookOpen,
  Languages,
  BookAudio,
  SquareMousePointerIcon,
} from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// Updated BookData interface to match your actual API response
interface BookData {
  _id: string;
  name: string;
  author: string;
  description: string;
  longDescription: string;
  path: string;
  image?: { url: string };
}

interface DictionaryResult {
  word: string;
  phonetic?: string;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
    }>;
  }>;
}

interface BibleResult {
  reference: string;
  text: string;
  translation?: string;
}

export default function EbookReaderPagePdf() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: bookData, isLoading, error } = useGetBookQuery(id || "", {
    skip: !id,
  });

  const book = bookData?.data as BookData | undefined;

  // PDF states
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pageWidth, setPageWidth] = useState<number>(800);
  const containerRef = useRef<HTMLDivElement>(null);

  // Tools sidebar state
  const [showTools, setShowTools] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<"summary" | "dictionary" | "bible">(
    "summary"
  );

  // Summary state – using static book data
  const [summaryExpanded, setSummaryExpanded] = useState<boolean>(false);

  // Dictionary states
  const [dictionaryWord, setDictionaryWord] = useState<string>("");
  const [dictionaryResult, setDictionaryResult] = useState<DictionaryResult | null>(
    null
  );
  const [dictionaryLoading, setDictionaryLoading] = useState<boolean>(false);
  const [dictionaryError, setDictionaryError] = useState<string>("");

  // Bible states
  const [bibleReference, setBibleReference] = useState<string>("");
  const [bibleResult, setBibleResult] = useState<BibleResult | null>(null);
  const [bibleLoading, setBibleLoading] = useState<boolean>(false);
  const [bibleError, setBibleError] = useState<string>("");

  // Load saved page from localStorage on mount
  useEffect(() => {
    if (id) {
      const savedPage = localStorage.getItem(`pdf_page_${id}`);
      if (savedPage) {
        const page = parseInt(savedPage, 10);
        if (!isNaN(page) && page > 0) {
          setPageNumber(page);
        }
      }
    }
  }, [id]);

  // Update page width based on container size (responsive)
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        // Allow smaller widths on mobile, cap at 1000px, minimum 250px
        const newWidth = Math.min(Math.max(containerWidth - 32, 250), 1000);
        setPageWidth(newWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Save current page to localStorage whenever it changes
  const handlePageChange = useCallback(
    (newPage: number) => {
      setPageNumber(newPage);
      if (id) {
        localStorage.setItem(`pdf_page_${id}`, newPage.toString());
      }
    },
    [id]
  );

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    if (pageNumber > numPages) {
      handlePageChange(numPages);
    }
  };

  const onDocumentLoadError = (err: Error) => {
    console.error("PDF load error:", err);
    setPdfError(
      "Failed to load PDF. The file may be corrupted or inaccessible."
    );
  };

  const goToPreviousPage = () => {
    if (pageNumber > 1) handlePageChange(pageNumber - 1);
  };

  const goToNextPage = () => {
    if (numPages && pageNumber < numPages) handlePageChange(pageNumber + 1);
  };

  // Dictionary lookup using free API
  const handleDictionaryLookup = async () => {
    if (!dictionaryWord.trim()) return;

    setDictionaryLoading(true);
    setDictionaryError("");
    setDictionaryResult(null);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
          dictionaryWord
        )}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Word not found");
        }
        throw new Error("Dictionary lookup failed");
      }

      const data = await response.json();
      setDictionaryResult(data[0]);
    } catch (err) {
      setDictionaryError(err instanceof Error ? err.message : "Lookup failed");
      setDictionaryResult(null);
    } finally {
      setDictionaryLoading(false);
    }
  };

  // Bible lookup using free API
  const handleBibleLookup = async () => {
    if (!bibleReference.trim()) return;

    setBibleLoading(true);
    setBibleError("");
    setBibleResult(null);

    try {
      const response = await fetch(
        `https://bible-api.com/${encodeURIComponent(bibleReference)}`
      );

      if (!response.ok) {
        throw new Error("Verse not found");
      }

      const data = await response.json();
      setBibleResult({
        reference: data.reference,
        text: data.text,
        translation: data.translation_name,
      });
    } catch (err) {
      setBibleError(err instanceof Error ? err.message : "Lookup failed");
      setBibleResult(null);
    } finally {
      setBibleLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading book...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Book Not Found</h2>
          <p className="text-gray-400 mb-6">
            The book you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const pdfUrl = `http://localhost:4000/${book.path}`;
  const bookSummary = book.longDescription || book.description || "No summary available.";

  return (
    <div className="min-h-screen bg-[#1b2e39] text-white">
      {/* Header - responsive */}
      <div className="sticky top-0 z-10 bg-[#1b2e39]/95 backdrop-blur-sm border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                onClick={() => navigate(-1)}
                className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base md:text-xl font-bold truncate">
                  {book.name}
                </h1>
                <p className="text-xs text-gray-400 truncate hidden sm:block">
                  by {book.author}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {numPages && (
                <div className="text-xs sm:text-sm text-gray-400 whitespace-nowrap">
                  {pageNumber} / {numPages}
                </div>
              )}
              <button
                onClick={() => setShowTools(!showTools)}
                className="p-1.5 sm:p-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full transition-colors"
                aria-label="Tools"
              >
                <SquareMousePointerIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - responsive flex */}
      <div className="flex flex-col md:flex-row">
        {/* PDF Viewer - takes full width on mobile, expands on desktop */}
        <div className="flex-1 transition-all duration-300 min-w-0">
          <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 md:py-8">
            <div
              ref={containerRef}
              className="bg-[#13242e] rounded-xl border border-gray-700 overflow-hidden relative"
            >
              {pdfError ? (
                <div className="text-center py-12 sm:py-16 px-4">
                  <AlertCircle className="w-10 h-10 sm:w-12 sm:h-12 text-red-400 mx-auto mb-3 sm:mb-4" />
                  <p className="text-red-400 text-sm sm:text-base">
                    {pdfError}
                  </p>
                  <p className="text-gray-400 text-xs sm:text-sm mt-2">
                    Please contact support if the issue persists.
                  </p>
                </div>
              ) : (
                <>
                  {/* Absolute positioned side buttons - visible on md screens and up */}
                  {numPages && !pdfError && (
                    <>
                      {/* Previous button - left side */}
                      <button
                        onClick={goToPreviousPage}
                        disabled={pageNumber <= 1}
                        className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/60 hover:bg-yellow-500 text-white hover:text-gray-900 transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/60 backdrop-blur-sm"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      {/* Next button - right side */}
                      <button
                        onClick={goToNextPage}
                        disabled={pageNumber >= numPages}
                        className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/60 hover:bg-yellow-500 text-white hover:text-gray-900 transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/60 backdrop-blur-sm"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}

                  <div className="flex justify-center p-2 sm:p-4">
                    <Document
                      file={pdfUrl}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={onDocumentLoadError}
                      loading={
                        <div className="flex justify-center py-12 sm:py-16">
                          <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500 animate-spin" />
                        </div>
                      }
                      error={
                        <div className="text-center py-12 sm:py-16">
                          <AlertCircle className="w-10 h-10 sm:w-12 sm:h-12 text-red-400 mx-auto mb-3 sm:mb-4" />
                          <p className="text-red-400 text-sm sm:text-base">
                            Failed to load PDF document.
                          </p>
                        </div>
                      }
                    >
                      <Page
                        pageNumber={pageNumber}
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                        className="shadow-lg rounded-lg max-w-full h-auto"
                        width={pageWidth}
                      />
                    </Document>
                  </div>
                </>
              )}

              {/* Mobile pagination bar - visible only on screens below md */}
              {numPages && !pdfError && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 sm:p-4 border-t border-gray-700/50 md:hidden">
                  <button
                    onClick={goToPreviousPage}
                    disabled={pageNumber <= 1}
                    className={`w-full sm:w-auto px-4 py-2 rounded-full transition-colors text-sm sm:text-base ${
                      pageNumber <= 1
                        ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                        : "bg-yellow-500 hover:bg-yellow-400 text-gray-900"
                    }`}
                  >
                    ← Previous
                  </button>
                  <div className="text-xs sm:text-sm text-gray-400 order-first sm:order-none mb-2 sm:mb-0">
                    Page {pageNumber} of {numPages}
                  </div>
                  <button
                    onClick={goToNextPage}
                    disabled={pageNumber >= numPages}
                    className={`w-full sm:w-auto px-4 py-2 rounded-full transition-colors text-sm sm:text-base ${
                      pageNumber >= numPages
                        ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                        : "bg-yellow-500 hover:bg-yellow-400 text-gray-900"
                    }`}
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tools Sidebar - slide-out on all screens, full width on mobile, fixed width on larger */}
        <div
          className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-[#13242e] border-l border-gray-700 shadow-xl transform transition-transform duration-300 z-20 ${
            showTools ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h2 className="text-base sm:text-lg font-semibold">Reader Tools</h2>
              <button
                onClick={() => setShowTools(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tool Tabs - only summary, dictionary, bible */}
            <div className="flex border-b border-gray-700">
              {[
                { id: "summary", label: "Summary", icon: BookOpen },
                { id: "dictionary", label: "Dictionary", icon: Languages },
                { id: "bible", label: "Bible", icon: BookAudio },
              ].map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id as any)}
                  className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-colors ${
                    activeTool === tool.id
                      ? "text-yellow-500 border-b-2 border-yellow-500"
                      : "text-gray-400 hover:text-gray-300"
                  }`}
                >
                  <tool.icon className="w-4 h-4" />
                  <span className="hidden xs:inline">{tool.label}</span>
                </button>
              ))}
            </div>

            {/* Tool Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Summary Tool */}
              {activeTool === "summary" && (
                <div className="space-y-4">
                  <div className="p-4 bg-[#1b2e39] rounded-lg">
                    <h3 className="font-semibold text-yellow-500 mb-2 text-sm sm:text-base">
                      About This Book
                    </h3>
                    <div className="text-gray-300 text-xs sm:text-sm leading-relaxed space-y-2">
                      {summaryExpanded ? (
                        <>
                          <p>{bookSummary}</p>
                          <button
                            onClick={() => setSummaryExpanded(false)}
                            className="text-yellow-500 text-xs hover:underline mt-2"
                          >
                            Show less
                          </button>
                        </>
                      ) : (
                        <>
                          <p>
                            {bookSummary.length > 300
                              ? `${bookSummary.substring(0, 300)}...`
                              : bookSummary}
                          </p>
                          {bookSummary.length > 300 && (
                            <button
                              onClick={() => setSummaryExpanded(true)}
                              className="text-yellow-500 text-xs hover:underline"
                            >
                              Read more
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  {(!bookSummary || bookSummary === "No summary available.") && (
                    <p className="text-gray-400 text-sm text-center">
                      No summary provided for this book.
                    </p>
                  )}
                </div>
              )}

              {/* Dictionary Tool */}
              {activeTool === "dictionary" && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={dictionaryWord}
                      onChange={(e) => setDictionaryWord(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleDictionaryLookup()
                      }
                      placeholder="Enter a word..."
                      className="flex-1 px-3 sm:px-4 py-2 bg-[#1b2e39] border border-gray-600 rounded-full focus:outline-none focus:border-yellow-500 text-white text-sm"
                    />
                    <button
                      onClick={handleDictionaryLookup}
                      disabled={dictionaryLoading || !dictionaryWord.trim()}
                      className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full font-medium transition-colors disabled:opacity-50 text-sm"
                    >
                      {dictionaryLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                      ) : (
                        "Lookup"
                      )}
                    </button>
                  </div>

                  {dictionaryError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                      {dictionaryError}
                    </div>
                  )}

                  {dictionaryResult && (
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-yellow-500">
                          {dictionaryResult.word}
                        </h3>
                        {dictionaryResult.phonetic && (
                          <p className="text-xs text-gray-400">
                            {dictionaryResult.phonetic}
                          </p>
                        )}
                      </div>

                      {dictionaryResult.meanings.map((meaning, idx) => (
                        <div key={idx} className="space-y-2">
                          <h4 className="font-medium text-gray-300 text-sm">
                            {meaning.partOfSpeech}
                          </h4>
                          <ul className="space-y-2">
                            {meaning.definitions.slice(0, 3).map((def, defIdx) => (
                              <li key={defIdx} className="text-xs sm:text-sm text-gray-400">
                                <span className="text-gray-300">{def.definition}</span>
                                {def.example && (
                                  <p className="text-xs text-gray-500 mt-1 italic">
                                    "{def.example}"
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Bible Tool */}
              {activeTool === "bible" && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={bibleReference}
                      onChange={(e) => setBibleReference(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleBibleLookup()}
                      placeholder="e.g., John 3:16, Psalm 23"
                      className="flex-1 px-3 sm:px-4 py-2 bg-[#1b2e39] border border-gray-600 rounded-full focus:outline-none focus:border-yellow-500 text-white text-sm"
                    />
                    <button
                      onClick={handleBibleLookup}
                      disabled={bibleLoading || !bibleReference.trim()}
                      className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full font-medium transition-colors disabled:opacity-50 text-sm"
                    >
                      {bibleLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                      ) : (
                        "Search"
                      )}
                    </button>
                  </div>

                  {bibleError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                      {bibleError}
                    </div>
                  )}

                  {bibleResult && (
                    <div className="p-4 bg-[#1b2e39] rounded-lg space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <h3 className="font-semibold text-yellow-500 text-sm sm:text-base">
                          {bibleResult.reference}
                        </h3>
                        {bibleResult.translation && (
                          <span className="text-xs text-gray-500">
                            {bibleResult.translation}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        {bibleResult.text}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Overlay when sidebar is open on all screen sizes (but better on mobile) */}
        {showTools && (
          <div
            className="fixed inset-0 bg-black/50 z-10 md:hidden"
            onClick={() => setShowTools(false)}
          />
        )}
      </div>
    </div>
  );
}