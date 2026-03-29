import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    TradingView: any;
  }
}

const StockChart: React.FC = () => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let script = document.getElementById('tradingview-widget-script') as HTMLScriptElement;

    if (!script) {
        script = document.createElement("script");
        script.id = 'tradingview-widget-script';
        script.src = "https://s3.tradingview.com/tv.js";
        script.async = true;
        document.head.appendChild(script);
    }

    const initWidget = () => {
        if (window.TradingView && container.current) {
             new window.TradingView.widget({
              "width": "100%",
              "height": 500,
              "symbol": "NASDAQ:AAPL",
              "interval": "D",
              "timezone": "Etc/UTC",
              "theme": "dark",
              "style": "1",
              "locale": "en",
              "toolbar_bg": "#f1f3f6",
              "enable_publishing": false,
              "allow_symbol_change": true,
              "container_id": "tradingview_widget"
            });
        }
    };

    script.addEventListener('load', initWidget);

    // If already loaded (e.g. navigation back to page)
    if (window.TradingView) {
        initWidget();
    }

    return () => {
        if(container.current) {
            container.current.innerHTML = '<div id="tradingview_widget"></div>';
        }
        script.removeEventListener('load', initWidget);
    }
  }, []);

  return (
    <div className="tradingview-widget-container" ref={container}>
      <div id="tradingview_widget"></div>
    </div>
  );
};

export default StockChart;
