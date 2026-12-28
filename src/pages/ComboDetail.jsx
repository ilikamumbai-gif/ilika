import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useCombos } from "../admin/context/ComboContext";
import { useProducts } from "../admin/context/ProductContext";
import { useCart } from "../context/CartProvider";

import Header from "../components/Header";
import Footer from "../components/Footer";
import MiniDivider from "../components/MiniDivider";
import CartDrawer from "../components/CartDrawer";

import { getProductSlug } from "../utils/slugify";
import { getDefaultVariant, getProductVariantAvailability } from "../utils/productPricing";
import { Truck, ShieldCheck, BadgeCheck, ChevronRight } from "lucide-react";
import { useSeo } from "../hooks/useSeo";
import StructuredData from "../components/StructuredData";

const ComboTab = lazy(() => import("../components/ComboTab"));

const ComboDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { combos, fetchCombos } = useCombos();
  const { products, fetchProducts } = useProducts();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(null);
  const [showAllThumbnails, setShowAllThumbnails] = useState(false);
  const thumbnailScrollRef = useRef(null);

  useEffect(() => {
    if (!combos.length) fetchCombos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combos.length]);

  useEffect(() => {
    if (!products.length) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products.length]);

  const combo = combos.find((c) => c.id === id);

  const productsById = useMemo(() => {
    return new Map(products.map((p) => [String(p.id), p]));
  }, [products]);

  const getProductById = (pid) => productsById.get(String(pid));
  const componentIds = [...(combo?.productIds || []), ...(combo?.freeProductId ? [combo.freeProductId] : [])];
  const comboProducts = componentIds.map(getProductById);
  const comboAvailable = combo?.isActive !== false && comboProducts.length > 0 &&
    comboProducts.every((product) => product && product.isActive !== false && getProductVariantAvailability(product, getDefaultVariant(product)));

  const images = useMemo(() => combo?.images || [], [combo?.images]);
  const MAX_VISIBLE_THUMBS = 6;
  const overflowStartIndex = MAX_VISIBLE_THUMBS - 1;
  const hasThumbnailOverflow = images.length > MAX_VISIBLE_THUMBS;
  const visibleImages = hasThumbnailOverflow && !showAllThumbnails
    ? images.slice(0, overflowStartIndex)
    : images;
  const primaryImage = selectedImage || images[0] || "/Images/logo2.webp";
  const comboPath = `/combo/${id}`;
  const comboDescription = combo
    ? `${combo.name} combo at Rs ${combo.price}. Includes curated skincare products with fast shipping and secure checkout.`
    : "Explore Ilika skincare combos with curated products and special savings.";

  useEffect(() => {
    setShowAllThumbnails(false);
  }, [combo?.id, images.length]);

  const revealThumbnails = () => {
    setShowAllThumbnails(true);
    requestAnimationFrame(() => {
      thumbnailScrollRef.current?.scrollTo({
        left: thumbnailScrollRef.current.scrollWidth,
        behavior: "smooth",
      });
    });
  };

  const productSchema = combo
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `https://ilika.in${comboPath}#product`,
        url: `https://ilika.in${comboPath}`,
        mainEntityOfPage: `https://ilika.in${comboPath}`,
        name: combo.name,
        image: (images.length ? images : [primaryImage]).map((image) =>
          /^https?:\/\//i.test(String(image || "")) ? image : `https://ilika.in${String(image || "").startsWith("/") ? image : `/${image}`}`
        ),
        description: comboDescription,
        brand: {
          "@type": "Brand",
          name: "Ilika",
        },
        category: "Beauty Combo",
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: Number(combo.price) || 0,
          availability: "https://schema.org/InStock",
          url: `https://ilika.in${comboPath}`,
        },
      }
    : null;

  useSeo({
    title: combo ? `${combo.name} | Ilika Combo` : "Combo Details | Ilika",
    description: comboDescription,
    path: comboPath,
    canonical: comboPath,
    image: primaryImage,
    type: combo ? "product" : "website",
    robots: combo ? "index, follow" : "noindex, follow",
    keywords: combo
      ? ["Ilika combo", combo.name, "combo offer", "buy combo online"]
      : ["Ilika combo", "combo offers"],
  });

  useEffect(() => {
    if (!selectedImage && images.length) {
      setSelectedImage(images[0]);
    }
  }, [images, selectedImage]);

  if (!combo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading combo...
      </div>
    );
  }

  const discount =
    combo.mrp && combo.mrp > combo.price
      ? Math.round(((combo.mrp - combo.price) / combo.mrp) * 100)
      : 0;

  return (
    <>
      <StructuredData schema={productSchema} />
      <MiniDivider />

      <div className="primary-bg-color">
        <Header />
        <CartDrawer />
        <main>

        {/* ================= MAIN ================= */}

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">

            {/* ================= IMAGE ================= */}

            <div className="flex flex-col gap-4">

              <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm">

                {images[0] && (
                  <img
                    src={primaryImage} 
                    alt={combo.name}
                    className="w-full h-[320px] sm:h-[420px] lg:h-[520px] object-cover"
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 520px"
                  />
                )}

              </div>

              {images.length > 1 && (
                <div
                  ref={thumbnailScrollRef}
                  className="flex gap-3 overflow-x-auto pb-1"
                  style={{ scrollbarWidth: "none" }}
                >

                  {visibleImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(img)}
                      className="h-20 w-20 shrink-0 rounded-lg overflow-hidden border"
                      aria-label={`View image ${i + 1} of ${images.length}`}
                    >
                      <img
                        src={img}
                        alt={`${combo.name} thumbnail ${i + 1}`}
                        className="w-full h-20 object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                  {hasThumbnailOverflow && !showAllThumbnails && (
                    <button
                      type="button"
                      onClick={revealThumbnails}
                      className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-[#f3e2df] bg-white text-[#2b2a29] transition hover:border-[#d9b5aa] hover:bg-[#fff5f4] sm:flex"
                      aria-label={`Show ${images.length - overflowStartIndex} more gallery images`}
                      title={`Show ${images.length - overflowStartIndex} more`}
                    >
                      <ChevronRight className="h-6 w-6" aria-hidden="true" />
                    </button>
                  )}
                  {hasThumbnailOverflow && !showAllThumbnails && (
                    <button
                      type="button"
                      onClick={revealThumbnails}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border sm:hidden"
                      aria-label={`Show ${images.length - overflowStartIndex} more gallery images`}
                    >
                      <img src={images[overflowStartIndex]} alt={`${combo.name} thumbnail ${overflowStartIndex + 1}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-base font-semibold text-white">+{images.length - overflowStartIndex}</span>
                    </button>
                  )}

                </div>
              )}

            </div>


            {/* ================= RIGHT ================= */}

            <div className="flex flex-col gap-4 lg:sticky lg:top-24 h-fit">

              <button
                onClick={() => navigate(-1)}
                className="text-sm text-gray-500 hover:underline w-fit"
              >
                ← Back
              </button>

              <h1 className="text-2xl sm:text-3xl font-luxury font-bold text-[#2b2a29]">
                {combo.name}
              </h1>

              {/* PRICE */}

              <div className="flex items-center gap-3">

                <span className="text-2xl font-semibold text-[#1C371C]">
                  ₹{combo.price}
                </span>

                {combo.mrp && (
                  <span className="line-through text-gray-400">
                    ₹{combo.mrp}
                  </span>
                )}

                {discount > 0 && (
                  <span className="text-xs border px-2 py-1 border-[#026a17] text-[#026a17] rounded">
                    {discount}% OFF
                  </span>
                )}

              </div>

              <p className="text-sm text-gray-500">
                (Inclusive of all taxes)
              </p>


              {/* INCLUDED PRODUCTS */}

              <div className="border rounded-2xl p-5 bg-[#fff6f5]">

                <div className="font-semibold heading-color text-lg mb-2">
                  Products Included
                </div>

                <ul className="space-y-1 text-sm">

                  {combo.productIds?.map((pid) => {

                    const product = getProductById(pid);
                    if (!product) return null;

                    const slug = getProductSlug(product);

                    return (
                      <li key={pid}>
                        <Link
                          to={`/product/${slug}`}
                          state={{ id: product.id }}
                          className="hover:underline"
                        >
                          ✓ {product.name}
                        </Link>
                      </li>
                    );
                  })}

                </ul>

              </div>


              {/* FREE PRODUCT */}

              {combo.freeProductId && (() => {

                const free = getProductById(
                  combo.freeProductId
                );

                if (!free) return null;

                const slug = getProductSlug(free);

                return (

                  <Link
                    to={`/product/${slug}`}
                    state={{ id: free.id }}
                    className="border rounded-2xl p-4 bg-green-50 block"
                  >

                    <p className="font-semibold text-green-700 mb-2">
                      🎁 Free Product
                    </p>

                    <div className="flex gap-3 items-center">

                      <img
                        src={free.images?.[0]}
                        alt={free.name}
                        className="w-16 h-16 object-contain border rounded"
                        loading="lazy"
                        decoding="async"
                      />

                      <div>
                        <p className="font-medium">
                          {free.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          Worth ₹{free.price}
                        </p>
                      </div>

                    </div>

                  </Link>

                );

              })()}


              {/* BUTTON */}

              <button
                onClick={() =>
                  comboAvailable && addToCart({
                    ...combo,
                    id: `combo_${combo.id}`,
                    isCombo: true,
                    comboItems: comboProducts.map((product) => ({
                      id: product.id || product._id,
                      name: product.name,
                      image: product.images?.[0] || product.image || "",
                    })),
                  })
                }
                disabled={!comboAvailable}
                className="py-3 rounded-xl bg-[#2b2a29] text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {comboAvailable ? "Add Combo To Cart" : "Out of Stock"}
              </button>


              {/* TRUST BADGES */}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                <div className="flex items-center justify-center gap-2 border rounded-lg px-3 py-2 bg-white text-sm">
                  <Truck className="w-5 h-5" />
                  Fast Shipping
                </div>

                <div className="flex items-center justify-center gap-2 border rounded-lg px-3 py-2 bg-white text-sm">
                  <ShieldCheck className="w-5 h-5" />
                  Secure Payment
                </div>

                <div className="flex items-center justify-center gap-2 border rounded-lg px-3 py-2 bg-white text-sm col-span-2 sm:col-span-1">
                  <BadgeCheck className="w-5 h-5" />
                  Delivery Guaranteed
                </div>

              </div>

            </div>

          </div>

        </section>


        {/* TAB */}
        <Suspense fallback={<div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" />}>
          <ComboTab combo={combo} products={products} />
        </Suspense>

        <Footer />
        </main>

      </div>
    </>
  );
  
};
export default ComboDetail;
