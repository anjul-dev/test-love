/**
 * Renders an iframe displaying the privacy policy HTML page.
 * @example
 * PrivacyAndPolicy()
 * Returns a JSX element with an iframe for the privacy policy page.
 * @returns {JSX.Element} JSX element with an iframe containing the privacy policy.
 **/
export default function PrivacyAndPolicy() {
  return (
    <iframe
      src="/privacy-policy.html"
      style={{
        width: "100%",
        height: "100vh",
        border: "none",
      }}
    />
  );
}
