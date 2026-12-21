export default function BrandLogo({ dark = false }) {
  return (
    <span className="gp-brand-logo" role="img" aria-label="GrowPartner">
      <img src="/brand/growpartner-logo.webp" alt="" className={dark ? 'gp-brand-logo-dark' : ''} />
    </span>
  );
}
