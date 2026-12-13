/** underfit mark: a curve fitted under a scatter of points it doesn't quite reach. */
export default function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-4 -4 128 88" className={className} fill="none" aria-hidden="true">
      <path
        d="M 0 78.6 C 1.4 76.6, 5.6 70.5, 8.4 66.8 C 11.2 63.1, 14.1 59.2, 16.9 56.3 C 19.7 53.4, 22.5 51.2, 25.3 49.3 C 28.1 47.3, 30.9 45.8, 33.7 44.6 C 36.5 43.4, 39.4 42.6, 42.2 41.9 C 45 41.2, 47.8 40.8, 50.6 40.5 C 53.4 40.2, 56.2 40.2, 59 40.1 C 61.8 40, 64.7 40.1, 67.5 39.9 C 70.3 39.7, 73.1 39.3, 75.9 38.7 C 78.7 38.1, 81.5 37.3, 84.3 36.2 C 87.1 35.1, 90 34, 92.8 32.2 C 95.6 30.5, 98.4 28.4, 101.2 25.7 C 104 23, 106.8 20.1, 109.6 16.3 C 112.4 12.6, 116.4 5.6, 118.1 3.2 C 119.8 0.8, 119.3 2.2, 119.5 2"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="23.2" cy="68.7" r="3.3" fill="currentColor" />
      <circle cx="41.6" cy="55.9" r="3.3" fill="currentColor" />
      <circle cx="59.9" cy="59.9" r="3.3" fill="currentColor" />
      <circle cx="78.4" cy="63.3" r="3.3" fill="currentColor" />
      <circle cx="96.6" cy="48" r="3.3" fill="currentColor" />
    </svg>
  )
}
