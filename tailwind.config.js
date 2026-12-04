/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  corePlugins: { preflight: false }, // Bootstrap सोबत conflict टाळण्यासाठी
  important: true, // Tailwind classes ना Bootstrap वर priority
  theme: { extend: {} },
};
