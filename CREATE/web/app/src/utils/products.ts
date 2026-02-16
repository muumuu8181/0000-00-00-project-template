export const PRODUCTS: Record<string, string> = {
  '4901330574369': 'Calbee Potato Chips Usushio',
  '4902102000051': 'Coca-Cola 500ml',
  '4902430737482': 'Ariel Laundry Detergent',
  '4549131970258': 'Daiso Notebook A5',
  '4901777216884': 'Suntory Green Tea Iyemon 525ml',
  '4902705105260': 'Meiji Milk Chocolate',
  '4901080011718': 'Earth Jet Mosquito Spray',
};

export const getProductName = (code: string): string | undefined => {
  return PRODUCTS[code];
};
