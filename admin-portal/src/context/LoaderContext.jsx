import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeLoader, startLoader, stopLoader } from '../api';

const LoaderContext = createContext();

export function LoaderProvider({ children }) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading transcendental records...');

  useEffect(() => {
    // Subscribe to axios interceptor events
    const unsubscribe = subscribeLoader((loading, message) => {
      setIsLoading(loading);
      if (message) {
        setLoadingMessage(message);
      }
    });

    return () => unsubscribe();
  }, []);

  const showLoader = (message = 'Processing request...') => {
    startLoader(message);
  };

  const hideLoader = () => {
    stopLoader();
  };

  return (
    <LoaderContext.Provider value={{ isLoading, loadingMessage, showLoader, hideLoader }}>
      {children}
    </LoaderContext.Provider>
  );
}

export const useLoader = () => useContext(LoaderContext);
