import type { Dictionary } from "./en";
import account from "./ar/account.json";
import cart from "./ar/cart.json";
import checkout from "./ar/checkout.json";
import common from "./ar/common.json";
import errors from "./ar/errors.json";
import home from "./ar/home.json";
import monitoring from "./ar/monitoring.json";
import products from "./ar/products.json";
import reviews from "./ar/reviews.json";

// Typed as the English dictionary: a missing or misspelled key is a build error, not a blank on screen.
const ar: Dictionary = {
  account,
  cart,
  checkout,
  common,
  errors,
  home,
  monitoring,
  products,
  reviews,
};

export default ar;
