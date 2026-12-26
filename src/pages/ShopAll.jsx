import React, { useEffect, useMemo } from "react";
import { useProducts } from "../admin/context/ProductContext";
import { useCategories } from "../admin/context/CategoryContext";

import Header from "../components/Header";
import Footer from "../components/Footer";
import CartDrawer from "../components/CartDrawer";
import ProductCard from "../components/ProductCard";
import Heading from "../components/Heading";
import MiniDivider from "../components/MiniDivider";

const ShopAll = () => {

  const { products, fetchProducts } = useProducts();
  const { categories } = useCategories();

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ================= GROUP PRODUCTS ================= */

  const groupedProducts = useMemo(() => {
    const activeProducts = products.filter((product) => product?.isActive !== false);
    const grouped = {};

    categories.forEach((cat) => {
      grouped[cat.id] = activeProducts.filter((product) =>
        product.categoryIds?.includes(cat.id)
      );
    });

    return grouped;
  }, [categories, products]);

  return (

    <div className="min-h-screen primary-bg-color">

      <MiniDivider />

      <Header />
      <CartDrawer />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <Heading level="h1" heading="Shop All Products" />

        <div className="relative mb-10 mt-5 overflow-hidden rounded-2xl border border-[#d7c28a] bg-[#173d32] px-5 py-7 text-[#fff8e9] shadow-sm sm:px-8 sm:py-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-0 flex h-4 justify-around border-t border-[#24352a] sm:inset-x-8">
            {[
              "bg-red-400 shadow-[0_0_9px_3px_rgba(248,113,113,0.65)]",
              "bg-amber-300 shadow-[0_0_9px_3px_rgba(252,211,77,0.65)]",
              "bg-sky-300 shadow-[0_0_9px_3px_rgba(125,211,252,0.65)]",
              "bg-emerald-300 shadow-[0_0_9px_3px_rgba(110,231,183,0.65)]",
              "bg-red-400 shadow-[0_0_9px_3px_rgba(248,113,113,0.65)]",
              "bg-amber-300 shadow-[0_0_9px_3px_rgba(252,211,77,0.65)]",
              "bg-sky-300 shadow-[0_0_9px_3px_rgba(125,211,252,0.65)]",
              "bg-emerald-300 shadow-[0_0_9px_3px_rgba(110,231,183,0.65)]",
              "bg-red-400 shadow-[0_0_9px_3px_rgba(248,113,113,0.65)]",
              "bg-amber-300 shadow-[0_0_9px_3px_rgba(252,211,77,0.65)]",
            ].map((light, index) => (
              <span key={index} className={`-mt-[3px] h-2.5 w-2.5 rounded-full ${light} animate-pulse`} style={{ animationDelay: `${index * 140}ms` }} />
            ))}
          </div>
          <div className="relative flex items-center gap-4">
            <span aria-hidden="true" className="text-4xl sm:text-5xl">🎄</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e7c77a]">A little festive magic</p>
              <h2 className="mt-1 text-xl font-semibold sm:text-2xl">Christmas gifts for feel good moments</h2>
              <p className="mt-1 text-sm text-white/80">Explore thoughtful picks for someone special, or a treat for yourself.</p>
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-5 items-end justify-around overflow-hidden text-xl leading-none text-[#4d8059] opacity-90 sm:text-2xl">
            {Array.from({ length: 18 }, (_, index) => <span key={index} className="-mb-1">❧</span>)}
          </div>
        </div>

        <div className="space-y-14">

          {categories.map((category) => {

            const items = groupedProducts[category.id];

            if (!items || items.length === 0) return null;

            return (

              <section key={category.id} className="space-y-6">

                {/* CATEGORY HEADER */}

                <div className="flex items-center justify-between border-b pb-3">

                  <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold heading-color">
                    {category.name}
                  </h2>

                  <span className="text-xs sm:text-sm text-gray-500">
                    {items.length} Products
                  </span>

                </div>


                {/* PRODUCT GRID */}

                <div
                  className="
                  grid
                  grid-cols-2
                  sm:grid-cols-3
                  md:grid-cols-3
                  lg:grid-cols-4
                  xl:grid-cols-5
                  gap-4
                  sm:gap-6
                "
                >

                  {items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}

                </div>

              </section>

            );

          })}

        </div>

      </section>

      <Footer />

    </div>

  );

};

export default ShopAll;
