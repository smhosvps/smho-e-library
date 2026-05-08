/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ZoomIn,
  ZoomOut,
  Moon,
  Sun,
  Volume2,
  Play,
  Pause,
  Highlighter,
  Edit,
  Clock,
  RotateCcw,
  SkipBack,
  SkipForward,
  Maximize2,
  Minimize2,
  Check,
  XCircle,
  Target,
  RefreshCw,
  AlertCircle,
  Settings,
  Languages,      // Dictionary icon
  Loader2,
  SquareMousePointer,          // Bible icon
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useGetBookQuery } from "./redux/features/ebooksApi/ebookApi";
import {
  SaveProgressRequest,
  SyncDataRequest,
  useClearAllHighlightsMutation,
  useDeleteMultipleHighlightsMutation,
  useDeleteReadingProgressMutation,
  useGetBookmarksQuery,
  useGetHighlightsQuery,
  useGetReadingProgressQuery,
  useSaveBookmarksMutation,
  useSaveHighlightsMutation,
  useSaveReadingProgressMutation,
  useSyncReadingDataMutation,
} from "./redux/features/readingProgressApi/readingProgressApi";
import { useGetUserQuery } from "./redux/api/apiSlice";

// --- Types (existing) ---
interface Chapter {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: string;
  freePreview: boolean;
  order: number;
}

interface ReadingPosition {
  chapter: number;
  paragraph: number;
  charIndex: number;
  timestamp: string;
  totalProgress: number;
}

interface EbookData {
  id: string;
  title: string;
  author: string;
  chapters: Chapter[];
  coverImage?: string;
  description?: string;
}

interface Highlight {
  id: string;
  text: string;
  color: string;
  position: {
    chapter: number;
    paragraph: number;
    start: number;
    end: number;
  };
  createdAt: string;
  note?: string;
}

interface Bookmark {
  chapter: number;
  paragraph: number;
  charIndex: number;
  title: string;
  createdAt: string;
}

// --- New types for Dictionary & Bible ---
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

