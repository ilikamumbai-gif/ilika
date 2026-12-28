import { getMaskMakerOffer } from "../utils/maskMakerOffer.js";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { FiBell } from "react-icons/fi";
import { FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartProvider";
import { getProductSlug } from "../utils/slugify";
import OptimizedImage from "./OptimizedImage";
import NotifyMeModal from "./NotifyMeModal";
import {
  buildCartProductSnapshot,
  getDefaultVariant,
  getProductDisplayImage,
  getProductDisplayPricing,
  getProductVariantAvailability,
  isPrepaidOfferEligible,
  isLeaflessHairDryerProduct,
} from "../utils/productPricing";

const ProductCard = ({
  product,
  buttonBg = "bg-[#b34140]",
  buttonText = "text-white",
  productNames = [],
  couponText = "",
  prioritizeImage = false,
  cartMetadata = null,
}) => {
  const { addToCart } = useCart();
  const [notifyOpen, setNotifyOpen] = useState(false);
  const slug = getProductSlug(product);
  const productId = product._id || product.id;

  const isLeaflessHairDryer = isLeaflessHairDryerProduct(product);
  const defaultVariant = getDefaultVariant(product);
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const availableVariant = isLeaflessHairDryer
    ? variants.find((variant) => getProductVariantAvailability(product, variant)) || defaultVariant
    : defaultVariant;
  const [selectedHairDryerVariantId, setSelectedHairDryerVariantId] = useState(availableVariant?.id || "");
  const selectedHairDryerVariant = variants.find((variant) => String(variant.id) === String(selectedHairDryerVariantId));
  const cartVariant = isLeaflessHairDryer ? selectedHairDryerVariant || availableVariant : defaultVariant;
  const { price: displayPrice, compareAtPrice: displayMrp } = getProductDisplayPricing(product, cartVariant);
  const isAvailable = isLeaflessHairDryer
    ? variants.some((variant) => getProductVariantAvailability(product, variant))
    : getProductVariantAvailability(product, defaultVariant);
  const hairDryerColors = isLeaflessHairDryer
    ? variants.map((variant) => ({
        id: variant.id,
        label: String(variant.label || variant.color || variant.name || "").trim(),
        available: getProductVariantAvailability(product, variant),
      })).filter((variant) => variant.label)
    : [];
  const maskMakerOffer = getMaskMakerOffer(product);
  const prepaidPrice = Math.max(0, Number(displayPrice || 0) - 100);

  const cartId = cartVariant
    ? `${productId}_${cartVariant.id}`
    : productId;

  const productImage = getProductDisplayImage(product, cartVariant);

  const calculatedDiscount =
    (displayMrp > displayPrice
      ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
      : null);

  const isTall = productImage?.includes("bottle") || productImage?.includes("tube");
  const productTag = String(product?.productTag || "").trim();
  const isMaskMaker = Boolean(maskMakerOffer);
  const assignedCoupon = product?.couponSnapshot || product?.coupon || null;
  const couponCode = String(assignedCoupon?.code || "").trim();
  const couponPercent = Number(assignedCoupon?.discountPercent || 0);
  const hasActiveCoupon =
    !isLeaflessHairDryer &&
    !isMaskMaker &&
    assignedCoupon &&
    assignedCoupon?.isActive !== false &&
    assignedCoupon?.isVisible !== false &&
    couponCode &&
    couponPercent > 0;
  const couponBadgeText = hasActiveCoupon ? couponCode : couponText;
  const couponOfferText = hasActiveCoupon
    ? `Extra ${couponPercent}% OFF with ${couponCode}`
    : "";

  const handleCartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAvailable) {
      setNotifyOpen(true);
      return;
    }

    const item = buildCartProductSnapshot(product, {
      variant: cartVariant,
      cartId,
      extra: {
        ...(cartMetadata || {}),
        ...(isMaskMaker ? { includedContents: maskMakerOffer } : {}),
      },
    });

    await addToCart(item);
    if (isMaskMaker) toast.success(`Added to cart · ${includedMaskMakerGift.label}`);
  };

  return (
    <div className="w-full">
      <Link to={`/product/${slug}`} state={{ id: productId }} className="group block">
        <article className="overflow-hidden  border border-[#b34140] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] ">

          {/* -- Image area -- */}
          <div className="relative aspect-square overflow-hidden bg-white">
            {!isAvailable && (
              <span className="absolute right-2 top-2 z-20 inline-flex items-center justify-center bg-[rgb(43,42,41)] px-2 py-1 text-[9px] font-bold text-white shadow-sm sm:right-3 sm:top-3 sm:text-[10px]">
                Out Of Stock
              </span>
            )}
            {productTag && (
              <span
                className={`absolute ${isAvailable ? "right-2 top-2 sm:right-3 sm:top-3" : "right-2 top-8 sm:right-3 sm:top-10"} z-20 inline-flex max-w-[55%] items-center justify-center truncate px-2 py-1 text-[9px] font-bold text-white shadow-sm sm:text-[10px] ${buttonBg}`}
                title={productTag}
              >
                {productTag}
              </span>
            )}

            {/* Badges */}
            <div className="absolute bottom-2 left-2 right-2 z-20 flex items-end gap-2 sm:bottom-3 sm:left-3 sm:right-3 sm:gap-2.5">
              <span className="inline-flex min-h-[28px] min-w-[56px] items-center justify-center bg-[rgba(255,255,255,0.82)] px-2 py-1 text-[8px] font-bold uppercase leading-[1.05] tracking-[0.04em] text-[#111] backdrop-blur-md shadow-[0_4px_10px_rgba(0,0,0,0.08)] sm:min-h-[30px] sm:min-w-[62px] sm:text-[10px]">
                {calculatedDiscount ? `${calculatedDiscount}% Off` : "Off"}
              </span>
              {couponOfferText && (
              <div className="max-w-[calc(100%-64px)] sm:max-w-[calc(100%-72px)]">
                <div className="relative overflow-hidden border border-[#f3c7bf] bg-[linear-gradient(135deg,_#fff6f2_0%,_#ffe9df_100%)] px-3 py-2 shadow-[0_8px_18px_rgba(179,65,64,0.08)] sm:px-3.5 sm:py-2.5">
                  <span className="pointer-events-none absolute inset-y-0 left-[-18%] w-[28%] -skew-x-12 bg-white/40 blur-[1px]" />
                  <div className="relative flex items-center">
                    <p className="line-clamp-2 text-[8px] font-bold leading-[1.05] tracking-[0.04em] text-[#8f2f2e] sm:text-[10px]">
                      {couponOfferText}
                    </p>
                  </div>
                </div>
              </div>
            )}
            </div>

            <OptimizedImage
              priority={prioritizeImage}
              width={640}
              height={640}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              src={`${productImage}${product.updatedAt ? `?v=${product.updatedAt}` : ""}`}
              alt={`${product.name} product image`}
              className={`
                absolute inset-0 h-full w-full object-cover
                ${isTall ? "scale-[1.02] group-hover:scale-[1.05]" : "scale-100 group-hover:scale-[1.03]"}
                transition-transform duration-500 ease-out
              `}
            />
          </div>

          {/* -- Info area -- */}
          <div className="px-2.5 pt-2 pb-2 sm:px-4 sm:pt-3 sm:pb-3">

            {/* Product name */}
            <h4
              className="mb-2 h-[34px] w-full overflow-hidden text-left text-[13px] font-semibold leading-[1.35] tracking-[0.01em] text-[#1e1e1e] line-clamp-2 sm:mb-2.5 sm:h-[42px] sm:text-[15px] sm:leading-[1.35]"
              title={product.name}
            >
              {product.name}
            </h4>

            {hairDryerColors.length > 0 && (
              <div className="mb-2 flex flex-wrap items-center gap-1.5" aria-label="Hair dryer color availability">
                {hairDryerColors.map(({ id, label, available }) => (
                  <button
                    key={id || label}
                    type="button"
                    disabled={!available}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      if (available) setSelectedHairDryerVariantId(id);
                    }}
                    aria-pressed={String(id) === String(cartVariant?.id)}
                    title={`${label}${available ? " — Available" : " — Out of stock"}`}
                    className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold sm:text-[10px] ${available ? `border-[#2c7655] bg-[#edf7f0] text-[#1d6a4a] ${String(id) === String(cartVariant?.id) ? "ring-1 ring-[#2c7655]" : ""}` : "cursor-not-allowed border-[#b9b9b9] bg-[#f1f1f1] text-[#777] line-through"}`}
                  >
                    {label}{available ? "" : " · Out of stock"}
                  </button>
                ))}
              </div>
            )}

            {maskMakerOffer && (
              <div className="mb-2 text-[10px] font-semibold sm:text-xs">
                {isAvailable && <p className="text-[#1d6a4a]">Back in stock — Order now</p>}
                <p className="mt-1 text-[#765018]">{maskMakerOffer.label}</p>
              </div>
            )}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
              <div className="flex min-w-0 items-end gap-2 sm:gap-3">
                <span className="text-[15px] font-bold leading-none tracking-[-0.02em] text-[#1a1a1a] sm:text-[22px]">
                  Rs {displayPrice}
                </span>
                {displayMrp && displayMrp > displayPrice && (
                  <span className="text-[9.5px] font-normal leading-none text-[#a0a0a0] line-through sm:text-[12.5px]">
                    Rs {displayMrp}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCartClick}
                aria-label={isAvailable ? maskMakerOffer ? "Order now" : "Add to cart" : "Notify me"}
                className={`inline-flex h-8 w-full shrink-0 items-center justify-center gap-1.5 border border-[#2f2f2f] px-3 text-[10px] font-semibold uppercase tracking-[0.04em] transition-all duration-150 hover:scale-105 active:scale-95 sm:h-9 sm:w-auto sm:gap-2 sm:px-4 sm:text-[11px] ${isAvailable ? `${buttonBg} ${buttonText}` : "bg-[rgb(43,42,41)] text-white hover:opacity-95"}`}
              >
                {isAvailable ? (
                  <span>{maskMakerOffer ? "Order now" : "Add +"}</span>
                ) : (
                  <>
                    <FiBell className="text-[13px] sm:text-[18px]" />
                    <span>Notify</span>
                  </>
                )}
              </button>
            </div>
            {isPrepaidOfferEligible(product, displayPrice) && displayPrice > 0 && (
              <p className="mt-1.5 text-[9px] font-semibold text-[#0a8f45] sm:text-[11px]">
                ₹100 off prepaid · Pay ₹{prepaidPrice.toLocaleString("en-IN")}
              </p>
            )}
          </div>

        </article>
      </Link>
      <NotifyMeModal isOpen={notifyOpen} onClose={() => setNotifyOpen(false)} product={product} variant={defaultVariant} />
    </div>
  );
};

export default ProductCard;
