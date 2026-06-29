
// /** @type {import('tailwindcss').Config} */
// export default {
//   content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
//   theme: {
//     extend: {
//       animation: {
//         fadeIn: "fadeIn 0.3s ease-in-out",
//         rotateShadow: "rotateShadow 3s linear infinite",
//         glitter: "glitter 3s ease-in-out infinite alternate", // ✨ Added glitter animation
//       },
//       keyframes: {
//         fadeIn: {
//           '0%': { opacity: 0, transform: "translateY(-10px)" },
//           '100%': { opacity: 1, transform: "translateY(0)" },
//         },
//         rotateShadow: {
//           '0%': {
//             boxShadow: '0 0 10px 0 #38bdf8, 0 0 20px 0 #38bdf8',
//           },
//           '25%': {
//             boxShadow: '10px 0 20px 0 #38bdf8, -10px 0 20px 0 #38bdf8',
//           },
//           '50%': {
//             boxShadow: '0 10px 20px 0 #38bdf8, 0 -10px 20px 0 #38bdf8',
//           },
//           '75%': {
//             boxShadow: '-10px 0 20px 0 #38bdf8, 10px 0 20px 0 #38bdf8',
//           },
//           '100%': {
//             boxShadow: '0 0 10px 0 #38bdf8, 0 0 20px 0 #38bdf8',
//           },
//         },
//         glitter: { // ✨ Added glitter keyframes
//           '0%': {
//             boxShadow: '0 0 5px #00bcd4, 0 0 10px #00bcd4, 0 0 15px #00bcd4',
//           },
//           '50%': {
//             boxShadow: '0 0 10px #00e5ff, 0 0 20px #00e5ff, 0 0 30px #00e5ff',
//           },
//           '100%': {
//             boxShadow: '0 0 5px #00bcd4, 0 0 10px #00bcd4, 0 0 15px #00bcd4',
//           },
//         },
//       },
//     },
//   },
//   plugins: [
//     require('daisyui'),
//   ],
// }
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "DM Sans", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"],
        display: ["Poppins", "Inter", "DM Sans", "ui-sans-serif", "system-ui"],
      },
      animation: {
        fadeIn: "fadeIn 0.3s ease-in-out",
        rotateShadow: "rotateShadow 3s linear infinite",
        glitter: "glitter 3s ease-in-out infinite alternate",
        glowShadow: "glowShadow 2s ease-in-out infinite",
        bgFlow: "bgFlow 16s ease infinite",
        blobFloat: "blobFloat 18s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
        borderGlow: "borderGlow 6s linear infinite",
        popIn: "popIn 550ms cubic-bezier(.2,.8,.2,1) forwards",
        gradientFlow: "gradientFlow 18s ease infinite",
        glowPulse: "glowPulse 2.2s ease-in-out infinite",
        slideUpFade: "slideUpFade 600ms ease both",
        logoShine: "logoShine 4s ease-in-out infinite",
        float: "float 20s ease-in-out infinite",
        rotate: "rotate 30s linear infinite",
        pulse: "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        wave: "wave 25s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: "translateY(-10px)" },
          '100%': { opacity: 1, transform: "translateY(0)" },
        },
        rotateShadow: {
          '0%': {
            boxShadow: '0 0 10px 0 #38bdf8, 0 0 20px 0 #38bdf8',
          },
          '25%': {
            boxShadow: '10px 0 20px 0 #38bdf8, -10px 0 20px 0 #38bdf8',
          },
          '50%': {
            boxShadow: '0 10px 20px 0 #38bdf8, 0 -10px 20px 0 #38bdf8',
          },
          '75%': {
            boxShadow: '-10px 0 20px 0 #38bdf8, 10px 0 20px 0 #38bdf8',
          },
          '100%': {
            boxShadow: '0 0 10px 0 #38bdf8, 0 0 20px 0 #38bdf8',
          },
        },
        glitter: {
          '0%': {
            boxShadow: '0 0 6px #a78bfa, 0 0 12px #a78bfa, 0 0 18px #a78bfa',
          },
          '50%': {
            boxShadow: '0 0 12px #c084fc, 0 0 24px #c084fc, 0 0 36px #c084fc',
          },
          '100%': {
            boxShadow: '0 0 6px #a78bfa, 0 0 12px #a78bfa, 0 0 18px #a78bfa',
          },
        },
        glowShadow: {
          '0%, 100%': {
            boxShadow: '0 0 15px #0ff, 0 0 30px #0ff',
          },
          '50%': {
            boxShadow: '0 0 25px #00f0ff, 0 0 40px #00f0ff',
          },
        },
        bgFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        blobFloat: {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(24px,-24px) scale(1.05)' },
          '66%': { transform: 'translate(-18px,16px) scale(0.98)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        borderGlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        popIn: {
          "0%": { opacity: 0, transform: "scale(.9) translateY(12px)" },
          "100%": { opacity: 1, transform: "scale(1) translateY(0)" },
        },
        gradientFlow: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        glowPulse: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(34,211,238,0.25)" },
          "50%": { boxShadow: "0 0 24px 2px rgba(34,211,238,0.35)" },
        },
        slideUpFade: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        logoShine: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) translateX(0)" },
          "25%": { transform: "translateY(-20px) translateX(10px)" },
          "50%": { transform: "translateY(-10px) translateX(-10px)" },
          "75%": { transform: "translateY(-30px) translateX(5px)" },
        },
        rotate: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        pulse: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.5 },
        },
        wave: {
          "0%, 100%": { transform: "translateX(-50%) translateY(0) rotate(0deg)" },
          "50%": { transform: "translateX(-50%) translateY(-20px) rotate(180deg)" },
        },
      },
    },
  },
  plugins: [require("daisyui")],
};

