// English is the source of truth: its shape is the shape every language must have.
import account from "./en/account.json";
import cart from "./en/cart.json";
import checkout from "./en/checkout.json";
import common from "./en/common.json";
import errors from "./en/errors.json";
import home from "./en/home.json";
import monitoring from "./en/monitoring.json";
import products from "./en/products.json";
import reviews from "./en/reviews.json";

const en = {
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

export default en;
export type Dictionary = typeof en;
