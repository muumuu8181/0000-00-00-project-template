import { getAllProducts, updatePrice, addProduct, getProductByUrl, removeProduct } from '../storage/db';
import { extractPriceFromText } from '../utils/parser';
import { MessagePayload } from '../types';

const ALARM_NAME = 'check-prices';
const ICON_DATA_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

// Set up alarm (every 60 minutes)
chrome.alarms.create(ALARM_NAME, { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    const products = await getAllProducts();
    for (const product of products) {
      try {
        const response = await fetch(product.url);
        if (!response.ok) continue;

        const html = await response.text();
        const priceData = extractPriceFromText(html);

        if (priceData && priceData.amount > 0) {
           // Check for drop before update (to compare with previous price)
           if (product.threshold && priceData.amount <= product.threshold && priceData.amount < product.currentPrice) {
             chrome.notifications.create({
               type: 'basic',
               iconUrl: ICON_DATA_URI,
               title: 'Price Drop Alert!',
               message: `${product.title} has dropped to ${priceData.amount} ${priceData.currency}!`,
               priority: 2
             });
           }

           await updatePrice(product.id, priceData.amount, priceData.currency);
        }
      } catch (error) {
        console.error(`Failed to check price for ${product.url}`, error);
      }
    }
  }
});

chrome.runtime.onMessage.addListener((message: MessagePayload, _sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'GET_PRODUCT') {
        const product = await getProductByUrl(message.url);
        sendResponse(product);
      } else if (message.type === 'ADD_PRODUCT') {
        await addProduct(message.product);
        sendResponse({ success: true });
      } else if (message.type === 'UPDATE_PRICE') {
        await updatePrice(message.id, message.price, message.currency);
        sendResponse({ success: true });
      } else if (message.type === 'REMOVE_PRODUCT') {
        await removeProduct(message.id);
        sendResponse({ success: true });
      }
    } catch (e) {
      console.error('Message handling error:', e);
      sendResponse({ error: e });
    }
  })();
  return true; // Keep channel open for async response
});
