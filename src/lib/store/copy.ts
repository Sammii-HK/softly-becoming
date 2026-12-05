/** Listing text was written for Etsy. On the shop the file comes from the order confirmation, so say that. */
export const forStore = (s: string) => s.replace(/your Etsy purchases page/gi, "the link on your order confirmation page").replace(/Etsy/g, "the shop");
