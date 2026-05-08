import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  // Get the current URL pathname from the router.
  const { pathname } = useLocation();

  useEffect(() => {
    // This effect runs every time the pathname changes.
    // It smoothly scrolls the window to the top (0,0).
    window.scrollTo(0, 0);
  }, [pathname]);

  // This component doesn't render any UI, it's just for a side effect.
  return null;
};

export default ScrollToTop;