export default function EbookReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: userData } = useGetUserQuery();
  const user = userData?.user;

  // RTK Query Hooks
  const {
    data: bookData,
    isLoading: isLoadingBook,
    error: bookError,
  } = useGetBookQuery(id || "", {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });

  const { data: progressData, isLoading: isLoadingProgress } =
    useGetReadingProgressQuery(id || "", {
      skip: !id || !user,
      pollingInterval: 30000,
    });

  const { data: highlightsData, refetch: refetchHighlights } = useGetHighlightsQuery(id || "", {
    skip: !id || !user,
  });

  const { data: bookmarksData } = useGetBookmarksQuery(id || "", {
    skip: !id || !user,
  });

  const [deleteMultipleHighlights, { isLoading: isDeletingMultiple }] =
    useDeleteMultipleHighlightsMutation();
  const [clearAllHighlights, { isLoading: isClearingAll }] =
    useClearAllHighlightsMutation();
  const [showVoiceSettingsModal, setShowVoiceSettingsModal] = useState(false);

  const currentVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const [saveReadingProgress] = useSaveReadingProgressMutation();
  const [saveHighlights] = useSaveHighlightsMutation();
  const [saveBookmarks] = useSaveBookmarksMutation();
  const [syncReadingData] = useSyncReadingDataMutation();
  const [deleteReadingProgress] = useDeleteReadingProgressMutation();

  // State
  const [ebook, setEbook] = useState<EbookData | null>(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isBookmarked, setIsBookmarked] = useState(false);
  console.log(isBookmarked)
  const [showTableOfContents, setShowTableOfContents] = useState(false);
  const [showHighlights, setShowHighlights] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(1);
  const [voiceVolume, setVoiceVolume] = useState(1);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [highlightColor, setHighlightColor] = useState("#fef3c7");
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [editingHighlightId, setEditingHighlightId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editColor, setEditColor] = useState("");
  const [readingPositions, setReadingPositions] = useState<ReadingPosition[]>([]);
  const [currentPosition, setCurrentPosition] = useState<ReadingPosition | null>(null);
  const [showReadingHistory, setShowReadingHistory] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [saveInterval, setSaveInterval] = useState(30);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const [isVoicePaused, setIsVoicePaused] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [currentSpokenText, setCurrentSpokenText] = useState("");
  const [sentences, setSentences] = useState<string[]>([]);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);

  // --- New states for Dictionary & Bible ---
  const [showDictionaryBible, setShowDictionaryBible] = useState(false);
  const [dictBibleActiveTab, setDictBibleActiveTab] = useState<"dictionary" | "bible">("dictionary");
  // Dictionary
  const [dictionaryWord, setDictionaryWord] = useState("");
  const [dictionaryResult, setDictionaryResult] = useState<DictionaryResult | null>(null);
  const [dictionaryLoading, setDictionaryLoading] = useState(false);
  const [dictionaryError, setDictionaryError] = useState("");
  // Bible
  const [bibleReference, setBibleReference] = useState("");
  const [bibleResult, setBibleResult] = useState<BibleResult | null>(null);
  const [bibleLoading, setBibleLoading] = useState(false);
  const [bibleError, setBibleError] = useState("");

  const contentRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const saveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentHighlightRef = useRef<HTMLSpanElement | null>(null);
  const voicesLoadedRef = useRef(false);
  const currentSpeechIdRef = useRef<number>(0);

  // Check speech support
  useEffect(() => {
    setIsSpeechSupported(
      typeof window !== "undefined" &&
      typeof window.speechSynthesis !== "undefined" &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  }, []);

  // Transform API data to ebook format
  useEffect(() => {
    const apiBook = bookData?.data;
    if (apiBook) {
      const transformedBook: EbookData = {
        id: apiBook._id || apiBook.id,
        title: apiBook.name,
        author: apiBook.author,
        coverImage: apiBook.coverImage,
        description: apiBook.description,
        chapters:
          apiBook.chapters?.map((chapter: any, index: number) => ({
            id: chapter._id || `chapter-${index}`,
            title: chapter.title,
            description: chapter.description,
            content: chapter.content,
            duration: chapter.duration,
            freePreview: chapter.freePreview || false,
            order: chapter.order || index,
          })) || [],
      };
      setEbook(transformedBook);
    }
  }, [bookData]);

  // Load cloud data (existing) ...
  useEffect(() => {
    if (progressData?.data) {
      const cloudProgress: any = progressData.data;
      if (cloudProgress.currentChapter !== undefined) {
        setCurrentChapter(cloudProgress.currentChapter);
      }
      setCurrentPosition(cloudProgress.lastPosition || null);
      setReadingPositions(cloudProgress.readingHistory || []);
      setLastSyncTime(new Date(cloudProgress.lastSyncedAt || Date.now()));
    }
  }, [progressData]);

  useEffect(() => {
    if (highlightsData?.data) {
      setHighlights(highlightsData.data);
    }
  }, [highlightsData]);

  useEffect(() => {
    if (bookmarksData?.data) {
      setBookmarks(bookmarksData.data);
      setIsBookmarked(bookmarksData.data.length > 0);
    }
  }, [bookmarksData]);

  // Local storage and other existing hooks (unchanged) ...
  useEffect(() => {
    if (!id) return;
    const loadLocalData = () => {
      const savedHighlights = localStorage.getItem(`ebook_highlights_${id}`);
      const savedBookmarks = localStorage.getItem(`ebook_bookmarks_${id}`);
      const savedCurrentPosition = localStorage.getItem(`current_reading_position_${id}`);
      const savedOfflineQueue = localStorage.getItem(`offline_queue_${id}`);

      if (savedHighlights) {
        try {
          const localHighlights = JSON.parse(savedHighlights);
          if (!user) setHighlights(localHighlights);
        } catch (error) { console.error("Failed to parse saved highlights:", error); }
      }
      if (savedBookmarks) {
        try {
          const localBookmarks = JSON.parse(savedBookmarks);
          if (!user) {
            setBookmarks(localBookmarks);
            setIsBookmarked(localBookmarks.length > 0);
          }
        } catch (error) { console.error("Failed to parse saved bookmarks:", error); }
      }
      if (savedCurrentPosition && ebook) {
        try {
          const position = JSON.parse(savedCurrentPosition);
          if (!user) {
            setCurrentPosition(position);
            if (position.chapter >= 0 && position.chapter < ebook.chapters.length) {
              setCurrentChapter(position.chapter);
            }
          }
        } catch (error) { console.error("Failed to parse current position:", error); }
      }
      if (savedOfflineQueue) {
        try {
          setOfflineQueue(JSON.parse(savedOfflineQueue));
        } catch (error) { console.error("Failed to parse offline queue:", error); }
      }
    };
    loadLocalData();
  }, [id, ebook, user]);

  useEffect(() => {
    if (!id) return;
    localStorage.setItem(`ebook_highlights_${id}`, JSON.stringify(highlights));
    localStorage.setItem(`ebook_bookmarks_${id}`, JSON.stringify(bookmarks));
    localStorage.setItem(`offline_queue_${id}`, JSON.stringify(offlineQueue));
  }, [highlights, bookmarks, offlineQueue, id]);

  const saveReadingPosition:any = useCallback(
    async (manualSave = false) => {
      if (!contentRef.current || !ebook || !id) return;
      const newPosition: ReadingPosition = {
        chapter: currentChapter,
        paragraph: 0,
        charIndex: 0,
        timestamp: new Date().toISOString(),
        totalProgress:
          ebook.chapters.length > 0
            ? ((currentChapter + 1) / ebook.chapters.length) * 100
            : 0,
      };
      setCurrentPosition(newPosition);
      localStorage.setItem(`current_reading_position_${id}`, JSON.stringify(newPosition));
      setReadingPositions((prev) => [...prev, newPosition].slice(-50));
      if (user) {
        try {
          setIsSyncing(true);
          setSyncError(null);
          const deviceInfo = {
            deviceId: localStorage.getItem("deviceId") || `web-${Math.random().toString(36).substr(2, 9)}`,
            platform: navigator.platform,
            appVersion: "1.0.0",
          };
          const saveData: SaveProgressRequest = {
            currentChapter: newPosition.chapter,
            currentParagraph: newPosition.paragraph,
            currentCharIndex: newPosition.charIndex,
            totalProgress: newPosition.totalProgress,
            sessionDuration: manualSave ? 0 : saveInterval,
            deviceInfo,
          };
          await saveReadingProgress({ bookId: id, data: saveData }).unwrap();
          setLastSyncTime(new Date());
        } catch (error: any) {
          console.error("Failed to save to cloud:", error);
          setSyncError(error.message);
          const offlineUpdate = {
            type: "progress",
            data: {
              currentChapter: newPosition.chapter,
              currentParagraph: newPosition.paragraph,
              currentCharIndex: newPosition.charIndex,
              totalProgress: newPosition.totalProgress,
              timestamp: new Date().toISOString(),
            },
            timestamp: Date.now(),
          };
          setOfflineQueue((prev) => [...prev, offlineUpdate]);
          setHasPendingChanges(true);
          if (manualSave) alert("Failed to sync with cloud. Progress saved locally.");
        } finally {
          setIsSyncing(false);
        }
      }
    },
    [currentChapter, ebook, id, user, saveInterval, saveReadingProgress]
  );

  const saveHighlightsToCloud = useCallback(async () => {
    if (!id || !user || highlights.length === 0) return;
    try {
      setIsSyncing(true);
      await saveHighlights({ bookId: id, highlights }).unwrap();
      setLastSyncTime(new Date());
      setHasPendingChanges(false);
    } catch (error: any) {
      console.error("Failed to save highlights to cloud:", error);
      setSyncError(error.message);
      setOfflineQueue((prev) => [...prev, { type: "highlights", data: highlights, timestamp: Date.now() }]);
      setHasPendingChanges(true);
    } finally {
      setIsSyncing(false);
    }
  }, [id, user, highlights, saveHighlights]);

  const saveBookmarksToCloud = useCallback(async () => {
    if (!id || !user || bookmarks.length === 0) return;
    try {
      setIsSyncing(true);
      await saveBookmarks({ bookId: id, bookmarks }).unwrap();
      setLastSyncTime(new Date());
      setHasPendingChanges(false);
    } catch (error: any) {
      console.error("Failed to save bookmarks to cloud:", error);
      setSyncError(error.message);
      setOfflineQueue((prev) => [...prev, { type: "bookmarks", data: bookmarks, timestamp: Date.now() }]);
      setHasPendingChanges(true);
    } finally {
      setIsSyncing(false);
    }
  }, [id, user, bookmarks, saveBookmarks]);

  const syncAllData = async () => {
    if (!id || !user || !ebook) return;
    try {
      setIsSyncing(true);
      setSyncError(null);
      const deviceInfo = {
        deviceId: localStorage.getItem("deviceId") || `web-${Math.random().toString(36).substr(2, 9)}`,
        platform: navigator.platform,
        appVersion: "1.0.0",
      };
      const syncData: SyncDataRequest = {
        currentPosition: {
          chapter: currentChapter,
          paragraph: currentPosition?.paragraph || 0,
          charIndex: currentPosition?.charIndex || 0,
          totalProgress: currentPosition?.totalProgress || 0,
          timestamp: new Date().toISOString(),
        },
        highlights,
        bookmarks,
        readingSession: {
          duration: saveInterval,
          startTime: new Date(Date.now() - saveInterval * 1000).toISOString(),
          endTime: new Date().toISOString(),
        },
        deviceInfo,
      };
      await syncReadingData({ bookId: id, data: syncData }).unwrap();
      setOfflineQueue([]);
      setHasPendingChanges(false);
      setLastSyncTime(new Date());
      alert("All reading data synced to cloud!");
    } catch (error: any) {
      console.error("Failed to sync data:", error);
      setSyncError(error.message);
      alert("Failed to sync with cloud");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (autoSaveEnabled && saveInterval > 0) {
      saveIntervalRef.current = setInterval(() => {
        saveReadingPosition();
        if (user) {
          saveHighlightsToCloud();
          saveBookmarksToCloud();
        }
      }, saveInterval * 1000);
    }
    return () => {
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
    };
  }, [autoSaveEnabled, saveInterval, saveReadingPosition, saveBookmarksToCloud, saveHighlightsToCloud, user]);

  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        setSelectedText(selection.toString().trim());
        setSelectionRange(selection.getRangeAt(0));
        setIsHighlighting(true);
      } else {
        setIsHighlighting(false);
      }
    };
    document.addEventListener("mouseup", handleSelection);
    document.addEventListener("touchend", handleSelection);
    return () => {
      document.removeEventListener("mouseup", handleSelection);
      document.removeEventListener("touchend", handleSelection);
    };
  }, []);

  const pauseVoiceForHighlighting = () => {
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsVoicePaused(true);
    }
  };

  const handleHighlight = useCallback(() => {
    if (!selectionRange || !selectedText || !ebook) return;
    const newHighlight: Highlight = {
      id: `highlight-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: selectedText,
      color: highlightColor,
      position: { chapter: currentChapter, paragraph: 0, start: 0, end: selectedText.length },
      createdAt: new Date().toISOString(),
    };
    setHighlights((prev) => [...prev, newHighlight]);
    setSelectedText("");
    setSelectionRange(null);
    setIsHighlighting(false);
    setShowNoteInput(true);
    setNoteText("");
    if (user) saveHighlightsToCloud();
  }, [selectionRange, selectedText, highlightColor, currentChapter, ebook, user, saveHighlightsToCloud]);

  const startEditingHighlight = (highlight: Highlight) => {
    setEditingHighlightId(highlight.id);
    setEditText(highlight.text);
    setEditColor(highlight.color);
  };
  const saveEditedHighlight = () => {
    if (!editingHighlightId) return;
    setHighlights((prev) =>
      prev.map((h) => (h.id === editingHighlightId ? { ...h, text: editText, color: editColor } : h))
    );
    setEditingHighlightId(null);
    setEditText("");
    setEditColor("");
    if (user) saveHighlightsToCloud();
  };
  const cancelEditing = () => {
    setEditingHighlightId(null);
    setEditText("");
    setEditColor("");
  };

  const saveNote = (highlightId: string) => {
    setHighlights((prev) =>
      prev.map((highlight) => (highlight.id === highlightId ? { ...highlight, note: noteText } : highlight))
    );
    setShowNoteInput(false);
    setNoteText("");
    if (user) saveHighlightsToCloud();
  };

  const extractTextChunksFromHTML = (html: string): string[] => {
    if (!html) return [];
    try {
      const temp = document.createElement("div");
      temp.innerHTML = html;
      const chunks: string[] = [];
      const processNode = (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim();
          if (text) {
            const sentences = text.split(/(?<=[.!?])\s+/);
            sentences.forEach((sentence) => {
              const trimmed = sentence.trim();
              if (trimmed) chunks.push(trimmed);
            });
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          switch (el.tagName) {
            case "P":
              const pText = el.textContent?.trim();
              if (pText) {
                const sentences = pText.split(/(?<=[.!?])\s+/);
                sentences.forEach((s) => { const t = s.trim(); if (t) chunks.push(t); });
              }
              break;
            case "H1":
            case "H2":
            case "H3":
            case "H4":
              const headingText = el.textContent?.trim();
              if (headingText) chunks.push(`${el.tagName.toLowerCase()}: ${headingText}`);
              break;
            case "OL":
              Array.from(el.children).forEach((li, idx) => {
                if (li.tagName === "LI") {
                  const liText = li.textContent?.trim();
                  if (liText) chunks.push(`${idx + 1}: ${liText}`);
                }
              });
              break;
            case "UL":
              Array.from(el.children).forEach((li) => {
                if (li.tagName === "LI") {
                  const liText = li.textContent?.trim();
                  if (liText) chunks.push(`• ${liText}`);
                }
              });
              break;
            case "BLOCKQUOTE":
              const quoteText = el.textContent?.trim();
              if (quoteText) chunks.push(`Quote: ${quoteText}`);
              break;
            default:
              el.childNodes.forEach(processNode);
          }
        }
      };
      temp.childNodes.forEach(processNode);
      return chunks.filter((c) => c && c.length > 0).map((c) => c.replace(/\s+/g, " ").trim());
    } catch (error) {
      console.error("Error extracting text chunks:", error);
      const text = html.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
      return text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
    }
  };

  const cleanupHighlights = useCallback(() => {
    if (!contentRef.current) return;
    try {
      const highlightSpans = contentRef.current.querySelectorAll('[data-highlight-id], .highlight-span, .current-speaking-chunk');
      highlightSpans.forEach((element) => {
        if (element.parentNode && element.parentNode === contentRef.current) {
          try {
            const textNode = document.createTextNode(element.textContent || "");
            element.parentNode.replaceChild(textNode, element);
          } catch (e) { console.warn("Failed to replace highlight element:", e); }
        }
      });
      contentRef.current.normalize();
    } catch (error) { console.error("Error cleaning up highlights:", error); }
  }, []);

  useEffect(() => {
    return () => {
      requestAnimationFrame(() => {
        if (contentRef.current) {
          try { cleanupHighlights(); } catch (error) { console.error("Error in cleanup:", error); }
        }
      });
    };
  }, [cleanupHighlights]);

  const removeMultipleHighlights = async (highlightIds: string[]) => {
    if (highlightIds.length === 0) return;
    if (!confirm(`Delete ${highlightIds.length} selected highlight(s)?`)) return;
    const previousHighlights = [...highlights];
    try {
      if (contentRef.current) {
        highlightIds.forEach(id => {
          const elements = contentRef.current?.querySelectorAll(`[data-highlight-id="${id}"]`);
          elements?.forEach(el => {
            if (el.parentNode && el.parentNode === contentRef.current) {
              try {
                const textNode = document.createTextNode(el.textContent || "");
                el.parentNode.replaceChild(textNode, el);
              } catch (e) { console.warn("Failed to remove highlight from DOM:", e); }
            }
          });
        });
      }
      setHighlights((prev) => prev.filter((h) => !highlightIds.includes(h.id)));
      if (user && id) {
        try {
          await deleteMultipleHighlights({ bookId: id, highlightIds }).unwrap();
        } catch (error) {
          console.error("Failed to delete highlights from cloud:", error);
          setHighlights(previousHighlights);
          const { data } = await refetchHighlights();
          if (data?.data) setHighlights(data.data);
          throw error;
        }
      }
      if (!user) localStorage.setItem(`ebook_highlights_${id}`, JSON.stringify(highlights.filter((h) => !highlightIds.includes(h.id))));
      setIsSelectionMode(false);
      setSelectedHighlights([]);
    } catch (error: any) {
      console.error("Failed to delete highlights:", error);
      alert(error?.data?.message || "Failed to delete highlights.");
    }
  };

  const clearAllHighlightsForBook = async () => {
    if (!confirm("Delete ALL highlights for this book?")) return;
    const previousHighlights = [...highlights];
    try {
      if (contentRef.current) {
        const elements = contentRef.current.querySelectorAll('[data-highlight-id]');
        elements.forEach(el => {
          if (el.parentNode && el.parentNode === contentRef.current) {
            try {
              const textNode = document.createTextNode(el.textContent || "");
              el.parentNode.replaceChild(textNode, el);
            } catch (e) { console.warn("Failed to remove highlight from DOM:", e); }
          }
        });
      }
      setHighlights([]);
      if (user && id) {
        try {
          await clearAllHighlights(id).unwrap();
        } catch (error) {
          console.error("Failed to clear highlights from cloud:", error);
          setHighlights(previousHighlights);
          const { data } = await refetchHighlights();
          if (data?.data) setHighlights(data.data);
          throw error;
        }
      }
      if (!user) localStorage.setItem(`ebook_highlights_${id}`, JSON.stringify([]));
      setShowHighlights(false);
      setIsSelectionMode(false);
      setSelectedHighlights([]);
    } catch (error: any) {
      console.error("Failed to clear highlights:", error);
      alert(error?.data?.message || "Failed to clear highlights.");
    }
  };

  const toggleHighlightSelection = (highlightId: string) => {
    setSelectedHighlights((prev) =>
      prev.includes(highlightId) ? prev.filter((id) => id !== highlightId) : [...prev, highlightId]
    );
  };

  const selectAllHighlights = () => {
    if (selectedHighlights.length === highlights.length) setSelectedHighlights([]);
    else setSelectedHighlights(highlights.map((h) => h.id));
  };

  const highlightColors = [
    { name: "Sunshine", value: "#fef7c0" },
    { name: "Ocean", value: "#bae6fd" },
    { name: "Mint", value: "#d9f99d" },
    { name: "Lavender", value: "#e2d5f1" },
    { name: "Coral", value: "#ffe0d9" },
    { name: "Rose", value: "#ffd6e0" },
  ];

  const clearCurrentHighlight = useCallback(() => {
    if (currentHighlightRef.current && currentHighlightRef.current.parentNode) {
      try {
        const parent = currentHighlightRef.current.parentNode;
        const text = document.createTextNode(currentHighlightRef.current.textContent || "");
        parent.replaceChild(text, currentHighlightRef.current);
        parent.normalize();
        currentHighlightRef.current = null;
      } catch (error) { console.error("Error clearing highlight:", error); }
    }
  }, []);

  const highlightCurrentSentence = useCallback((sentence: string) => {
    if (!contentRef.current || !sentence) return;
    try {
      const contentElement = contentRef.current;
      const walker = document.createTreeWalker(contentElement, NodeFilter.SHOW_TEXT, null);
      let node: Node | null = walker.nextNode();
      while (node) {
        const text = node.textContent || "";
        const index = text.indexOf(sentence);
        if (index !== -1) {
          try {
            const range = document.createRange();
            range.setStart(node, index);
            range.setEnd(node, index + sentence.length);
            const highlightSpan = document.createElement("span");
            highlightSpan.className = "current-speaking-chunk";
            highlightSpan.style.backgroundColor = "rgba(255, 235, 59, 0.4)";
            highlightSpan.style.border = "2px solid rgba(255, 193, 7, 0.6)";
            highlightSpan.style.borderRadius = "4px";
            highlightSpan.style.padding = "2px 4px";
            highlightSpan.style.display = "inline-block";
            range.surroundContents(highlightSpan);
            currentHighlightRef.current = highlightSpan;
            highlightSpan.scrollIntoView({ behavior: "smooth", block: "center" });
            break;
          } catch (e) {
            console.warn("Failed to highlight exact match:", e);
            const words = sentence.split(" ");
            for (let i = words.length; i > 3; i--) {
              const partial = words.slice(0, i).join(" ");
              const partialIndex = text.indexOf(partial);
              if (partialIndex !== -1) {
                try {
                  const range = document.createRange();
                  range.setStart(node, partialIndex);
                  range.setEnd(node, partialIndex + partial.length);
                  const highlightSpan = document.createElement("span");
                  highlightSpan.className = "current-speaking-chunk";
                  highlightSpan.style.backgroundColor = "rgba(255, 235, 59, 0.4)";
                  highlightSpan.style.border = "2px solid rgba(255, 193, 7, 0.6)";
                  highlightSpan.style.borderRadius = "4px";
                  highlightSpan.style.padding = "2px 4px";
                  highlightSpan.style.display = "inline-block";
                  range.surroundContents(highlightSpan);
                  currentHighlightRef.current = highlightSpan;
                  highlightSpan.scrollIntoView({ behavior: "smooth", block: "center" });
                  break;
                } catch (err) { continue; }
              }
            }
          }
        }
        node = walker.nextNode();
      }
    } catch (error) { console.error("Error highlighting sentence:", error); }
  }, []);

  const speakSentence = useCallback(
    (sentenceIndex: number) => {
      if (!isSpeechSupported || !sentences.length || sentenceIndex >= sentences.length) {
        setIsPlaying(false);
        setIsVoicePaused(false);
        setVoiceProgress(100);
        clearCurrentHighlight();
        return;
      }
      const sentence = sentences[sentenceIndex];
      setCurrentSpokenText(sentence);
      setCurrentChunkIndex(sentenceIndex);
      setVoiceProgress(((sentenceIndex + 1) / sentences.length) * 100);
      clearCurrentHighlight();
      try {
        if (!sentence.startsWith("Item") && !sentence.startsWith("•") && !sentence.startsWith("heading")) {
          highlightCurrentSentence(sentence);
        }
      } catch (e) { console.warn("Failed to highlight sentence:", e); }
      if (window.speechSynthesis) {
        try { if (window.speechSynthesis.speaking) window.speechSynthesis.cancel(); } catch (error) { console.error("Error canceling speech:", error); }
      }
      const speech = new SpeechSynthesisUtterance(sentence);
      if (currentVoiceRef.current) speech.voice = currentVoiceRef.current;
      speech.rate = voiceSpeed;
      speech.volume = voiceVolume;
      speech.pitch = 1;
      speech.lang = "en-US";
      const speechId = Date.now();
      currentSpeechIdRef.current = speechId;
      speech.onstart = () => { if (currentSpeechIdRef.current === speechId) { setIsPlaying(true); setIsVoicePaused(false); } };
      speech.onend = () => { if (currentSpeechIdRef.current === speechId) setTimeout(() => speakSentence(sentenceIndex + 1), 100); };
      speech.onerror = (event) => {
        if (event.error === "interrupted" || event.error === "canceled") {
          console.log(`Speech ${event.error} – normal when user stops playback.`);
          return;
        }
        console.error("Speech synthesis error:", event.error, event);
        if (event.error === "network") {
          setTimeout(() => {
            if (!isPlaying && !isVoicePaused && currentSpeechIdRef.current === speechId) speakSentence(sentenceIndex);
          }, 1000);
        } else {
          setTimeout(() => { if (currentSpeechIdRef.current === speechId) speakSentence(sentenceIndex + 1); }, 100);
        }
      };
      speechRef.current = speech;
      try {
        window.speechSynthesis.speak(speech);
      } catch (error) {
        console.error("Failed to start speech synthesis:", error);
        setIsPlaying(false);
        setIsVoicePaused(false);
      }
    },
    [sentences, voiceSpeed, voiceVolume, clearCurrentHighlight, highlightCurrentSentence, isSpeechSupported, isPlaying, isVoicePaused]
  );

  const startVoicePlayback = useCallback(() => {
    if (!ebook || !isSpeechSupported) {
      alert("Speech synthesis not supported");
      return;
    }
    if (!window.speechSynthesis) { alert("Speech synthesis not available"); return; }
    try { if (window.speechSynthesis.speaking) window.speechSynthesis.cancel(); } catch (error) { console.error("Error canceling speech:", error); }
    const currentChapterData = ebook.chapters[currentChapter];
    const chapterText = currentChapterData?.content || "";
    const chapterChunks = extractTextChunksFromHTML(chapterText);
    if (chapterChunks.length === 0) { alert("No content to read"); return; }
    setSentences(chapterChunks);
    setCurrentChunkIndex(0);
    setVoiceProgress(0);
    setCurrentSpokenText(chapterChunks[0] || "");
    speakSentence(0);
  }, [ebook, currentChapter, speakSentence, isSpeechSupported]);

  const toggleVoicePlayback = useCallback(() => {
    if (!isSpeechSupported) { alert("Speech synthesis not supported"); return; }
    if (!window.speechSynthesis) { alert("Speech synthesis not available"); return; }
    try {
      if (isPlaying) {
        if (window.speechSynthesis.speaking) { window.speechSynthesis.pause(); setIsPlaying(false); setIsVoicePaused(true); }
      } else if (isVoicePaused) {
        window.speechSynthesis.resume(); setIsPlaying(true); setIsVoicePaused(false);
      } else {
        startVoicePlayback();
      }
    } catch (error) { console.error("Error toggling voice playback:", error); setIsPlaying(false); setIsVoicePaused(false); }
  }, [isPlaying, isVoicePaused, startVoicePlayback, isSpeechSupported]);

  const updateVoiceInstantly = useCallback(
    (newVoiceName: string) => {
      if (!isSpeechSupported || typeof window === "undefined" || !window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices();
      const newVoice = voices.find((v) => v.name === newVoiceName);
      if (!newVoice) { console.warn("Voice not found:", newVoiceName); return; }
      setSelectedVoice(newVoiceName);
      currentVoiceRef.current = newVoice;
      if (window.speechSynthesis.speaking) {
        const wasPlaying = isPlaying;
        const wasPaused = isVoicePaused;
        const currentIndex = currentChunkIndex;
        try { window.speechSynthesis.cancel(); } catch (error) { console.error("Error canceling speech:", error); }
        if (wasPlaying && !wasPaused) {
          setTimeout(() => { if (sentences.length > 0 && currentIndex < sentences.length) speakSentence(currentIndex); }, 100);
        }
      }
    },
    [isPlaying, isVoicePaused, currentChunkIndex, sentences, speakSentence, isSpeechSupported]
  );

  const stopVoice = useCallback(() => {
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (error) { console.error("Error stopping speech:", error); }
    setIsPlaying(false);
    setIsVoicePaused(false);
    setCurrentChunkIndex(0);
    setVoiceProgress(0);
    setCurrentSpokenText("");
    clearCurrentHighlight();
    speechRef.current = null;
  }, [clearCurrentHighlight]);

  const skipForward = useCallback(() => {
    stopVoice();
    if (ebook && currentChapter < ebook.chapters.length - 1) {
      setCurrentChapter((prev) => prev + 1);
      saveReadingPosition();
      if (isPlaying) setTimeout(() => startVoicePlayback(), 200);
    }
  }, [ebook, currentChapter, stopVoice, saveReadingPosition, isPlaying, startVoicePlayback]);

  const skipBackward = useCallback(() => {
    stopVoice();
    if (currentChapter > 0) {
      setCurrentChapter((prev) => prev - 1);
      saveReadingPosition();
      if (isPlaying) setTimeout(() => startVoicePlayback(), 200);
    }
  }, [currentChapter, stopVoice, saveReadingPosition, isPlaying, startVoicePlayback]);

  const handlePreviousChapter = useCallback(() => {
    stopVoice();
    if (currentChapter > 0) setCurrentChapter(currentChapter - 1);
    saveReadingPosition();
  }, [currentChapter, stopVoice, saveReadingPosition]);

  const handleNextChapter = useCallback(() => {
    stopVoice();
    if (ebook && currentChapter < ebook.chapters.length - 1) setCurrentChapter(currentChapter + 1);
    saveReadingPosition();
  }, [ebook, currentChapter, stopVoice, saveReadingPosition]);

  const increaseFontSize = () => setFontSize((prev) => Math.min(prev + 2, 24));
  const decreaseFontSize = () => setFontSize((prev) => Math.max(prev - 2, 12));
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); setIsFullscreen(true); }
    else { document.exitFullscreen(); setIsFullscreen(false); }
  };
  const handleSavePosition = () => saveReadingPosition(true);
  const jumpToLastPosition = () => {
    if (currentPosition && ebook && ebook.chapters.length > 0) {
      setCurrentChapter(currentPosition.chapter);
      contentRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // --- Dictionary & Bible Handlers ---
  const handleDictionaryLookup = async () => {
    if (!dictionaryWord.trim()) return;
    setDictionaryLoading(true);
    setDictionaryError("");
    setDictionaryResult(null);
    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(dictionaryWord)}`
      );
      if (!response.ok) {
        if (response.status === 404) throw new Error("Word not found");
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

  const handleBibleLookup = async () => {
    if (!bibleReference.trim()) return;
    setBibleLoading(true);
    setBibleError("");
    setBibleResult(null);
    try {
      const response = await fetch(`https://bible-api.com/${encodeURIComponent(bibleReference)}`);
      if (!response.ok) throw new Error("Verse not found");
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

  // Load voices (existing)
  useEffect(() => {
    if (!isSpeechSupported) return;
    const loadVoices = () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices.length > 0 && !voicesLoadedRef.current) {
            voicesLoadedRef.current = true;
            const englishVoices = voices.filter((v) => v.lang && v.lang.startsWith("en"));
            if (!selectedVoice) {
              const preferredVoice = englishVoices.find(
                (voice) =>
                  voice.name.includes("Natural") ||
                  voice.name.includes("Google") ||
                  voice.name.includes("Samantha") ||
                  voice.name.includes("Microsoft") ||
                  voice.name.includes("David") ||
                  voice.name.includes("Mark") ||
                  voice.name.includes("Daniel") ||
                  voice.name.includes("Karen") ||
                  voice.name.includes("Siri")
              );
              const voiceToUse = preferredVoice || englishVoices[0] || voices[0];
              if (voiceToUse) { setSelectedVoice(voiceToUse.name); currentVoiceRef.current = voiceToUse; }
            } else {
              const voice = voices.find((v) => v.name === selectedVoice);
              currentVoiceRef.current = voice || null;
            }
          }
        } catch (error) { console.error("Error loading voices:", error); }
      }
    };
    loadVoices();
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
        try { window.speechSynthesis.cancel(); } catch (error) { console.error("Error cleaning up speech synthesis:", error); }
      }
    };
  }, [selectedVoice, isSpeechSupported]);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (error) { console.error("Error cleaning up speech synthesis:", error); }
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
      clearCurrentHighlight();
    };
  }, [clearCurrentHighlight]);

  useEffect(() => {
    if (!contentRef.current || !ebook) return;
    const currentChapterData = ebook.chapters[currentChapter];
    if (!currentChapterData) return;
    let isMounted = true;
    const timeoutId = setTimeout(() => {
      if (!isMounted || !contentRef.current) return;
      try {
        const existingHighlights = contentRef.current.querySelectorAll('[data-highlight-id]:not(.current-speaking-chunk)');
        existingHighlights.forEach((el) => {
          if (el.parentNode && el.parentNode === contentRef.current) {
            try {
              const textNode = document.createTextNode(el.textContent || "");
              el.parentNode.replaceChild(textNode, el);
            } catch (e) { console.warn("Failed to remove highlight:", e); }
          }
        });
        highlights.forEach((highlight) => {
          if (highlight.position.chapter !== currentChapter) return;
          const walker = document.createTreeWalker(contentRef.current!, NodeFilter.SHOW_TEXT, null);
          let node: Node | null;
          while ((node = walker.nextNode()) !== null) {
            const text = node.textContent || "";
            const index = text.indexOf(highlight.text);
            if (index !== -1) {
              try {
                if (!node.parentNode || !document.body.contains(node)) continue;
                const range = document.createRange();
                range.setStart(node, index);
                range.setEnd(node, index + highlight.text.length);
                const wrapper = document.createElement("span");
                wrapper.setAttribute("data-highlight-id", highlight.id);
                wrapper.setAttribute("data-highlight-color", highlight.color);
                wrapper.className = "highlight-span";
                wrapper.style.cssText = `background-color: ${highlight.color}; padding: 2px 4px; border-radius: 4px; cursor: pointer; display: inline;`;
                range.surroundContents(wrapper);
                break;
              } catch (e) { console.warn("Failed to reapply highlight:", e); }
            }
          }
        });
      } catch (error) { console.error("Error applying highlights:", error); }
    }, 100);
    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      if (contentRef.current) {
        try {
          const partialHighlights = contentRef.current.querySelectorAll('[data-highlight-id]:not(.current-speaking-chunk)');
          partialHighlights.forEach((el) => {
            if (el.parentNode && el.parentNode === contentRef.current) {
              try {
                const textNode = document.createTextNode(el.textContent || "");
                el.parentNode.replaceChild(textNode, el);
              } catch (e: any) { }
            }
          });
        } catch (error) { console.log(error); }
      }
    };
  }, [currentChapter, highlights, ebook]);

  if (isLoadingBook || isLoadingProgress) return (
    <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
      <div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div><p className="text-white mt-4">Loading ebook...</p></div>
    </div>
  );
  if (bookError || !bookData?.success) return (
    <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
      <div className="text-center"><div className="text-red-400 mb-4 text-xl">Error loading ebook</div><p className="text-gray-400 mb-6">Please try again later</p><button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300"><ChevronLeft className="w-5 h-5" />Back to Library</button></div>
    </div>
  );
  if (!ebook || ebook.chapters.length === 0) return (
    <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
      <div className="text-center"><div className="text-gray-400 mb-4">No ebook content available</div><button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300"><ChevronLeft className="w-5 h-5" />Back to Library</button></div>
    </div>
  );

  const currentChapterData = ebook.chapters[currentChapter];

  return (
    <div className={`min-h-screen ${theme === "dark" ? "bg-[#1b2e39] text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* Sync Status Bar */}
      {user && (
        <div className={`sticky top-0 z-50 ${theme === "dark" ? "bg-[#1b2e39]/95" : "bg-gray-100/95"} backdrop-blur-xl border-b border-gray-700/50`}>
          <div className="max-w-7xl mx-auto px-4 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {isSyncing ? <div className="flex items-center gap-2 text-sm text-yellow-400"><div className="animate-spin rounded-full h-3 w-3 border-b-2 border-yellow-400"></div>Syncing...</div> : lastSyncTime ? <div className="flex items-center gap-2 text-sm text-green-400"><Check className="w-4 h-4" />Synced {formatTimeAgo(lastSyncTime)}</div> : <div className="text-sm text-gray-400">Not synced</div>}
                {hasPendingChanges && <div className="flex items-center gap-2 text-sm text-yellow-400"><AlertCircle className="w-4 h-4" />{offlineQueue.length} pending changes</div>}
              </div>
              <div className="flex items-center gap-2">
                {syncError && <div className="text-sm text-red-400">{syncError}</div>}
                {hasPendingChanges && <button onClick={syncAllData} className="flex items-center gap-1 text-sm text-yellow-400 hover:text-yellow-300"><RefreshCw className="w-4 h-4" />Sync Now</button>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <nav className={`sticky ${user ? "top-8" : "top-0"} z-40 ${theme === "dark" ? "bg-[#1b2e39]/95 border-gray-700/50" : "bg-white/95 border-gray-200"} backdrop-blur-xl border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className={`p-2 rounded-full transition-colors ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}><ChevronLeft className="w-5 h-5" /></button>
              <div className="hidden sm:block"><h1 className="font-bold text-sm truncate max-w-xs">{ebook.title}</h1><p className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>by {ebook.author}</p></div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={jumpToLastPosition} disabled={!currentPosition} className={`p-2 rounded-full transition-all ${!currentPosition ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Jump to Last Position"><Target className="w-5 h-5" /></button>
              <button onClick={handleSavePosition} className={`p-2 rounded-full ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Save Current Position"><Bookmark className="w-5 h-5" /></button>
              <button onClick={() => setShowHighlights(!showHighlights)} className={`p-2 rounded-full relative ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Highlights"><Highlighter className="w-5 h-5" />{highlights.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 text-[10px] rounded-full flex items-center justify-center">{highlights.length}</span>}</button>
              {user && <button onClick={syncAllData} className={`p-2 rounded-full ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Sync with Cloud"><RefreshCw className={`w-5 h-5 ${hasPendingChanges ? "text-yellow-400" : ""}`} /></button>}
              <button onClick={toggleVoicePlayback} disabled={!isSpeechSupported} className={`p-2 rounded-full transition-all ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title={!isSpeechSupported ? "Speech synthesis not supported" : isVoicePaused ? "Resume Narration" : isPlaying ? "Pause Narration" : "Start Narration"}>{isVoicePaused ? <Play className="w-5 h-5" /> : isPlaying ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</button>
              <button onClick={() => setShowDictionaryBible(true)} className={`p-2 rounded-full ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Dictionary & Bible"><Languages className="w-5 h-5" /></button>
              <button onClick={() => setShowTableOfContents(!showTableOfContents)} className={`p-2 rounded-full ${theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`} title="Table of Contents"><Menu className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      </nav>

      {/* AI Voice Controls Bar */}
      <div className={`sticky ${user ? "top-24" : "top-16"} z-40 ${theme === "dark" ? "bg-[#13242e]/95" : "bg-gray-100/95"} backdrop-blur-xl border-b border-gray-700/50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between py-2 gap-2">
            <div className="flex items-center gap-2 flex-wrap flex-1">
              <button onClick={skipBackward} className="p-2 hover:bg-white/10 rounded-full" disabled={currentChapter === 0 || !isSpeechSupported}><SkipBack className="w-4 h-4" /></button>
              <button onClick={toggleVoicePlayback} disabled={!isSpeechSupported} className={`p-2 rounded-full ${!isSpeechSupported ? "opacity-50 cursor-not-allowed bg-gray-600" : isPlaying || isVoicePaused ? "bg-yellow-500 hover:bg-yellow-400 text-gray-900" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>{isPlaying ? <Pause className="w-5 h-5" /> : isVoicePaused ? <Play className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
              <button onClick={skipForward} className="p-2 hover:bg-white/10 rounded-full" disabled={(ebook && currentChapter === ebook.chapters.length - 1) || !isSpeechSupported}><SkipForward className="w-4 h-4" /></button>
              <button onClick={stopVoice} disabled={!isSpeechSupported} className={`p-2 hover:bg-white/10 rounded-full ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : ""}`}><RotateCcw className="w-4 h-4" /></button>
              <div className="hidden md:flex items-center gap-2 flex-1 max-w-xs"><div className="flex-1"><div className="text-xs mb-1 flex items-center gap-2">{isPlaying ? <><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div><span>{currentChunkIndex + 1} / {sentences.length}</span></> : isVoicePaused ? <><div className="w-2 h-2 bg-yellow-500 rounded-full"></div><span>Paused</span></> : <span>Ready</span>}</div><div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${voiceProgress}%` }} /></div></div></div>
              <div className="hidden lg:flex items-center gap-2"><span className="text-sm">Speed:</span><select value={voiceSpeed} onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))} disabled={!isSpeechSupported} className={`text-sm px-2 py-1 rounded-full ${theme === "dark" ? "bg-gray-700" : "bg-white border"} ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : ""}`}><option value="0.5">0.5x</option><option value="0.75">0.75x</option><option value="1">Normal</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option><option value="2">2x</option></select></div>
              <div className="hidden md:flex items-center gap-2"><span className="text-sm">Voice:</span><select id="voice-select" value={selectedVoice} onChange={(e) => updateVoiceInstantly(e.target.value)} disabled={!isSpeechSupported} className={`text-sm px-2 py-1 rounded-full ${theme === "dark" ? "bg-gray-700" : "bg-white border"} ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : ""}`}><option value="">Default Voice</option>{isSpeechSupported && typeof window !== "undefined" && window.speechSynthesis?.getVoices().map((voice) => <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>)}</select></div>
              <button onClick={() => setShowVoiceSettingsModal(true)} disabled={!isSpeechSupported} className={`md:hidden p-2 hover:bg-white/10 rounded-full flex items-center gap-1 ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : ""}`} title="Voice Settings"><Settings className="w-4 h-4" /><span className="text-xs">Voice</span></button>
            </div>
            <div className="flex items-center gap-2">
              {(isPlaying || isVoicePaused) && <button onClick={pauseVoiceForHighlighting} className="p-2 hover:bg-white/10 rounded-full" title="Pause for Highlighting"><Highlighter className="w-4 h-4 text-yellow-400" /></button>}
              <button onClick={() => setShowReadingHistory(!showReadingHistory)} className="p-2 hover:bg-white/10 rounded-full" title="Reading History"><Clock className="w-4 h-4" /></button>
              <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full hidden lg:flex">{isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
            </div>
          </div>
        </div>
      </div>

      {/* Reading History Modal */}
      {showReadingHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowReadingHistory(false)} />
          <div className={`relative ${theme === "dark" ? "bg-[#13242e]" : "bg-white"} rounded-2xl p-4 max-w-2xl w-full max-h-[80vh] overflow-y-auto`}>
            <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-bold flex items-center gap-2">Reading History{user && <span className="text-[10px] px-2 py-1 bg-green-500/20 text-green-400 rounded-full">Cloud Synced</span>}</h2><button onClick={() => setShowReadingHistory(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button></div>
            <div className="space-y-4 mb-6"><div className="flex items-center justify-between p-4 bg-white/5 rounded-xl"><div><span className="font-medium">Auto-save</span><p className="text-sm opacity-70">{user ? "Save reading position to cloud every" : "Save reading position locally every"} {saveInterval} seconds</p></div><div className="flex items-center gap-2"><button onClick={() => setAutoSaveEnabled(!autoSaveEnabled)} className={`p-2 rounded-full ${autoSaveEnabled ? "bg-yellow-500 text-gray-900" : "bg-gray-700"}`}>{autoSaveEnabled ? <Check className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}</button><select value={saveInterval} onChange={(e) => setSaveInterval(parseInt(e.target.value))} className="px-3 py-1 bg-gray-800 border border-gray-600 rounded-full"><option value="15">15s</option><option value="30">30s</option><option value="60">1m</option><option value="300">5m</option></select></div></div></div>
            {readingPositions.length === 0 ? (<div className="text-center py-8"><Clock className="w-12 h-12 mx-auto mb-4 opacity-50" /><p>No reading history yet</p></div>) : (<div className="space-y-3">{readingPositions.slice().reverse().map((position, index) => (<div key={index} className={`p-4 rounded-xl border ${theme === "dark" ? "border-gray-700" : "border-gray-200"} hover:border-yellow-500/50 transition-colors cursor-pointer`} onClick={() => { setCurrentChapter(position.chapter); setCurrentPosition(position); setShowReadingHistory(false); }}><div className="flex flex-wrap justify-between gap-2"><div className="font-medium">Chapter {position.chapter + 1}: {ebook.chapters[position.chapter]?.title || "Unknown"}</div><div className="text-sm opacity-70">{new Date(position.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div></div><div className="text-sm opacity-70">{new Date(position.timestamp).toLocaleDateString()} • {position.totalProgress.toFixed(1)}% complete</div>{currentPosition?.timestamp === position.timestamp && <div className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full"><Check className="w-3 h-3" />Current Position</div>}</div>))}</div>)}
            <div className="mt-6 pt-6 border-t border-gray-700 flex flex-wrap gap-3"><button onClick={() => { setReadingPositions([]); localStorage.removeItem(`reading_positions_${id}`); if (user) deleteReadingProgress(id || ""); }} className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-full">Clear All History</button>{user && offlineQueue.length > 0 && <button onClick={syncAllData} className="px-4 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-full">Sync {offlineQueue.length} Pending Changes</button>}</div>
          </div>
        </div>
      )}

      {/* Dictionary & Bible Modal */}
      {showDictionaryBible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDictionaryBible(false)} />
          <div className={`relative ${theme === "dark" ? "bg-[#13242e]" : "bg-white"} rounded-2xl p-4 max-w-2xl w-full max-h-[85vh] overflow-y-auto`}>
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-inherit pb-2">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Languages className="w-5 h-5" /> Dictionary & Bible
              </h2>
              <button onClick={() => setShowDictionaryBible(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-700 mb-4">
              <button
                onClick={() => setDictBibleActiveTab("dictionary")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  dictBibleActiveTab === "dictionary"
                    ? "text-yellow-500 border-b-2 border-yellow-500"
                    : "text-gray-400 hover:text-gray-300"
                }`}
              >
                <Languages className="w-4 h-4 inline mr-2" /> Dictionary
              </button>
              <button
                onClick={() => setDictBibleActiveTab("bible")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  dictBibleActiveTab === "bible"
                    ? "text-yellow-500 border-b-2 border-yellow-500"
                    : "text-gray-400 hover:text-gray-300"
                }`}
              >
                <SquareMousePointer className="w-4 h-4 inline mr-2" /> Bible
              </button>
            </div>

            {/* Dictionary Tab */}
            {dictBibleActiveTab === "dictionary" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={dictionaryWord}
                    onChange={(e) => setDictionaryWord(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleDictionaryLookup()}
                    placeholder="Enter a word (e.g., 'resilience')"
                    className={`flex-1 px-4 py-2 rounded-full border focus:outline-none focus:border-yellow-500 ${
                      theme === "dark"
                        ? "bg-[#1b2e39] border-gray-600 text-white"
                        : "bg-gray-100 border-gray-300 text-gray-900"
                    }`}
                  />
                  <button
                    onClick={handleDictionaryLookup}
                    disabled={dictionaryLoading || !dictionaryWord.trim()}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full font-medium transition-colors disabled:opacity-50"
                  >
                    {dictionaryLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Lookup"}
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
                      <h3 className="text-lg font-semibold text-yellow-500">{dictionaryResult.word}</h3>
                      {dictionaryResult.phonetic && <p className="text-sm text-gray-400">{dictionaryResult.phonetic}</p>}
                    </div>
                    {dictionaryResult.meanings.slice(0, 3).map((meaning, idx) => (
                      <div key={idx} className="space-y-2">
                        <h4 className="font-medium text-gray-300">{meaning.partOfSpeech}</h4>
                        <ul className="space-y-2">
                          {meaning.definitions.slice(0, 2).map((def, defIdx) => (
                            <li key={defIdx} className="text-sm text-gray-400">
                              <span className="text-gray-300">{def.definition}</span>
                              {def.example && (
                                <p className="text-xs text-gray-500 mt-1 italic">"{def.example}"</p>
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

            {/* Bible Tab */}
            {dictBibleActiveTab === "bible" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={bibleReference}
                    onChange={(e) => setBibleReference(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleBibleLookup()}
                    placeholder="e.g., John 3:16, Psalm 23, Genesis 1:1"
                    className={`flex-1 px-4 py-2 rounded-full border focus:outline-none focus:border-yellow-500 ${
                      theme === "dark"
                        ? "bg-[#1b2e39] border-gray-600 text-white"
                        : "bg-gray-100 border-gray-300 text-gray-900"
                    }`}
                  />
                  <button
                    onClick={handleBibleLookup}
                    disabled={bibleLoading || !bibleReference.trim()}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full font-medium transition-colors disabled:opacity-50"
                  >
                    {bibleLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Search"}
                  </button>
                </div>

                {bibleError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                    {bibleError}
                  </div>
                )}

                {bibleResult && (
                  <div className="p-4 bg-[#1b2e39] rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-yellow-500">{bibleResult.reference}</h3>
                      {bibleResult.translation && (
                        <span className="text-xs text-gray-500">{bibleResult.translation}</span>
                      )}
                    </div>
                    <p className="text-gray-300 leading-relaxed">{bibleResult.text}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row">
        {/* Left Sidebar - Table of Contents */}
        {showTableOfContents && (
          <div className={`fixed lg:static inset-y-0 left-0 z-40 w-64 ${theme === "dark" ? "bg-[#13242e] border-gray-700" : "bg-white border-gray-200"} border-r lg:sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto`}>
            <div className="h-full flex flex-col">
              <div className="p-4 border-b sticky top-0 bg-inherit z-10"><div className="flex items-center justify-between"><h2 className="font-bold">Table of Contents</h2><button onClick={() => setShowTableOfContents(false)} className="p-1 rounded-full hover:bg-white/10 lg:hidden"><X className="w-5 h-5" /></button></div></div>
              <div className="flex-1 overflow-y-auto p-4"><nav className="space-y-1">{ebook.chapters.map((chapter, index) => (<button key={chapter.id} onClick={() => { setCurrentChapter(index); setShowTableOfContents(false); }} className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${currentChapter === index ? theme === "dark" ? "bg-yellow-500/20 text-yellow-400" : "bg-yellow-100 text-yellow-700" : theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}><div className="font-medium">{chapter.title}</div><div className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>{chapter.duration} • {chapter.freePreview ? "Free Preview" : "Full Chapter"}</div></button>))}</nav></div>
              <div className="p-4 border-t sticky bottom-0 bg-inherit"><h3 className="font-bold mb-3">Reading Settings</h3><div className="space-y-4"><div><div className="flex items-center justify-between mb-2"><span className="text-sm">Font Size</span><div className="flex items-center gap-2"><button onClick={decreaseFontSize} className="p-1 hover:bg-white/10 rounded-full"><ZoomOut className="w-4 h-4" /></button><span className="text-sm">{fontSize}px</span><button onClick={increaseFontSize} className="p-1 hover:bg-white/10 rounded-full"><ZoomIn className="w-4 h-4" /></button></div></div></div><div className="flex items-center justify-between"><span className="text-sm">Theme</span><button onClick={toggleTheme} className={`p-2 rounded-full shadow-lg ${theme === "dark" ? "bg-gray-700" : "bg-gray-200"}`}>{theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}</button></div></div></div>
            </div>
          </div>
        )}

        {/* Right Sidebar - Highlights */}
        {showHighlights && (
          <div className={`fixed lg:static inset-y-0 right-0 z-40 w-80 ${theme === "dark" ? "bg-[#13242e] border-gray-700" : "bg-white border-gray-200"} border-l lg:sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto`}>
            <div className="h-full flex flex-col">
              <div className="p-4 border-b sticky top-0 bg-inherit z-10"><div className="flex items-center justify-between"><h2 className="font-bold flex items-center gap-2"><Highlighter className="w-5 h-5 hidden lg:flex" />Highlights ({highlights.length})</h2><div className="flex items-center gap-2">{highlights.length > 0 && <button onClick={() => { setIsSelectionMode(!isSelectionMode); setSelectedHighlights([]); }} className={`px-2 py-1 text-xs rounded-full transition-colors ${isSelectionMode ? "bg-yellow-500 text-gray-900" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>{isSelectionMode ? "Cancel" : "Select"}</button>}{highlights.length > 0 && user && <button onClick={clearAllHighlightsForBook} disabled={isClearingAll} className="px-2 py-1 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-full">{isClearingAll ? "Clearing..." : "Clear All"}</button>}<button onClick={() => setShowHighlights(false)} className="p-1 rounded-full hover:bg-white/10 lg:hidden"><X className="w-5 h-5" /></button></div></div>
                {isSelectionMode && highlights.length > 0 && <div className="flex items-center justify-between mt-3 pt-3 border-t"><button onClick={selectAllHighlights} className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded-full">{selectedHighlights.length === highlights.length ? "Deselect All" : "Select All"}</button><div className="flex items-center gap-2"><span className="text-xs">{selectedHighlights.length} selected</span><button onClick={() => removeMultipleHighlights(selectedHighlights)} disabled={selectedHighlights.length === 0 || isDeletingMultiple} className={`px-3 py-1 text-xs rounded-full transition-colors ${selectedHighlights.length === 0 || isDeletingMultiple ? "opacity-50 cursor-not-allowed" : "bg-red-500/20 hover:bg-red-500/30 text-red-400"}`}>{isDeletingMultiple ? "Deleting..." : "Delete"}</button></div></div>}
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {highlights.length === 0 ? (<div className="text-center py-12"><Highlighter className="w-12 h-12 mx-auto mb-4 text-gray-500" /><p className="text-gray-400">No highlights yet. Select text to highlight.</p></div>) : (<div className="space-y-4">{highlights.map((highlight) => (<div key={highlight.id} className={`p-4 rounded-xl border ${isSelectionMode && selectedHighlights.includes(highlight.id) ? "border-yellow-500 bg-yellow-500/10" : theme === "dark" ? "border-gray-700" : "border-gray-200"}`} style={{ borderLeftColor: highlight.color, borderLeftWidth: "4px" }}>{editingHighlightId === highlight.id ? (<div className="space-y-3"><textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="w-full px-3 py-2 bg-white/5 border border-gray-600 rounded-xl text-white" rows={3} /><div className="flex gap-2 mb-3">{highlightColors.map((color) => (<button key={color.name} onClick={() => setEditColor(color.value)} className={`w-6 h-6 rounded-full border-2 ${editColor === color.value ? "border-white" : "border-transparent"}`} style={{ backgroundColor: color.value }} title={color.name} />))}</div><div className="flex gap-2"><button onClick={saveEditedHighlight} className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-gray-900 rounded-full shadow-lg flex-1">Save</button><button onClick={cancelEditing} className="px-3 py-1.5 border border-gray-600 hover:border-gray-500 rounded-full flex-1">Cancel</button></div></div>) : (<><div className="flex justify-between items-start mb-2"><div className="flex items-center gap-2">{isSelectionMode && <input type="checkbox" checked={selectedHighlights.includes(highlight.id)} onChange={() => toggleHighlightSelection(highlight.id)} className="w-4 h-4 rounded border-gray-600 bg-transparent" />}<div className="w-4 h-4 rounded-full" style={{ backgroundColor: highlight.color }} /><span className="text-xs opacity-70">{new Date(highlight.createdAt).toLocaleDateString()}</span></div>{!isSelectionMode && <button onClick={() => startEditingHighlight(highlight)} className="p-1 hover:bg-white/10 rounded-full" title="Edit Highlight"><Edit className="w-3 h-3" /></button>}</div><p className="mb-2 italic">"{highlight.text}"</p>{highlight.note && <div className="mt-2 p-2 rounded bg-gray-700/50"><p className="text-sm">{highlight.note}</p></div>}<div className="mt-2 text-xs opacity-70">Chapter {highlight.position.chapter + 1}</div></>)}</div>))}</div>)}
              </div>
              <div className="p-4 border-t sticky bottom-0 bg-inherit"><h3 className="font-bold mb-3">Highlight Color</h3><div className="flex gap-2">{highlightColors.map((color) => (<button key={color.name} onClick={() => setHighlightColor(color.value)} className={`w-8 h-8 rounded-full border-2 ${highlightColor === color.value ? "border-white ring-2 ring-offset-2 ring-offset-gray-800" : "border-transparent"}`} style={{ backgroundColor: color.value }} title={color.name} />))}</div></div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${showTableOfContents ? "lg:ml-64" : ""} ${showHighlights ? "lg:mr-80" : ""}`}>
          <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
            <div className="mb-8 text-center"><h1 className="text-3xl font-bold mb-2">{currentChapterData.title}</h1><div className="flex flex-wrap items-center justify-center gap-2 text-sm text-gray-500"><span>Chapter {currentChapter + 1} of {ebook.chapters.length}</span><span>•</span><span>{currentChapterData.duration || "Approx. 10 min read"}</span>{currentChapterData.freePreview && <><span>•</span><span className="text-green-400">Free Preview</span></>}</div></div>
            <div className="mb-8"><div className="flex justify-between text-sm mb-2"><div>{currentPosition ? <span>Last saved: {new Date(currentPosition.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span> : <span>Reading progress not saved yet</span>}</div><div>{ebook.chapters.length > 0 ? `${(((currentChapter + 1) / ebook.chapters.length) * 100).toFixed(0)}% complete` : "0% complete"}</div></div><div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-yellow-500" style={{ width: ebook.chapters.length > 0 ? `${((currentChapter + 1) / ebook.chapters.length) * 100}%` : "0%" }} /></div></div>
            {isHighlighting && selectedText && <div className="mb-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 flex flex-col sm:flex-row items-center justify-between gap-4"><div className="flex-1"><span className="font-medium">Selected:</span><span className="ml-2 text-gray-300 italic">"{selectedText.substring(0, 100)}..."</span></div><div className="flex items-center gap-2 w-full sm:w-auto"><button onClick={handleHighlight} className="flex-1 sm:flex-none px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full flex items-center justify-center gap-2"><Highlighter className="w-4 h-4" />Highlight</button><button onClick={() => { setSelectedText(""); setIsHighlighting(false); }} className="flex-1 sm:flex-none px-4 py-2 border border-gray-600 hover:border-gray-500 rounded-full">Cancel</button></div></div>}
            {showNoteInput && <div className="mb-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50"><h3 className="font-bold mb-2">Add a Note</h3><textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} className="w-full px-3 py-2 bg-white/5 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 mb-3" placeholder="Add your thoughts about this highlight..." rows={3} /><div className="flex justify-end gap-2"><button onClick={() => setShowNoteInput(false)} className="px-4 py-2 border border-gray-600 hover:border-gray-500 rounded-full">Cancel</button><button onClick={() => saveNote(highlights[highlights.length - 1]?.id || "")} className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full">Save Note</button></div></div>}
            <style>{`.chapter-content { color: ${theme === "dark" ? "#e5e7eb" : "#1f2937"} !important; line-height: 1.8 !important; font-size: ${fontSize}px !important; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important; word-wrap: break-word !important; overflow-wrap: break-word !important; } .chapter-content p { margin-bottom: 1.25rem !important; } .chapter-content ol { list-style-type: decimal !important; padding-left: 2rem !important; } .chapter-content ul { list-style-type: disc !important; padding-left: 2rem !important; } .chapter-content li { margin-bottom: 0.5rem !important; } .chapter-content h1 { font-size: 2.25rem !important; font-weight: 700 !important; } .chapter-content h2 { font-size: 1.875rem !important; font-weight: 700 !important; } .chapter-content h3 { font-size: 1.5rem !important; font-weight: 600 !important; } .chapter-content blockquote { border-left: 4px solid ${theme === "dark" ? "#fbbf24" : "#f59e0b"} !important; padding-left: 1.5rem !important; margin: 1.5rem 0 !important; font-style: italic !important; } .current-speaking-chunk { animation: pulse-highlight 1.5s ease-in-out infinite alternate !important; background-color: rgba(251, 191, 36, 0.4) !important; border: 2px solid rgba(245, 158, 11, 0.6) !important; border-radius: 4px !important; padding: 2px 4px !important; display: inline-block !important; } @keyframes pulse-highlight { 0% { background-color: rgba(251, 191, 36, 0.3); } 100% { background-color: rgba(251, 191, 36, 0.5); } } @media (max-width: 640px) { .chapter-content { font-size: ${Math.max(fontSize - 1, 14)}px !important; } .chapter-content h1 { font-size: 1.875rem !important; } .chapter-content h2 { font-size: 1.5rem !important; } .chapter-content h3 { font-size: 1.25rem !important; } .chapter-content ol, .chapter-content ul { padding-left: 1.5rem !important; } }`}</style>
            <div ref={contentRef} className="prose prose-lg max-w-none select-text cursor-text prose-invert" style={{ fontSize: `${fontSize}px`, lineHeight: "1.8" }} onScroll={saveReadingPosition}><div className="chapter-content" dangerouslySetInnerHTML={{ __html: currentChapterData.content.replace(/<ol>/g, '<ol style="list-style-type: decimal !important; padding-left: 2rem !important;">').replace(/<ul>/g, '<ul style="list-style-type: disc !important; padding-left: 2rem !important;">').replace(/<li>/g, '<li style="display: list-item !important; margin-bottom: 0.5rem !important;">') }} /></div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-12 pt-8 border-t border-gray-700"><button onClick={handlePreviousChapter} disabled={currentChapter === 0} className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-full transition-colors ${currentChapter === 0 ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}><ChevronLeft className="w-5 h-5" />Previous Chapter</button><div className="flex items-center gap-4 order-first sm:order-none"><button onClick={handleSavePosition} className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full shadow-md flex items-center justify-center gap-2"><Bookmark className="w-4 h-4" />Save Position</button><div className="text-sm text-gray-500 whitespace-nowrap">{currentChapter + 1} / {ebook.chapters.length}</div></div><button onClick={handleNextChapter} disabled={currentChapter === ebook.chapters.length - 1} className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-full transition-colors ${currentChapter === ebook.chapters.length - 1 ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "hover:bg-white/10" : "hover:bg-gray-100"}`}>Next Chapter<ChevronRight className="w-5 h-5" /></button></div>
          </div>
        </main>
      </div>

      {(showTableOfContents || showHighlights || showReadingHistory) && <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden" onClick={() => { setShowTableOfContents(false); setShowHighlights(false); setShowReadingHistory(false); }} />}

      {/* Voice Settings Modal for smaller screens */}
      {showVoiceSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:hidden">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowVoiceSettingsModal(false)} />
          <div className={`relative ${theme === "dark" ? "bg-[#13242e]" : "bg-white"} rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-bold flex items-center gap-2"><Volume2 className="w-5 h-5" />Voice Settings</h2><button onClick={() => setShowVoiceSettingsModal(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button></div>
            <div className="space-y-6">
              <div><label className="block text-sm font-medium mb-2">Select Voice</label><select value={selectedVoice} onChange={(e) => updateVoiceInstantly(e.target.value)} disabled={!isSpeechSupported} className={`w-full px-3 py-2 rounded-full ${theme === "dark" ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"} border focus:ring-2 focus:ring-yellow-500`}><option value="">Default System Voice</option>{isSpeechSupported && typeof window !== "undefined" && window.speechSynthesis?.getVoices().map((voice) => <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>)}</select><p className="text-xs text-gray-500 mt-1">{isSpeechSupported ? "Choose a voice for text-to-speech narration" : "Speech synthesis not supported"}</p></div>
              <div><label className="block text-sm font-medium mb-2">Speaking Speed: {voiceSpeed}x</label><div className="flex items-center gap-4"><span className="text-sm text-gray-500">0.5x</span><input type="range" min="0.5" max="2" step="0.1" value={voiceSpeed} onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))} disabled={!isSpeechSupported} className="flex-1 h-2 bg-gray-700 rounded-full appearance-none" style={{ background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${((voiceSpeed - 0.5) / 1.5) * 100}%, #374151 ${((voiceSpeed - 0.5) / 1.5) * 100}%, #374151 100%)` }} /><span className="text-sm text-gray-500">2x</span></div><div className="flex justify-between text-xs text-gray-500 mt-1"><span>Slow</span><span>Normal</span><span>Fast</span></div></div>
              <div><label className="block text-sm font-medium mb-2">Volume: {Math.round(voiceVolume * 100)}%</label><div className="flex items-center gap-4"><Volume2 className="w-4 h-4 text-gray-500" /><input type="range" min="0" max="1" step="0.1" value={voiceVolume} onChange={(e) => setVoiceVolume(parseFloat(e.target.value))} disabled={!isSpeechSupported} className="flex-1 h-2 bg-gray-700 rounded-full" style={{ background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${voiceVolume * 100}%, #374151 ${voiceVolume * 100}%, #374151 100%)` }} /><Volume2 className="w-4 h-4 text-gray-500" /></div></div>
              <div className="pt-4 border-t border-gray-700"><h3 className="text-sm font-medium mb-3">Preview</h3><div className="p-4 bg-gray-700/50 rounded-lg"><p className="text-sm italic mb-3">{currentSpokenText || (isSpeechSupported ? "Select text or start narration to preview" : "Speech synthesis not available")}</p><div className="flex items-center justify-between"><div className="flex items-center gap-2">{isPlaying ? <><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div><span className="text-xs">Playing</span></> : isVoicePaused ? <><div className="w-2 h-2 bg-yellow-500 rounded-full"></div><span className="text-xs">Paused</span></> : <span className="text-xs">Ready</span>}</div><div className="text-xs text-gray-500">{sentences.length > 0 && `${currentChunkIndex + 1} / ${sentences.length}`}</div></div></div></div>
              <div className="flex items-center justify-center gap-4 pt-4"><button onClick={() => { setShowVoiceSettingsModal(false); skipBackward(); }} disabled={currentChapter === 0 || !isSpeechSupported} className={`p-3 rounded-full ${currentChapter === 0 || !isSpeechSupported ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}><SkipBack className="w-5 h-5" /></button><button onClick={toggleVoicePlayback} disabled={!isSpeechSupported} className={`p-4 rounded-full ${!isSpeechSupported ? "opacity-50 cursor-not-allowed bg-gray-600" : isPlaying || isVoicePaused ? "bg-yellow-500 hover:bg-yellow-400 text-gray-900" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>{isPlaying ? <Pause className="w-6 h-6" /> : isVoicePaused ? <Play className="w-6 h-6" /> : <Play className="w-6 h-6" />}</button><button onClick={() => { setShowVoiceSettingsModal(false); stopVoice(); }} disabled={!isSpeechSupported} className={`p-3 rounded-full ${!isSpeechSupported ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}><RotateCcw className="w-5 h-5" /></button><button onClick={() => { setShowVoiceSettingsModal(false); skipForward(); }} disabled={(ebook && currentChapter === ebook.chapters.length - 1) || !isSpeechSupported} className={`p-3 rounded-full ${(ebook && currentChapter === ebook.chapters.length - 1) || !isSpeechSupported ? "opacity-50 cursor-not-allowed" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}><SkipForward className="w-5 h-5" /></button></div>
            </div>
            <div className="mt-8 pt-6 border-t border-gray-700"><button onClick={() => setShowVoiceSettingsModal(false)} className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-semibold rounded-full transition-colors">Done</button></div>
          </div>
        </div>
      )}

      {/* Additional global styles for highlights */}
      <style>{`.highlight-span { transition: background-color 0.2s ease; cursor: pointer; } .highlight-span:hover { filter: brightness(1.1); } .prose :global(.highlight-span) { background-color: var(--highlight-color, #fef3c7); padding: 2px 0; border-radius: 3px; cursor: pointer; } .current-speaking-chunk { animation: pulse-highlight 1.5s ease-in-out infinite alternate; background-color: rgba(255, 235, 59, 0.4) !important; border: 2px solid rgba(255, 193, 7, 0.6) !important; border-radius: 4px !important; padding: 2px 0 !important; display: inline-block; } @keyframes pulse-highlight { 0% { background-color: rgba(255, 235, 59, 0.3); } 100% { background-color: rgba(255, 235, 59, 0.5); } }`}</style>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}