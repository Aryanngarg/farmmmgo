export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`bg-white border border-[#E3EADF] rounded-2xl p-4 shadow-card transition-all duration-200 ${
        hover ? 'hover:border-[#66A86B]/60 hover:shadow-soft' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
