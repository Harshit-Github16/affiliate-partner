const brands = ['adidas', 'PUMA', 'Nike', 'Spotify', 'ZARA', 'Samsung', 'LEGO', 'ASICS'];

export default function BrandMarquee() {
  return (
    <section aria-labelledby="sample-brands-title" className="border-b border-[#e4eae0] bg-white py-14 text-[#16241f] sm:py-16">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#668c4b]">The partnership landscape</p>
            <h2 id="sample-brands-title" className="mt-3 text-xl font-semibold tracking-[-0.03em] sm:text-2xl">Great partnerships start with the right brands.</h2>
          </div>
          <p className="text-xs text-[#788579]">Illustrative brand names · not current partners</p>
        </div>
        <div className="gp-brand-marquee mt-8 overflow-hidden border-y border-[#e8ede6]" aria-label="Illustrative brand names">
          <div className="gp-brand-marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="gp-brand-marquee-group" aria-hidden={copy === 1 ? 'true' : undefined}>
                {brands.map((brand) => <span key={brand} className="gp-brand-marquee-item"><span className="text-lg font-semibold tracking-[-0.035em] text-[#718276] sm:text-xl">{brand}</span><span aria-hidden="true" className="ml-auto h-1 w-1 rounded-full bg-[#c5d4c1]" /></span>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
