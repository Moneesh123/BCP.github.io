import React, { useEffect } from 'react';

const PerformanceMonitor = () => {
  useEffect(() => {
    // Monitor page load performance
    const measurePageLoad = () => {
      if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        const loadTime = timing.loadEventEnd - timing.navigationStart;
        const domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
        
        console.log('Page Load Performance:', {
          totalLoadTime: `${loadTime}ms`,
          domContentLoaded: `${domContentLoaded}ms`,
          url: window.location.href
        });
      }
    };

    // Monitor component render performance
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'measure') {
          console.log('Performance Measure:', entry.name, `${entry.duration}ms`);
        }
      });
    });

    try {
      observer.observe({ entryTypes: ['measure'] });
    } catch (e) {
      console.log('Performance Observer not supported');
    }

    // Measure page load
    if (document.readyState === 'complete') {
      measurePageLoad();
    } else {
      window.addEventListener('load', measurePageLoad);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('load', measurePageLoad);
    };
  }, []);

  return null; // This component doesn't render anything
};

export default PerformanceMonitor;





