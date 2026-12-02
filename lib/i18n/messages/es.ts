import type { Dictionary } from "./en";
import account from "./es/account.json";
import cart from "./es/cart.json";
import checkout from "./es/checkout.json";
import common from "./es/common.json";
import errors from "./es/errors.json";
import home from "./es/home.json";
import monitoring from "./es/monitoring.json";
import products from "./es/products.json";
import reviews from "./es/reviews.json";

// Typed as the English dictionary: a missing or misspelled key is a build error, not a blank on screen.
const es: Dictionary = {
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

export default es;
