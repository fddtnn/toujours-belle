export interface Hairstyle {
  id: string;
  nameFr: string;
  nameAr: string;
  category: 'short' | 'medium' | 'long' | 'curly' | 'straight' | 'updo';
  image: string;
  scale: number;    // default scale factor
  offsetY: number;  // vertical offset percentage (-1 = up, 1 = down)
}


/* The salon's own cut-outs were taken down; drop new ones in here and
   the try-on works again, unchanged. */
export const hairstyles: Hairstyle[] = [];

