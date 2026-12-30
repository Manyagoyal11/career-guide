export default function FormError({ children }) {
  return (
    <div role="alert">
      {children && <p className="rounded-md border border-coral px-4 py-3 text-coral">{children}</p>}
    </div>
  );
}
