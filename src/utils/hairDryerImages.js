const WHITE_OR_PURPLE_DRYER_FALLBACK = "/ProductBanners/leafless-hair-dryer-banner-1.jpg";

export const getHairDryerProductImages = (product) => {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const lightVariant = variants.find((variant) =>
    /white|purple/i.test(String(variant?.label || variant?.color || variant?.name || variant?.value || ""))
    && Array.isArray(variant?.images)
    && variant.images.length > 0
  );
  return lightVariant ? lightVariant.images.filter(Boolean) : [WHITE_OR_PURPLE_DRYER_FALLBACK];
};

export const getHairDryerProductImage = (products = []) => {
  const product = products.find((item) =>
    String(item?.productUrl || item?.slug || "").toLowerCase() === "leafless-hair-dryer"
    || /(?:bldc|leafless) hair dryer/i.test(String(item?.name || ""))
  );
  return getHairDryerProductImages(product)[0];
};

export const isHairDryerArticle = (blog = {}) =>
  /hair dryer|blow-dry|leafless-hair-dryer/i.test(`${blog?.title || ""} ${blog?.slug || ""} ${blog?.internalLink || ""}`);
