import { useState, useEffect } from 'react';

export const useDisclaimerPopup = (storageKey: string) => {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Check if user has already seen the disclaimer
    const hasSeenDisclaimer = localStorage.getItem(storageKey);
    
    if (!hasSeenDisclaimer) {
      // Show popup after a short delay for better UX
      const timer = setTimeout(() => {
        setShowPopup(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [storageKey]);

  const closePopup = () => {
    setShowPopup(false);
    // Mark as seen in localStorage
    localStorage.setItem(storageKey, 'true');
  };

  return {
    showPopup,
    closePopup
  };
};