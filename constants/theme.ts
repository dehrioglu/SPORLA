export const theme = {
  colors: {
    background: "#050505",
    elevated: "#0b0b0e",
    surface: "rgba(19, 19, 23, 0.78)",
    border: "rgba(255, 255, 255, 0.1)",
    text: "#f6f7fb",
    muted: "#a4a7b4",
    orange: "#ff6a00",
    amber: "#ffcc47",
    volt: "#a9ff3f",
    cyan: "#46d8ff",
    violet: "#8d6cff",
    danger: "#ff3f5f",
    success: "#36f093"
  },
  ranks: {
    Rookie: {
      aura: "Yeni baslayan enerji",
      gradient: "linear-gradient(135deg, #9aa1ad, #ffffff)"
    },
    Active: {
      aura: "Ritmini bulan sporcu",
      gradient: "linear-gradient(135deg, #36f093, #46d8ff)"
    },
    Athlete: {
      aura: "Disiplinli performans",
      gradient: "linear-gradient(135deg, #46d8ff, #8d6cff)"
    },
    Warrior: {
      aura: "Yuksek tempo savascisi",
      gradient: "linear-gradient(135deg, #ff6a00, #ffcc47)"
    },
    Elite: {
      aura: "Premium rekabet seviyesi",
      gradient: "linear-gradient(135deg, #ff3f5f, #ff9b54)"
    },
    Legend: {
      aura: "Efsane profil aurası",
      gradient: "linear-gradient(135deg, #ffffff, #ff6a00, #46d8ff)"
    }
  }
} as const;
