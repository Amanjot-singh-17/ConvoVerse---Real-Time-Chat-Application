// src/utils/cartoonAvatar.js

const cartoonImages = [
    "https://img.freepik.com/premium-photo/cute-man-wearing-glasses-hoodie-jacket-standing-cartoon-vector-icon-illustration-people-music_1029476-411514.jpg?semt=ais_hybrid&w=740",
    "https://img.freepik.com/free-photo/closeup-portrait-gorgeous-pensive-dark-haired-male-headwear-gazing-into-distance_259150-57797.jpg?ga=GA1.1.1946923951.1745910500&semt=ais_hybrid&w=740",
    "https://img.freepik.com/free-photo/androgynous-avatar-non-binary-queer-person_23-2151100205.jpg?semt=ais_hybrid&w=740",
    "https://images.unsplash.com/photo-1508310621848-9b567e9621bf?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fHNhcmRhcnxlbnwwfHwwfHx8MA%3D%3D",
    "https://img.freepik.com/free-photo/androgynous-avatar-non-binary-queer-person_23-2151100140.jpg?semt=ais_hybrid&w=740",
  ];
  
  export const getCartoonByUserId = (userId) => {
    if (!userId) return cartoonImages[0];
  
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
  
    const index = Math.abs(hash) % cartoonImages.length;
    return cartoonImages[index];
  };
  