import React, { useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useProducts } from "../admin/context/ProductContext";
import { createSlug } from "../utils/slugify";
import { SearchBar } from "../components/Nav";
import Header from "../components/Header";
import MiniDivider from "../components/MiniDivider";
import CartDrawer from "../components/CartDrawer";
import ProductCard from "../components/ProductCard";
import Footer from "../components/Footer";
import Heading from "../components/Heading";
import { productMatchesSearch } from "../utils/productDiscovery";

const Products = () => {
  const { products = [], loading } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  // Filter across name + shortInfo + benefits
  const filtered = useMemo(() => {
    const activeProducts = products.filter((p) => p?.isActive !== false);
    if (!query.trim()) return activeProducts;
    return activeProducts.filter((p) => productMatchesSearch(p, query));
  }, [query, products]);

  // Highlight matched text
  const highlight = (text = "") => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className=" rounded px-[2px]">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

 return (
  <>
    <MiniDivider />

    <div className="primary-bg-color">
      <Header />
      <CartDrawer />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8">

        {/* Heading */}
        <div className="mb-8">
          <Heading level="h1" heading={query ? `Results for "${query}"` : "All Products"} />
          <p className="text-sm text-gray-500 mt-1">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
          </p>

        
        </div>

        <div className="relative mb-7 overflow-hidden rounded-2xl border border-[#d7c28a] bg-[#173d32] px-5 py-5 text-[#fff8e9] shadow-sm sm:px-8 sm:py-6">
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
          <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-8 rotate-12 text-7xl opacity-10 sm:text-8xl">✦</span>
          <div className="relative flex items-center gap-3 sm:gap-4">
            <span aria-hidden="true" className="text-3xl sm:text-4xl">🎄</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e7c77a]">A little festive magic</p>
              <h2 className="mt-1 text-lg font-semibold sm:text-2xl">Christmas gifts for feel good moments</h2>
              <p className="mt-1 text-sm text-white/80">Explore thoughtful picks for someone special, or a treat for yourself.</p>
            </div>
            <span aria-hidden="true" className="ml-auto hidden text-3xl text-[#e7c77a] sm:block">✧</span>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-5 items-end justify-around overflow-hidden text-xl leading-none text-[#376447] opacity-90 sm:text-2xl">
            {Array.from({ length: 14 }, (_, index) => <span key={index} className="-mb-1">❧</span>)}
          </div>
        </div>

        {/* Products Grid */}
        {loading && !products.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="rounded-2xl border border-[#f1e2df] bg-white p-3">
                <div className="aspect-[0.9] w-full animate-pulse rounded-xl bg-gray-100" />
                <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((product) => (
            
                <ProductCard key={product.id || product._id || product.productUrl || product.name} product={product} />
        
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-5xl mb-4">🔍</p>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              No products found
            </h2>
            <p className="text-gray-400 text-sm mb-6">
              We couldn't find anything for "{query}"
            </p>
          </div>
        )}

      </section>

      <Footer />
    </div>
  </>
);
};

export default Products;
