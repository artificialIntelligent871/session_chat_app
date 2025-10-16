export function applyOpacityToColor(color: string, opacity: number): string {
  function hexToRgba(hex: string, opacity: number): string {
    let cleanHex = hex.replace("#", "");
    if (cleanHex.length === 8) cleanHex = cleanHex.slice(0, 6);
    if (cleanHex.length === 3) {
      cleanHex = cleanHex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  function rgbaStringToRgba(colorStr: string, opacity: number): string {
    const nums = colorStr
      .match(/rgba?\(([^)]+)\)/)?.[1]
      .split(",")
      .map((n) => n.trim());
    if (!nums || nums.length < 3) return colorStr;

    const r = nums[0];
    const g = nums[1];
    const b = nums[2];
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  function getRgbFromColorName(col: string): string | null {
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = col;
      return ctx.fillStyle; // Will be in rgb(...) or hex format
    } catch {
      return null;
    }
  }

  if (color.startsWith("#")) {
    return hexToRgba(color, opacity);
  }

  if (color.startsWith("rgb")) {
    return rgbaStringToRgba(color, opacity);
  }

  const resolved = getRgbFromColorName(color);
  if (resolved) {
    if (resolved.startsWith("rgb")) {
      return rgbaStringToRgba(resolved, opacity);
    }
    if (resolved.startsWith("#")) {
      return hexToRgba(resolved, opacity);
    }
  }

  return color;
}

export function getContrastingTextColor(bgColor: string): string {
  let r = 0,
    g = 0,
    b = 0;

  function hexToRgb(hex: string): [number, number, number] {
    let cleanHex = hex.replace("#", "");
    if (cleanHex.length === 8) cleanHex = cleanHex.slice(0, 6);
    if (cleanHex.length === 3) {
      cleanHex = cleanHex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return [r, g, b];
  }

  function getRgbFromCanvas(col: string): [number, number, number] | null {
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = col;
      const computed = ctx.fillStyle;

      if (computed.startsWith("rgb")) {
        const nums = computed.match(/\d+/g);
        if (nums && nums.length >= 3) {
          return [parseInt(nums[0]), parseInt(nums[1]), parseInt(nums[2])];
        }
      }

      if (computed.startsWith("#")) {
        return hexToRgb(computed);
      }
    } catch {
      return null;
    }

    return null;
  }

  if (bgColor.startsWith("#")) {
    [r, g, b] = hexToRgb(bgColor);
  } else if (bgColor.startsWith("rgb")) {
    const nums = bgColor.match(/\d+/g);
    if (nums && nums.length >= 3) {
      r = parseInt(nums[0]);
      g = parseInt(nums[1]);
      b = parseInt(nums[2]);
    }
  } else {
    const resolved = getRgbFromCanvas(bgColor);
    if (resolved) [r, g, b] = resolved;
  }

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? "#000000" : "#ffffff";
}

export function getRandomColor(seed: string) {
  const colors = [
    "#f44336",
    "#e91e63",
    "#9c27b0",
    "#673ab7",
    "#3f51b5",
    "#2196f3",
    "#03a9f4",
    "#00bcd4",
    "#009688",
    "#4caf50",
    "#8bc34a",
    "#cddc39",
    "#ffc107",
    "#ff9800",
    "#ff5722",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}
