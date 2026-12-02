import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import {
  Star, Heart, ShoppingCart, Minus, Plus, Truck, Shield,
  ChevronRight, Sparkles, Check, Zap, Package, AlertTriangle, ArrowLeft
} from 'lucide-react';
import Footer from '../sections/Footer';

/* ═══════════════════════════════════════════
   PRODUCT DATA — 242 Long Wigs by Color Category
   ═══════════════════════════════════════════ */

interface WigProduct {
  id: string;
  nameFr: string;
  nameAr: string;
  image: string;
  gallery?: string[];
  typeFr: string;
  typeAr: string;
  basePrice: number;
  rating: number;
  reviews: number;
  sold: number;
  stock: number;
  category: string;
  categoryFr: string;
  categoryAr: string;
}

const products: WigProduct[] = [
  { id: 'ml045', nameFr: 'Noir Naturel Lisse Luxe', nameAr: 'شعر أسود طبيعي ناعم فاخر', image: '/images/perruques/mi-long/ml045.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 403, rating: 4.4, reviews: 41, sold: 40, stock: 38, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml046', nameFr: 'Noir Naturel Ondulé Volume', nameAr: 'شعر أسود مموج كثيف', image: '/images/perruques/mi-long/ml046.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 395, rating: 4.2, reviews: 29, sold: 13, stock: 53, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml047', nameFr: 'Noir Naturel Bouclé Glamour', nameAr: 'شعر أسود مجعد أنيق', image: '/images/perruques/mi-long/ml047.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 415, rating: 4.2, reviews: 22, sold: 12, stock: 37, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml048', nameFr: 'Noir Naturel Soyeux Intense', nameAr: 'شعر أسود طبيعي حريري كثيف', image: '/images/perruques/mi-long/ml048.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 425, rating: 4.6, reviews: 22, sold: 16, stock: 63, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml056', nameFr: 'Noir Naturel Lisse Frange Élégance', nameAr: 'شعر أسود طبيعي ناعم غرة أنيقة', image: '/images/perruques/mi-long/ml056.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 444, rating: 4.2, reviews: 35, sold: 26, stock: 62, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml057', nameFr: 'Noir Naturel Soyeux Frange Premium', nameAr: 'شعر أسود طبيعي حريري غرة بريميوم', image: '/images/perruques/mi-long/ml057.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 489, rating: 4.2, reviews: 29, sold: 48, stock: 54, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml058', nameFr: 'Noir Naturel Naturel Frange Glamour', nameAr: 'شعر أسود طبيعي طبيعي غرة جلامور', image: '/images/perruques/mi-long/ml058.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 411, rating: 4.7, reviews: 54, sold: 64, stock: 50, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml103', nameFr: 'Noir Naturel Intense Lisse Prestige', nameAr: 'شعر أسود طبيعي كثيف ناعم بريستيج', image: '/images/perruques/mi-long/ml103.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 415, rating: 4.3, reviews: 48, sold: 44, stock: 41, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml112', nameFr: 'Noir Vague Intense', nameAr: 'أسود مموج كثيف', image: '/images/perruques/mi-long/ml112.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml117', nameFr: 'Frange Noire Vague Élégance', nameAr: 'غرة سوداء مموجة أنيقة', image: '/images/perruques/mi-long/ml117.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 465, rating: 4.6, reviews: 32, sold: 38, stock: 50, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml118', nameFr: 'Frange Noire Vague Glamour', nameAr: 'غرة سوداء مموجة جلامور', image: '/images/perruques/mi-long/ml118.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 465, rating: 4.8, reviews: 35, sold: 42, stock: 48, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml119', nameFr: 'Frange Noire Vague Intense', nameAr: 'غرة سوداء مموجة كثيفة', image: '/images/perruques/mi-long/ml119.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 465, rating: 4.5, reviews: 30, sold: 50, stock: 52, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml131', nameFr: 'Noir Vague Glamour', nameAr: 'أسود مموج جلامور', image: '/images/perruques/mi-long/ml131.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.4, reviews: 25, sold: 40, stock: 58, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml158', nameFr: 'Noir Vague Intense', nameAr: 'أسود مموج كثيف', image: '/images/perruques/mi-long/ml158.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.6, reviews: 26, sold: 50, stock: 52, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml159', nameFr: 'Noir Lisse Élégance', nameAr: 'أسود ناعم أنيق', image: '/images/perruques/mi-long/ml159.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.5, reviews: 25, sold: 42, stock: 55, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml161', nameFr: 'Noir Vague Glamour', nameAr: 'أسود مموج جلامور', image: '/images/perruques/mi-long/ml161.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.8, reviews: 32, sold: 45, stock: 48, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml163', nameFr: 'Noir Vague Élégance', nameAr: 'أسود مموج أنيق', image: '/images/perruques/mi-long/ml163.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.7, reviews: 30, sold: 48, stock: 52, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml176', nameFr: 'Noir Festive Élégance', nameAr: 'أسود احتفالي أنيق', image: '/images/perruques/mi-long/ml176.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml178', nameFr: 'Noir Lisse Intense', nameAr: 'أسود ناعم كثيف', image: '/images/perruques/mi-long/ml178.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 450, rating: 4.6, reviews: 28, sold: 50, stock: 52, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'ml192', nameFr: 'Noir Naturel Vague Prestige', nameAr: 'أسود طبيعي مموج بريستيج', image: '/images/perruques/mi-long/ml192.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 455, rating: 4.7, reviews: 31, sold: 44, stock: 52, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml193', nameFr: 'Noir Naturel Lisse Duo Élégance', nameAr: 'أسود طبيعي ناعم ثنائي أنيق', image: '/images/perruques/mi-long/ml193.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 440, rating: 4.6, reviews: 27, sold: 38, stock: 55, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml194', nameFr: 'Noir Naturel Lisse Volume', nameAr: 'أسود طبيعي ناعم كثيف', image: '/images/perruques/mi-long/ml194.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 448, rating: 4.5, reviews: 24, sold: 35, stock: 50, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml195', nameFr: 'Noir Naturel Frange Glamour', nameAr: 'أسود طبيعي غرة جلامور', image: '/images/perruques/mi-long/ml195.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 462, rating: 4.8, reviews: 36, sold: 47, stock: 46, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'ml033', nameFr: 'Châtain Foncé Lisse', nameAr: 'كستنائي داكن ناعم', image: '/images/perruques/mi-long/ml033.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 380, rating: 5.0, reviews: 54, sold: 28, stock: 51, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml034', nameFr: 'Châtain Foncé Balayage', nameAr: 'كستنائي داكن بالياج', image: '/images/perruques/mi-long/ml034.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 402, rating: 4.5, reviews: 14, sold: 67, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml035', nameFr: 'Châtain Foncé Ondulé', nameAr: 'كستنائي داكن مموج', image: '/images/perruques/mi-long/ml035.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 418, rating: 4.8, reviews: 40, sold: 50, stock: 41, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml036', nameFr: 'Châtain Foncé Volume', nameAr: 'كستنائي داكن كثيف', image: '/images/perruques/mi-long/ml036.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 399, rating: 4.4, reviews: 18, sold: 46, stock: 65, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml037', nameFr: 'Châtain Foncé Moka', nameAr: 'كستنائي داكن موكا', image: '/images/perruques/mi-long/ml037.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 447, rating: 4.9, reviews: 46, sold: 32, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml038', nameFr: 'Châtain Foncé Glamour', nameAr: 'كستنائي داكن جلامور', image: '/images/perruques/mi-long/ml038.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 382, rating: 4.1, reviews: 31, sold: 68, stock: 61, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml039', nameFr: 'Châtain Foncé Frange', nameAr: 'كستنائي داكن غرة', image: '/images/perruques/mi-long/ml039.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 419, rating: 4.2, reviews: 23, sold: 68, stock: 53, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml040', nameFr: 'Châtain Foncé Soyeux', nameAr: 'كستنائي داكن حريري', image: '/images/perruques/mi-long/ml040.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 390, rating: 4.1, reviews: 39, sold: 64, stock: 37, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml049', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن موجة بريستيج', image: '/images/perruques/mi-long/ml049.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 410, rating: 4.5, reviews: 28, sold: 35, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml059', nameFr: 'Châtain Foncé Ondulé Prestige', nameAr: 'كستنائي داكن مموج بريستيج', image: '/images/perruques/mi-long/ml059.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 503, rating: 4.9, reviews: 10, sold: 52, stock: 58, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml060', nameFr: 'Châtain Foncé Volume Lumière', nameAr: 'كستنائي داكن كثيف لامع', image: '/images/perruques/mi-long/ml060.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 393, rating: 4.8, reviews: 11, sold: 32, stock: 60, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml061', nameFr: 'Châtain Foncé Glamour Soyeux', nameAr: 'كستنائي داكن جلامور حريري', image: '/images/perruques/mi-long/ml061.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 510, rating: 4.6, reviews: 8, sold: 52, stock: 36, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml062', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن موجة بريستيج', image: '/images/perruques/mi-long/ml062.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 429, rating: 4.7, reviews: 43, sold: 59, stock: 57, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml063', nameFr: 'Châtain Foncé Ondulé Lumière', nameAr: 'كستنائي داكن مموج لامع', image: '/images/perruques/mi-long/ml063.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 402, rating: 4.4, reviews: 27, sold: 51, stock: 37, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml067', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن موجة أناقة', image: '/images/perruques/mi-long/ml067.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 518, rating: 4.6, reviews: 46, sold: 15, stock: 42, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml070', nameFr: 'Châtain Foncé Frange Intense', nameAr: 'كستنائي داكن غرة كثيف', image: '/images/perruques/mi-long/ml070.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 409, rating: 4.4, reviews: 49, sold: 20, stock: 65, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml091', nameFr: 'Châtain Foncé Ondulé Floral', nameAr: 'كستنائي داكن مموج زهري', image: '/images/perruques/mi-long/ml091.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 414, rating: 4.2, reviews: 9, sold: 28, stock: 38, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml092', nameFr: 'Châtain Foncé Vague Soyeux', nameAr: 'كستنائي داكن موجة حريري', image: '/images/perruques/mi-long/ml092.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 396, rating: 4.8, reviews: 35, sold: 22, stock: 44, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml093', nameFr: 'Châtain Foncé Volume Prestige', nameAr: 'كستنائي داكن كثيف بريستيج', image: '/images/perruques/mi-long/ml093.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 456, rating: 4.4, reviews: 47, sold: 17, stock: 64, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml095', nameFr: 'Châtain Foncé Ondulé Glamour', nameAr: 'كستنائي داكن مموج جلامور', image: '/images/perruques/mi-long/ml095.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 457, rating: 4.4, reviews: 37, sold: 21, stock: 42, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml096', nameFr: 'Châtain Foncé Volume Royal', nameAr: 'كستنائي داكن كثيف ملكي', image: '/images/perruques/mi-long/ml096.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 467, rating: 4.7, reviews: 31, sold: 20, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml108', nameFr: 'Châtain Foncé Lisse Élégance', nameAr: 'كستنائي داكن ناعم أنيق', image: '/images/perruques/mi-long/ml108.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml113', nameFr: 'Châtain Foncé Balayage Lisse', nameAr: 'كستنائي داكن ناعم بالياج', image: '/images/perruques/mi-long/ml113.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.8, reviews: 33, sold: 40, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml115', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/mi-long/ml115.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.6, reviews: 30, sold: 48, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml122', nameFr: 'Châtain Foncé Side Élégance', nameAr: 'كستنائي داكن جانبي أنيق', image: '/images/perruques/mi-long/ml122.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.5, reviews: 25, sold: 42, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml124', nameFr: 'Balayage Châtain Foncé Lisse', nameAr: 'كستنائي داكن ناعم بالياج', image: '/images/perruques/mi-long/ml124.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.7, reviews: 35, sold: 38, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml125', nameFr: 'Balayage Châtain Side Élégance', nameAr: 'كستنائي بالياج جانبي أنيق', image: '/images/perruques/mi-long/ml125.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.8, reviews: 32, sold: 45, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml129', nameFr: 'Châtain Foncé Vague Glamour', nameAr: 'كستنائي داكن مموج جلامور', image: '/images/perruques/mi-long/ml129.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.6, reviews: 28, sold: 50, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml130', nameFr: 'Châtain Foncé Vague Side', nameAr: 'كستنائي داكن مموج جانبي', image: '/images/perruques/mi-long/ml130.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.5, reviews: 26, sold: 42, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml133', nameFr: 'Frange Châtain Foncé Lisse', nameAr: 'غرة كستنائية داكنة ناعمة', image: '/images/perruques/mi-long/ml133.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 485, rating: 4.7, reviews: 30, sold: 40, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml135', nameFr: 'Balayage Châtain Foncé Vague', nameAr: 'كستنائي داكن مموج بالياج', image: '/images/perruques/mi-long/ml135.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.8, reviews: 34, sold: 38, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml136', nameFr: 'Balayage Châtain Foncé Soyeux', nameAr: 'كستنائي داكن حريري بالياج', image: '/images/perruques/mi-long/ml136.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.6, reviews: 32, sold: 42, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml139', nameFr: 'Châtain Foncé Vague Intense', nameAr: 'كستنائي داكن مموج كثيف', image: '/images/perruques/mi-long/ml139.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml142', nameFr: 'Balayage Châtain Face Framing', nameAr: 'كستنائي بالياج إطار الوجه', image: '/images/perruques/mi-long/ml142.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.8, reviews: 35, sold: 40, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml143', nameFr: 'Balayage Châtain Close-up', nameAr: 'كستنائي بالياج لقرب', image: '/images/perruques/mi-long/ml143.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 490, rating: 4.5, reviews: 30, sold: 42, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml144', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن مموج بريستيج', image: '/images/perruques/mi-long/ml144.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.6, reviews: 28, sold: 48, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml152', nameFr: 'Châtain Foncé Lisse Élégance', nameAr: 'كستنائي داكن ناعم أنيق', image: '/images/perruques/mi-long/ml152.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml182', nameFr: 'Châtain Foncé Lisse', nameAr: 'كستنائي داكن ناعم', image: '/images/perruques/mi-long/ml182.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.5, reviews: 25, sold: 48, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml185', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/mi-long/ml185.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml196', nameFr: 'Châtain Foncé Vague Luxe', nameAr: 'كستنائي داكن موجات فاخرة', image: '/images/perruques/mi-long/ml196.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 470, rating: 4.7, reviews: 33, sold: 45, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml197', nameFr: 'Châtain Foncé Vague Volume', nameAr: 'كستنائي داكن مموج كثيف', image: '/images/perruques/mi-long/ml197.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 465, rating: 4.6, reviews: 29, sold: 41, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml198', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/mi-long/ml198.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 478, rating: 4.8, reviews: 38, sold: 50, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml199', nameFr: 'Châtain Foncé Frange Soyeuse', nameAr: 'كستنائي داكن غرة حريرية', image: '/images/perruques/mi-long/ml199.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 452, rating: 4.5, reviews: 26, sold: 36, stock: 54, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml200', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن مموج بريستيج', image: '/images/perruques/mi-long/ml200.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 485, rating: 4.7, reviews: 35, sold: 48, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml201', nameFr: 'Châtain Foncé Lisse Dégradé', nameAr: 'كستنائي داكن ناعم متدرج', image: '/images/perruques/mi-long/ml201.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 458, rating: 4.6, reviews: 30, sold: 42, stock: 53, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml202', nameFr: 'Châtain Foncé Lisse Glamour', nameAr: 'كستنائي داكن ناعم جلامور', image: '/images/perruques/mi-long/ml202.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 468, rating: 4.8, reviews: 34, sold: 46, stock: 49, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml203', nameFr: 'Châtain Foncé Lisse Premium', nameAr: 'كستنائي داكن ناعم بريميوم', image: '/images/perruques/mi-long/ml203.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 460, rating: 4.5, reviews: 25, sold: 39, stock: 56, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml204', nameFr: 'Châtain Foncé Vague Intense', nameAr: 'كستنائي داكن مموج كثيف', image: '/images/perruques/mi-long/ml204.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 475, rating: 4.7, reviews: 32, sold: 44, stock: 51, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml205', nameFr: 'Châtain Foncé Vague Douce', nameAr: 'كستنائي داكن موجات ناعمة', image: '/images/perruques/mi-long/ml205.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 466, rating: 4.6, reviews: 28, sold: 40, stock: 54, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml206', nameFr: 'Châtain Foncé Frange Rideau', nameAr: 'كستنائي داكن غرة ستائرية', image: '/images/perruques/mi-long/ml206.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 472, rating: 4.8, reviews: 37, sold: 49, stock: 47, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml207', nameFr: 'Châtain Foncé Vague Duo Festive', nameAr: 'كستنائي داكن مموج ثنائي', image: '/images/perruques/mi-long/ml207.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 480, rating: 4.7, reviews: 31, sold: 43, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml208', nameFr: 'Châtain Foncé Lisse Soyeux', nameAr: 'كستنائي داكن ناعم حريري', image: '/images/perruques/mi-long/ml208.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 455, rating: 4.5, reviews: 23, sold: 37, stock: 57, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml209', nameFr: 'Châtain Foncé Vague Brushing', nameAr: 'كستنائي داكن موجات بروشينغ', image: '/images/perruques/mi-long/ml209.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 488, rating: 4.8, reviews: 40, sold: 52, stock: 45, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml210', nameFr: 'Châtain Foncé Vague Naturel', nameAr: 'كستنائي داكن مموج طبيعي', image: '/images/perruques/mi-long/ml210.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 463, rating: 4.6, reviews: 27, sold: 41, stock: 53, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'ml021', nameFr: 'Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم', image: '/images/perruques/mi-long/ml021.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 407, rating: 4.2, reviews: 10, sold: 63, stock: 45, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml022', nameFr: 'Châtain Miel Ondulé', nameAr: 'كستنائي عسلي مموج', image: '/images/perruques/mi-long/ml022.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 451, rating: 4.3, reviews: 21, sold: 48, stock: 63, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml023', nameFr: 'Châtain Doré Balayage', nameAr: 'كستنائي ذهبي بالياج', image: '/images/perruques/mi-long/ml023.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 440, rating: 4.2, reviews: 39, sold: 37, stock: 63, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml024', nameFr: 'Châtain Caramel Vagues', nameAr: 'كستنائي كراميل موجات', image: '/images/perruques/mi-long/ml024.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 458, rating: 4.1, reviews: 16, sold: 27, stock: 58, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml025', nameFr: 'Châtain Beige Satiné', nameAr: 'كستنائي بيج حريري', image: '/images/perruques/mi-long/ml025.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 471, rating: 4.5, reviews: 55, sold: 49, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml026', nameFr: 'Châtain Moka Doux', nameAr: 'كستنائي موكا ناعم', image: '/images/perruques/mi-long/ml026.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 474, rating: 4.4, reviews: 22, sold: 20, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml027', nameFr: 'Châtain Soleil Volume', nameAr: 'كستنائي شمسي كثيف', image: '/images/perruques/mi-long/ml027.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 463, rating: 4.1, reviews: 11, sold: 67, stock: 38, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml028', nameFr: 'Châtain Nude Lisse', nameAr: 'كستنائي عاري ناعم', image: '/images/perruques/mi-long/ml028.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 419, rating: 4.6, reviews: 51, sold: 39, stock: 54, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml029', nameFr: 'Châtain Crème Bouclé', nameAr: 'كستنائي كريمي مجعد', image: '/images/perruques/mi-long/ml029.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 408, rating: 4.4, reviews: 46, sold: 41, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml030', nameFr: 'Châtain Rosé Mèches', nameAr: 'كستنائي وردي خصل', image: '/images/perruques/mi-long/ml030.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 432, rating: 5.0, reviews: 8, sold: 55, stock: 58, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml031', nameFr: 'Châtain Latte Glamour', nameAr: 'كستنائي لاتيه جلامور', image: '/images/perruques/mi-long/ml031.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 414, rating: 4.7, reviews: 42, sold: 60, stock: 43, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml032', nameFr: 'Châtain Praline Ondulé', nameAr: 'كستنائي برالين مموج', image: '/images/perruques/mi-long/ml032.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 443, rating: 4.1, reviews: 35, sold: 22, stock: 49, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml064', nameFr: 'Châtain Lisse Naturel', nameAr: 'كستنائي ناعم طبيعي', image: '/images/perruques/mi-long/ml064.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 397, rating: 5.0, reviews: 38, sold: 49, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml065', nameFr: 'Châtain Soyeux Élégance', nameAr: 'كستنائي حريري أناقة', image: '/images/perruques/mi-long/ml065.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 503, rating: 4.5, reviews: 45, sold: 62, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml068', nameFr: 'Châtain Ondulé Lumière', nameAr: 'كستنائي مموج لامع', image: '/images/perruques/mi-long/ml068.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 390, rating: 4.4, reviews: 49, sold: 47, stock: 65, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml104', nameFr: 'Châtain Vague Glamour', nameAr: 'كستنائي موجة جلامور', image: '/images/perruques/mi-long/ml104.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 508, rating: 4.8, reviews: 20, sold: 42, stock: 59, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml109', nameFr: 'Châtain Lisse Soyeux', nameAr: 'كستنائي ناعم حريري', image: '/images/perruques/mi-long/ml109.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 465, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml123', nameFr: 'Châtain Lisse Élégance', nameAr: 'كستنائي ناعم أنيق', image: '/images/perruques/mi-long/ml123.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 465, rating: 4.6, reviews: 30, sold: 42, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml137', nameFr: 'Balayage Châtain Lisse', nameAr: 'كستنائي ناعم بالياج', image: '/images/perruques/mi-long/ml137.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml138', nameFr: 'Châtain Clair Vague', nameAr: 'كستنائي فاتح مموج', image: '/images/perruques/mi-long/ml138.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 465, rating: 4.5, reviews: 25, sold: 48, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml141', nameFr: 'Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم', image: '/images/perruques/mi-long/ml141.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 465, rating: 4.6, reviews: 28, sold: 42, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml157', nameFr: 'Châtain Balayage Lisse', nameAr: 'كستنائي بالياج ناعم', image: '/images/perruques/mi-long/ml157.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.7, reviews: 28, sold: 42, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml169', nameFr: 'Châtain Vague Festive', nameAr: 'كستنائي مموج احتفالي', image: '/images/perruques/mi-long/ml169.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 475, rating: 4.5, reviews: 25, sold: 50, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml172', nameFr: 'Châtain Foncé Festive', nameAr: 'كستنائي داكن احتفالي', image: '/images/perruques/mi-long/ml172.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 475, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml174', nameFr: 'Châtain Balayage Élégance', nameAr: 'كستنائي بالياج أنيق', image: '/images/perruques/mi-long/ml174.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml180', nameFr: 'Châtain Balayage Vague', nameAr: 'كستنائي بالياج مموج', image: '/images/perruques/mi-long/ml180.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.7, reviews: 30, sold: 45, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml183', nameFr: 'Châtain Balayage Soyeux', nameAr: 'كستنائي بالياج حريري', image: '/images/perruques/mi-long/ml183.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml184', nameFr: 'Châtain sur Modèle Élégance', nameAr: 'كستنائي على عارضة أنيقة', image: '/images/perruques/mi-long/ml184.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 475, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml186', nameFr: 'Châtain sur Modèle Glamour', nameAr: 'كستنائي على عارضة جلامور', image: '/images/perruques/mi-long/ml186.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 475, rating: 4.7, reviews: 28, sold: 48, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml211', nameFr: 'Châtain Crépu Volume Naturel', nameAr: 'كستنائي مجعد كثيف طبيعي', image: '/images/perruques/mi-long/ml211.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 495, rating: 4.6, reviews: 29, sold: 40, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml212', nameFr: 'Châtain Lisse Satiné', nameAr: 'كستنائي ناعم حريري', image: '/images/perruques/mi-long/ml212.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 470, rating: 4.7, reviews: 33, sold: 45, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml213', nameFr: 'Châtain Cuivré Lisse Élégance', nameAr: 'كستنائي نحاسي ناعم أنيق', image: '/images/perruques/mi-long/ml213.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 482, rating: 4.8, reviews: 36, sold: 48, stock: 47, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml214', nameFr: 'Châtain Frisé Glamour', nameAr: 'كستنائي مجعد جلامور', image: '/images/perruques/mi-long/ml214.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 498, rating: 4.5, reviews: 26, sold: 35, stock: 42, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml215', nameFr: 'Châtain Cendré Lisse Premium', nameAr: 'كستنائي رمادي ناعم بريميوم', image: '/images/perruques/mi-long/ml215.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 490, rating: 4.7, reviews: 34, sold: 46, stock: 49, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml216', nameFr: 'Châtain Clair Lisse Luxe', nameAr: 'كستنائي فاتح ناعم فاخر', image: '/images/perruques/mi-long/ml216.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 486, rating: 4.6, reviews: 30, sold: 42, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml217', nameFr: 'Châtain Vague Brushing', nameAr: 'كستنائي موجات بروشينغ', image: '/images/perruques/mi-long/ml217.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 492, rating: 4.8, reviews: 38, sold: 50, stock: 46, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml218', nameFr: 'Châtain Lisse Longueur Prestige', nameAr: 'كستنائي ناعم طويل بريستيج', image: '/images/perruques/mi-long/ml218.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 478, rating: 4.6, reviews: 28, sold: 39, stock: 53, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml219', nameFr: 'Châtain Frange Duo Douceur', nameAr: 'كستنائي غرة ثنائي ناعم', image: '/images/perruques/mi-long/ml219.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 474, rating: 4.5, reviews: 24, sold: 36, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml220', nameFr: 'Châtain Vague Caramel', nameAr: 'كستنائي موجات كراميل', image: '/images/perruques/mi-long/ml220.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 488, rating: 4.7, reviews: 32, sold: 44, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml221', nameFr: 'Châtain Vague Miel Glamour', nameAr: 'كستنائي موجات عسلية جلامور', image: '/images/perruques/mi-long/ml221.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 494, rating: 4.8, reviews: 37, sold: 49, stock: 45, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml222', nameFr: 'Châtain Porté Naturel', nameAr: 'كستنائي مطبق طبيعي', image: '/images/perruques/mi-long/ml222.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 500, rating: 4.7, reviews: 35, sold: 47, stock: 43, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml223', nameFr: 'Châtain Lisse Chocolat', nameAr: 'كستنائي ناعم شوكولاتة', image: '/images/perruques/mi-long/ml223.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 480, rating: 4.6, reviews: 31, sold: 43, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'ml055', nameFr: 'Rouge Cuivré Frange Glamour', nameAr: 'شعر أحمر نحاسي غرة جلامور', image: '/images/perruques/mi-long/ml055.jpg', typeFr: 'Perruque Longue — Rouge', typeAr: 'باروكة طويلة — أحمر', basePrice: 460, rating: 4.8, reviews: 15, sold: 25, stock: 40, category: 'red', categoryFr: 'Rouge', categoryAr: 'أحمر' },
  { id: 'ml041', nameFr: 'Balayage Blond Châtain', nameAr: 'بالياج أشقر كستنائي', image: '/images/perruques/mi-long/ml041.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 508, rating: 4.8, reviews: 16, sold: 54, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml042', nameFr: 'Balayage Miel Intense', nameAr: 'بالياج عسلي كثيف', image: '/images/perruques/mi-long/ml042.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 510, rating: 4.2, reviews: 41, sold: 67, stock: 54, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml043', nameFr: 'Highlight Doré Lisse', nameAr: 'هايلايت ذهبي ناعم', image: '/images/perruques/mi-long/ml043.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 494, rating: 5.0, reviews: 42, sold: 60, stock: 58, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml044', nameFr: 'Balayage Caramel Glamour', nameAr: 'بالياج كراميل جلامور', image: '/images/perruques/mi-long/ml044.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 465, rating: 4.7, reviews: 33, sold: 54, stock: 55, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml051', nameFr: 'Highlight Balayage Floral', nameAr: 'هايلايت بالياج زهري', image: '/images/perruques/mi-long/ml051.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 520, rating: 4.7, reviews: 19, sold: 31, stock: 44, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml052', nameFr: 'Highlight Racine Dorée', nameAr: 'هايلايت جذور ذهبية', image: '/images/perruques/mi-long/ml052.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 515, rating: 4.4, reviews: 24, sold: 28, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml054', nameFr: 'Highlight Mèches Lumière', nameAr: 'هايلايت خصل نورانية', image: '/images/perruques/mi-long/ml054.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 505, rating: 4.6, reviews: 22, sold: 33, stock: 46, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml066', nameFr: 'Highlight Balayage Trio', nameAr: 'هايلايت بالياج ثلاثي', image: '/images/perruques/mi-long/ml066.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 390, rating: 4.2, reviews: 36, sold: 56, stock: 53, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml069', nameFr: 'Highlight Blond Racines', nameAr: 'هايلايت أشقر جذور', image: '/images/perruques/mi-long/ml069.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 495, rating: 4.3, reviews: 42, sold: 29, stock: 64, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml071', nameFr: 'Highlight Doré Ondulé', nameAr: 'هايلايت ذهبي مموج', image: '/images/perruques/mi-long/ml071.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 497, rating: 4.3, reviews: 45, sold: 45, stock: 63, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml072', nameFr: 'Highlight Miel Vagues', nameAr: 'هايلايت عسلي موجات', image: '/images/perruques/mi-long/ml072.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 451, rating: 4.1, reviews: 16, sold: 22, stock: 43, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml077', nameFr: 'Highlight Floral Balayage', nameAr: 'هايلايت زهري بالياج', image: '/images/perruques/mi-long/ml077.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 407, rating: 4.6, reviews: 49, sold: 47, stock: 59, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml110', nameFr: 'Diptyque Balayage Mixte', nameAr: 'ثنائي بالياج مختلط', image: '/images/perruques/mi-long/ml110.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 495, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml111', nameFr: 'Balayage Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم بالياج', image: '/images/perruques/mi-long/ml111.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 490, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml145', nameFr: 'Balayage Châtain Clair Élégance', nameAr: 'كستنائي فاتح بالياج أنيق', image: '/images/perruques/mi-long/ml145.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 490, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml224', nameFr: 'Balayage Cendré Duo Prestige', nameAr: 'بالياج رمادي ثنائي بريستيج', image: '/images/perruques/mi-long/ml224.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 505, rating: 4.7, reviews: 34, sold: 46, stock: 44, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml225', nameFr: 'Balayage Blond Brushing Luxe', nameAr: 'بالياج أشقر بروشينغ فاخر', image: '/images/perruques/mi-long/ml225.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 512, rating: 4.8, reviews: 39, sold: 51, stock: 42, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml226', nameFr: 'Balayage Miel Vague Élégance', nameAr: 'بالياج عسلي مموج أنيق', image: '/images/perruques/mi-long/ml226.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 508, rating: 4.7, reviews: 35, sold: 47, stock: 45, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml227', nameFr: 'Balayage Caramel Volume', nameAr: 'بالياج كراميل كثيف', image: '/images/perruques/mi-long/ml227.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 502, rating: 4.6, reviews: 30, sold: 42, stock: 48, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml228', nameFr: 'Balayage Blond Glamour', nameAr: 'بالياج أشقر جلامور', image: '/images/perruques/mi-long/ml228.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 515, rating: 4.8, reviews: 41, sold: 53, stock: 40, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml229', nameFr: 'Ombré Blond Trio Signature', nameAr: 'أومبريه أشقر ثلاثي مميز', image: '/images/perruques/mi-long/ml229.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 510, rating: 4.7, reviews: 33, sold: 45, stock: 43, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml230', nameFr: 'Balayage Cendré Trio Élégance', nameAr: 'بالياج رمادي ثلاثي أنيق', image: '/images/perruques/mi-long/ml230.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 506, rating: 4.6, reviews: 29, sold: 41, stock: 46, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml231', nameFr: 'Balayage Doré Vague Prestige', nameAr: 'بالياج ذهبي مموج بريستيج', image: '/images/perruques/mi-long/ml231.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 518, rating: 4.8, reviews: 42, sold: 54, stock: 39, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'xl021', nameFr: 'Balayage Cendré Porté Prestige', nameAr: 'بالياج رمادي مطبق بريستيج', image: '/images/perruques/extra-long/xl021.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 670, rating: 4.8, reviews: 42, sold: 54, stock: 37, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'xl022', nameFr: 'Balayage Cendré Porté Élégance', nameAr: 'بالياج رمادي مطبق أنيق', image: '/images/perruques/extra-long/xl022.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 665, rating: 4.7, reviews: 37, sold: 49, stock: 40, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'ml001', nameFr: 'Blond Balayage Lumière', nameAr: 'شعر أشقر بالياج لامع', image: '/images/perruques/mi-long/ml001.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 501, rating: 4.1, reviews: 55, sold: 29, stock: 42, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml002', nameFr: 'Blond Miel Ondulé', nameAr: 'شعر عسلي مموج', image: '/images/perruques/mi-long/ml002.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 448, rating: 4.1, reviews: 14, sold: 55, stock: 58, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml003', nameFr: 'Blond Sable Glamour', nameAr: 'شعر رملي جلامور', image: '/images/perruques/mi-long/ml003.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 489, rating: 4.1, reviews: 35, sold: 14, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml004', nameFr: 'Blond Beige Vagues', nameAr: 'شعر بيج موجات', image: '/images/perruques/mi-long/ml004.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 431, rating: 4.2, reviews: 40, sold: 50, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml005', nameFr: 'Blond Doré Intense', nameAr: 'شعر ذهبي كثيف', image: '/images/perruques/mi-long/ml005.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 491, rating: 4.2, reviews: 49, sold: 56, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml006', nameFr: 'Blond Platine Soyeux', nameAr: 'شعر بلاتيني حريري', image: '/images/perruques/mi-long/ml006.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 473, rating: 4.2, reviews: 45, sold: 29, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml007', nameFr: 'Blond Crème Bouclé', nameAr: 'شعر كريمي مجعد', image: '/images/perruques/mi-long/ml007.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 420, rating: 4.8, reviews: 18, sold: 56, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml008', nameFr: 'Blond Champagne Luxe', nameAr: 'شعر شامبانيا فاخر', image: '/images/perruques/mi-long/ml008.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 463, rating: 4.3, reviews: 21, sold: 60, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml009', nameFr: 'Blond Nude Élégant', nameAr: 'شعر عاري أنيق', image: '/images/perruques/mi-long/ml009.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 433, rating: 4.1, reviews: 14, sold: 34, stock: 62, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml010', nameFr: 'Blond Cendré Naturel', nameAr: 'شعر رمادي طبيعي', image: '/images/perruques/mi-long/ml010.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 464, rating: 4.6, reviews: 10, sold: 58, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml011', nameFr: 'Blond Pêche Doux', nameAr: 'شعر خوخي ناعم', image: '/images/perruques/mi-long/ml011.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 488, rating: 4.1, reviews: 32, sold: 17, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml012', nameFr: 'Blond Ivoire Lisse', nameAr: 'شعر عاجي ناعم', image: '/images/perruques/mi-long/ml012.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 457, rating: 4.8, reviews: 47, sold: 68, stock: 62, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml013', nameFr: 'Blond Solaire Volume', nameAr: 'شعر شمسي كثيف', image: '/images/perruques/mi-long/ml013.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 466, rating: 4.6, reviews: 53, sold: 16, stock: 36, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml014', nameFr: 'Blond Vanille Balayage', nameAr: 'شعر فانيليا بالياج', image: '/images/perruques/mi-long/ml014.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 504, rating: 4.2, reviews: 26, sold: 17, stock: 62, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml015', nameFr: 'Blond Opale Mèches', nameAr: 'شعر أوبال خصل', image: '/images/perruques/mi-long/ml015.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 449, rating: 4.9, reviews: 32, sold: 29, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml016', nameFr: 'Blond Rosé Ondulé', nameAr: 'شعر وردي مموج', image: '/images/perruques/mi-long/ml016.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 501, rating: 4.8, reviews: 18, sold: 35, stock: 46, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml017', nameFr: 'Blond Marbre Premium', nameAr: 'شعر رخامي بريميوم', image: '/images/perruques/mi-long/ml017.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 446, rating: 4.7, reviews: 52, sold: 55, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml018', nameFr: 'Blond Toffee Vagues', nameAr: 'شعر توفي موجات', image: '/images/perruques/mi-long/ml018.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 429, rating: 4.6, reviews: 18, sold: 46, stock: 58, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml019', nameFr: 'Blond Nacré Lumière', nameAr: 'شعر لؤلؤي لامع', image: '/images/perruques/mi-long/ml019.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 451, rating: 4.2, reviews: 32, sold: 29, stock: 64, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml020', nameFr: 'Blond Naturel Glamour', nameAr: 'شعر طبيعي أشقر جلامور', image: '/images/perruques/mi-long/ml020.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 501, rating: 4.7, reviews: 22, sold: 55, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml050', nameFr: 'Blond Soleil Royal', nameAr: 'شعر أشقر شمسي ملكي', image: '/images/perruques/mi-long/ml050.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.6, reviews: 33, sold: 42, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml053', nameFr: 'Blond Platine Lisse Élégance', nameAr: 'شعر بلاتيني ناعم أناقة', image: '/images/perruques/mi-long/ml053.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.5, reviews: 30, sold: 38, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml073', nameFr: 'Blond Bouclé Volume', nameAr: 'شعر أشقر مجعد كثيف', image: '/images/perruques/mi-long/ml073.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 493, rating: 4.7, reviews: 20, sold: 13, stock: 41, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml074', nameFr: 'Blond Curly Glamour', nameAr: 'شعر أشقر مجعد جلامور', image: '/images/perruques/mi-long/ml074.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 390, rating: 4.3, reviews: 55, sold: 47, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml075', nameFr: 'Blond Bouclé Back', nameAr: 'شعر أشقر مجعد خلفي', image: '/images/perruques/mi-long/ml075.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 455, rating: 4.2, reviews: 25, sold: 63, stock: 58, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml076', nameFr: 'Blond Curly Prestige', nameAr: 'شعر أشقر مجعد بريستيج', image: '/images/perruques/mi-long/ml076.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 513, rating: 4.5, reviews: 26, sold: 13, stock: 46, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml078', nameFr: 'Blond Duo Front', nameAr: 'شعر أشقر ثنائي أمامي', image: '/images/perruques/mi-long/ml078.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 418, rating: 4.6, reviews: 41, sold: 31, stock: 57, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml079', nameFr: 'Blond Duo Back', nameAr: 'شعر أشقر ثنائي خلفي', image: '/images/perruques/mi-long/ml079.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 445, rating: 4.5, reviews: 18, sold: 70, stock: 61, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml080', nameFr: 'Blond Soleil Lumière', nameAr: 'شعر أشقر شمسي لامع', image: '/images/perruques/mi-long/ml080.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 432, rating: 4.9, reviews: 30, sold: 63, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml081', nameFr: 'Blond Platine Lisse', nameAr: 'شعر أشقر بلاتيني ناعم', image: '/images/perruques/mi-long/ml081.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 457, rating: 5.0, reviews: 52, sold: 49, stock: 43, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml082', nameFr: 'Blond Ondulé Élégance', nameAr: 'شعر أشقر مموج أناقة', image: '/images/perruques/mi-long/ml082.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 520, rating: 4.4, reviews: 17, sold: 22, stock: 57, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml083', nameFr: 'Blond Soyeux Lumière', nameAr: 'شعر أشقر حريري لامع', image: '/images/perruques/mi-long/ml083.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 428, rating: 4.5, reviews: 20, sold: 56, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml084', nameFr: 'Blond Vague Glamour', nameAr: 'شعر أشقر موجة جلامور', image: '/images/perruques/mi-long/ml084.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 436, rating: 4.3, reviews: 34, sold: 52, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml085', nameFr: 'Blond Lisse Prestige', nameAr: 'شعر أشقر ناعم بريستيج', image: '/images/perruques/mi-long/ml085.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 461, rating: 4.3, reviews: 11, sold: 57, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml086', nameFr: 'Blond Platine Soyeux', nameAr: 'شعر أشقر بلاتيني حريري', image: '/images/perruques/mi-long/ml086.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 432, rating: 4.4, reviews: 18, sold: 19, stock: 43, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml087', nameFr: 'Blond Lisse Royal', nameAr: 'شعر أشقر ناعم ملكي', image: '/images/perruques/mi-long/ml087.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 425, rating: 4.2, reviews: 29, sold: 64, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml088', nameFr: 'Blond Lisse Naturel', nameAr: 'شعر أشقر ناعم طبيعي', image: '/images/perruques/mi-long/ml088.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 453, rating: 4.6, reviews: 26, sold: 30, stock: 51, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml089', nameFr: 'Blond Vague Lumière', nameAr: 'شعر أشقر موجة لامعة', image: '/images/perruques/mi-long/ml089.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 429, rating: 4.6, reviews: 35, sold: 51, stock: 47, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml090', nameFr: 'Blond Balayage Soyeux', nameAr: 'شعر أشقر بالياج حريري', image: '/images/perruques/mi-long/ml090.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 514, rating: 4.5, reviews: 14, sold: 33, stock: 56, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml094', nameFr: 'Blond Frange Élégance', nameAr: 'شعر أشقر غرة أنيقة', image: '/images/perruques/mi-long/ml094.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 469, rating: 4.6, reviews: 20, sold: 22, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml097', nameFr: 'Blond Frange Premium', nameAr: 'شعر أشقر غرة بريميوم', image: '/images/perruques/mi-long/ml097.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 464, rating: 4.6, reviews: 42, sold: 21, stock: 64, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml098', nameFr: 'Blond Back Lisse', nameAr: 'شعر أشقر خلفي ناعم', image: '/images/perruques/mi-long/ml098.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 512, rating: 4.8, reviews: 16, sold: 32, stock: 53, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml099', nameFr: 'Blond Frange Glamour', nameAr: 'شعر أشقر غرة جلامور', image: '/images/perruques/mi-long/ml099.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 456, rating: 4.5, reviews: 24, sold: 56, stock: 38, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml100', nameFr: 'Blond Back Soyeux', nameAr: 'شعر أشقر خلفي حريري', image: '/images/perruques/mi-long/ml100.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 442, rating: 4.1, reviews: 37, sold: 27, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml101', nameFr: 'Blond Lisse Élégance', nameAr: 'شعر أشقر ناعم أناقة', image: '/images/perruques/mi-long/ml101.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 502, rating: 4.9, reviews: 24, sold: 62, stock: 47, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml102', nameFr: 'Blond Naturel Soyeux', nameAr: 'شعر أشقر طبيعي حريري', image: '/images/perruques/mi-long/ml102.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 391, rating: 4.7, reviews: 42, sold: 16, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml105', nameFr: 'Blond Platine Royal', nameAr: 'شعر أشقر بلاتيني ملكي', image: '/images/perruques/mi-long/ml105.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 494, rating: 4.5, reviews: 12, sold: 45, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml106', nameFr: 'Diptyque Blond Mixte Élégance', nameAr: 'ثنائي أشقر مختلط أنيق', image: '/images/perruques/mi-long/ml106.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml107', nameFr: 'Diptyque Blond Mixte Glamour', nameAr: 'ثنائي أشقر مختلط جلامور', image: '/images/perruques/mi-long/ml107.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml114', nameFr: 'Blond Vague Volume Glamour', nameAr: 'أشقر مموج بحجم جلامور', image: '/images/perruques/mi-long/ml114.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 30, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml116', nameFr: 'Blond Balayage Arrière Soyeux', nameAr: 'أشقر بالياج خلفي حريري', image: '/images/perruques/mi-long/ml116.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.7, reviews: 28, sold: 42, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml120', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/mi-long/ml120.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.5, reviews: 25, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml121', nameFr: 'Blond Vague Douce', nameAr: 'أشقر مموج ناعم', image: '/images/perruques/mi-long/ml121.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 28, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml126', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/mi-long/ml126.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 30, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml127', nameFr: 'Blond Face Framing Glamour', nameAr: 'أشقر إطار الوجه جلامور', image: '/images/perruques/mi-long/ml127.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml128', nameFr: 'Diptyque Blond Vague Mixte', nameAr: 'ثنائي أشقر مموج مختلط', image: '/images/perruques/mi-long/ml128.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml132', nameFr: 'Diptyque Frange Mixte', nameAr: 'ثنائي غرة مختلطة', image: '/images/perruques/mi-long/ml132.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.7, reviews: 30, sold: 42, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml134', nameFr: 'Frange Blonde Lisse Élégance', nameAr: 'غرة أشقر ناعمة أنيقة', image: '/images/perruques/mi-long/ml134.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml140', nameFr: 'Balayage Blond Vague', nameAr: 'أشقر مموج بالياج', image: '/images/perruques/mi-long/ml140.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml146', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/mi-long/ml146.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml147', nameFr: 'Blond Balayage Vague', nameAr: 'أشقر مموج بالياج', image: '/images/perruques/mi-long/ml147.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml148', nameFr: 'Blond Vague Arrière', nameAr: 'أشقر مموج خلفي', image: '/images/perruques/mi-long/ml148.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.5, reviews: 25, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml149', nameFr: 'Blond Vague Glamour', nameAr: 'أشقر مموج جلامور', image: '/images/perruques/mi-long/ml149.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml150', nameFr: 'Blond Vague Douce', nameAr: 'أشقر مموج ناعم', image: '/images/perruques/mi-long/ml150.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 28, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml151', nameFr: 'Frange Blonde Balayage', nameAr: 'غرة أشقر بالياج', image: '/images/perruques/mi-long/ml151.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 42, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml153', nameFr: 'Blond Vague Volume', nameAr: 'أشقر مموج بحجم', image: '/images/perruques/mi-long/ml153.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.5, reviews: 25, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml154', nameFr: 'Blond Balayage Close-up', nameAr: 'أشقر بالياج لقرب', image: '/images/perruques/mi-long/ml154.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml155', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/mi-long/ml155.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 28, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml156', nameFr: 'Blond Vague Prestige', nameAr: 'أشقر مموج بريستيج', image: '/images/perruques/mi-long/ml156.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.8, reviews: 32, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml160', nameFr: 'Blond Vague Arrière Soyeux', nameAr: 'أشقر مموج خلفي حريري', image: '/images/perruques/mi-long/ml160.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 30, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml162', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/mi-long/ml162.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 28, sold: 42, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml164', nameFr: 'Blond Balayage Vague Douce', nameAr: 'أشقر بالياج مموج ناعم', image: '/images/perruques/mi-long/ml164.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.5, reviews: 25, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml165', nameFr: 'Blond Face Framing Élégance', nameAr: 'أشقر إطار الوجه أنيق', image: '/images/perruques/mi-long/ml165.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.7, reviews: 30, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml166', nameFr: 'Blond Vague Volume Glamour', nameAr: 'أشقر مموج بحجم جلامور', image: '/images/perruques/mi-long/ml166.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 42, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml167', nameFr: 'Blond Balayage Top Élégance', nameAr: 'أشقر بالياج علوي أنيق', image: '/images/perruques/mi-long/ml167.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.6, reviews: 28, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml168', nameFr: 'Blond Vague Arrière Douce', nameAr: 'أشقر مموج خلفي ناعم', image: '/images/perruques/mi-long/ml168.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml170', nameFr: 'Blond Balayage Top Glamour', nameAr: 'أشقر بالياج علوي جلامور', image: '/images/perruques/mi-long/ml170.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml171', nameFr: 'Diptyque Blond Festive', nameAr: 'ثنائي أشقر احتفالي', image: '/images/perruques/mi-long/ml171.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml173', nameFr: 'Triptyque Blond Élégance', nameAr: 'ثلاثي أشقر أنيق', image: '/images/perruques/mi-long/ml173.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.5, reviews: 25, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml175', nameFr: 'Blond Lisse Élégance', nameAr: 'أشقر ناعم أنيق', image: '/images/perruques/mi-long/ml175.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml177', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/mi-long/ml177.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml179', nameFr: 'Blond sur Modèle Élégance', nameAr: 'أشقر على عارضة أنيقة', image: '/images/perruques/mi-long/ml179.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.8, reviews: 32, sold: 42, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml181', nameFr: 'Blond Balayage Lisse', nameAr: 'أشقر بالياج ناعم', image: '/images/perruques/mi-long/ml181.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.6, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml187', nameFr: 'Blond sur Modèle Glamour', nameAr: 'أشقر على عارضة جلامور', image: '/images/perruques/mi-long/ml187.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 485, rating: 4.6, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml188', nameFr: 'Blond avec Racines Foncées', nameAr: 'أشقر بجذور داكنة', image: '/images/perruques/mi-long/ml188.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml189', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/mi-long/ml189.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 30, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml190', nameFr: 'Blond Balayage Glamour', nameAr: 'أشقر بالياج جلامور', image: '/images/perruques/mi-long/ml190.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 490, rating: 4.6, reviews: 28, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml191', nameFr: 'Blond Vague Prestige', nameAr: 'أشقر مموج بريستيج', image: '/images/perruques/mi-long/ml191.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 475, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml232', nameFr: 'Blond Platine Lisse Racines', nameAr: 'أشقر بلاتيني ناعم بجذور', image: '/images/perruques/mi-long/ml232.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 515, rating: 4.7, reviews: 36, sold: 48, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml233', nameFr: 'Blond Beige Vague Luxe', nameAr: 'أشقر بيج موجات فاخرة', image: '/images/perruques/mi-long/ml233.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 508, rating: 4.8, reviews: 40, sold: 52, stock: 41, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml234', nameFr: 'Blond Sable Vague Douce', nameAr: 'أشقر رملي موجات ناعمة', image: '/images/perruques/mi-long/ml234.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 500, rating: 4.6, reviews: 31, sold: 43, stock: 47, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml235', nameFr: 'Blond Miel Vague Glamour', nameAr: 'أشقر عسلي مموج جلامور', image: '/images/perruques/mi-long/ml235.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 512, rating: 4.7, reviews: 35, sold: 47, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml236', nameFr: 'Blond Doré Vague Volume', nameAr: 'أشقر ذهبي مموج كثيف', image: '/images/perruques/mi-long/ml236.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 506, rating: 4.8, reviews: 38, sold: 50, stock: 43, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml237', nameFr: 'Blond Clair Lisse Prestige', nameAr: 'أشقر فاتح ناعم بريستيج', image: '/images/perruques/mi-long/ml237.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 498, rating: 4.6, reviews: 30, sold: 42, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml238', nameFr: 'Blond Cendré Vague Élégance', nameAr: 'أشقر رمادي مموج أنيق', image: '/images/perruques/mi-long/ml238.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 510, rating: 4.7, reviews: 34, sold: 46, stock: 46, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml239', nameFr: 'Blond Nacré Vague Premium', nameAr: 'أشقر لؤلؤي مموج بريميوم', image: '/images/perruques/mi-long/ml239.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 516, rating: 4.8, reviews: 41, sold: 53, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml240', nameFr: 'Blond Ombré Vague Signature', nameAr: 'أشقر أومبريه مموج مميز', image: '/images/perruques/mi-long/ml240.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 520, rating: 4.7, reviews: 37, sold: 49, stock: 38, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml241', nameFr: 'Blond Duo Vague Festive', nameAr: 'أشقر ثنائي مموج احتفالي', image: '/images/perruques/mi-long/ml241.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 504, rating: 4.6, reviews: 32, sold: 44, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'ml242', nameFr: 'Blond Vanille Vague Luxe', nameAr: 'أشقر فانيليا موجات فاخرة', image: '/images/perruques/mi-long/ml242.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 514, rating: 4.8, reviews: 39, sold: 51, stock: 42, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
];



/* ═══════════════════════════════════════════
   VARIANT OPTIONS (shared)
   ═══════════════════════════════════════════ */

const lengths = ['10 pouces', '12 pouces', '14 pouces', '16 pouces', '18 pouces'];
const densities = ['120%', '150%', '180%', '220%', '280%'];
const hairTypes = ['Lisses', 'Ondul\u00e9s', 'Cr\u00e9pus', 'Fris\u00e9s'];
const wigCaps = [
  '5\u00d75 Glueless Wig', '13\u00d74 Lace Front Wig', '13\u00d76 Lace Front Wig',
  '2\u00d76 Lace', '6\u00d76 Closure Wig', '7\u00d77 Closure Wig',
  '360\u00b0 Lace', 'Full Lace Wig', 'Silicone M\u00e9dicale', 'Silk M\u00e9dicale', 'Mono M\u00e9dicale',
];
const wigSizes = ['Standard', 'Taille S', 'Taille M', 'Taille L', 'Sur Mesure'];

const priceMap: Record<string, number> = {
  '10 pouces': -150, '12 pouces': -100, '14 pouces': -50, '16 pouces': 0, '18 pouces': 80,
};
const originalMap: Record<string, number> = {
  '10 pouces': -350, '12 pouces': -250, '14 pouces': -120, '16 pouces': 0, '18 pouces': 180,
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════ */

export default function PerruquesLong() {
  const { lang } = useLanguage();
  const { price: money } = useCurrency();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('product');

  const [mainIdx, setMainIdx] = useState(0);
  const [selLength, setSelLength] = useState('14 pouces');
  const [selDensity, setSelDensity] = useState('180%');
  const [selHairType, setSelHairType] = useState('Ondul\u00e9s');
  const [selCap, setSelCap] = useState('13\u00d76 Lace Front Wig');
  const [selSize, setSelSize] = useState('Standard');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0.5, y: 0.5 });
  const imgRef = useRef<HTMLDivElement>(null);

  const selectedProduct = products.find(p => p.id === selectedId);

  const basePrice = selectedProduct?.basePrice || 420;
  const price = basePrice + (priceMap[selLength] || 0);
  const original = (basePrice + 400) + (originalMap[selLength] || 0);
  const discount = Math.round((1 - price / original) * 100);

  useEffect(() => { window.scrollTo(0, 0); }, [selectedId]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    setZoomPos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
  };

  const handleAdd = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const openProduct = (id: string) => {
    setSearchParams({ product: id });
    setMainIdx(0);
    setSelLength('14 pouces');
    setSelDensity('180%');
    setSelHairType('Ondul\u00e9s');
    setSelCap('13\u00d76 Lace Front Wig');
    setSelSize('Standard');
    setQty(1);
  };

  const backToGrid = () => {
    setSearchParams({});
  };

  // Group products by category
  const grouped = products.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {} as Record<string, WigProduct[]>);

  /* ───── GRID VIEW ───── */
  if (!selectedProduct) {
    return (
      <div className="tb-textured" style={{ backgroundColor: 'var(--tb-bg)', fontFamily: "'Inter', sans-serif", minHeight: '100vh' }}>
        {/* Header */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-24 sm:pt-28 pb-3 sm:pb-4">
          <div className="flex items-center gap-2 text-xs mb-2 sm:mb-4" style={{ color: 'var(--tb-text-muted)' }}>
            <button onClick={() => navigate('/')} className="hover:text-[#d4a5a5] transition-colors">{tl(lang, { fr: 'Home', ar: 'الرئيسية' })}</button>
            <ChevronRight size={12} />
            <span>{tl(lang, { fr: 'Cheveux', ar: 'الشعر' })}</span>
            <ChevronRight size={12} />
            <span>{tl(lang, { fr: 'Perruques', ar: 'باروكات' })}</span>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--tb-text)' }}>{tl(lang, { fr: 'Longues' })}</span>
          </div>
          <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--tb-accent-text)', marginBottom: '8px' }}>
            {tl(lang, { fr: 'COLLECTION PERRUQUES LONGUES \u2014 242 MOD\u00c8LES', ar: '\u0645\u062c\u0645\u0648\u0639\u0629 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0627\u062a \u0627\u0644\u0637\u0648\u064a\u0644\u0629 \u2014 242 \u0645\u0648\u062f\u064a\u0644' })}
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--tb-accent-text)', lineHeight: 1.15, marginBottom: '8px' }}>
            {tl(lang, { fr: 'Perruques Longues', ar: '\u0628\u0627\u0631\u0648\u0643\u0627\u062a \u0637\u0648\u064a\u0644\u0629' })}
          </h1>
        </div>

        {/* Product Grid by Category */}
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 pb-20">
          {products.map((p, idx) => {
            // Show category header when category changes
            const showHeader = idx === 0 || p.category !== products[idx - 1].category;
            return (
              <div key={p.id}>
                {showHeader && (
                  <div className="mt-6 sm:mt-10 mb-3 sm:mb-4">
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 'clamp(1.3rem, 2.5vw, 1.8rem)', color: 'var(--tb-accent-text)' }}>
                      {tl(lang, { fr: p.categoryFr, ar: p.categoryAr })}
                    </h2>
                    <div style={{ width: '60px', height: '2px', backgroundColor: '#d4a5a5', marginTop: '6px' }} />
                  </div>
                )}
                {/* Product card: inline 2-col grid per category group */}
                {idx === 0 || p.category !== products[idx - 1].category ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {products.filter(q => q.category === p.category).map((q) => (
                      <div
                        key={q.id}
                        className="group cursor-pointer rounded-xl overflow-hidden"
                        style={{ backgroundColor: 'var(--tb-card)', transition: 'all 0.4s ease' }}
                        onClick={() => openProduct(q.id)}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.08)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <div className="relative tb-sheen overflow-hidden flex items-center justify-center" style={{ aspectRatio: '1/1.4', backgroundColor: 'var(--tb-surface)' }}>
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-xs font-semibold z-10" style={{ backgroundColor: 'rgba(255,255,255,0.85)', color: 'var(--tb-text-secondary)', fontSize: '10px', letterSpacing: '0.05em' }}>
                            {String(products.indexOf(q) + 1).padStart(2, '0')}
                          </span>
                          <img src={q.image} alt={tl(lang, { fr: q.nameFr, ar: q.nameAr })} className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                        </div>
                        <div className="p-2 sm:p-4">
                          <h3 className="text-xs sm:text-sm font-medium leading-snug mb-1 sm:mb-2" style={{ fontFamily: "'Inter', sans-serif", color: 'var(--tb-text)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.4 }}>
                            {tl(lang, { fr: q.nameFr, ar: q.nameAr })}
                          </h3>
                          <div className="flex items-center justify-between mb-1 sm:mb-2">
                            <span className="text-xs sm:text-base font-semibold" style={{ fontFamily: "'Inter', sans-serif", color: 'var(--tb-accent-text)' }}>
                              <span className="sm:hidden">{money(q.basePrice)}</span>
                              <span className="hidden sm:inline">{tl(lang, { fr: `\u00c0 partir de ${money(q.basePrice)}`, ar: `\u0627\u0628\u062a\u062f\u0627\u0621\u064b \u0645\u0646 ${money(q.basePrice)}`, tr: `${money(q.basePrice)} ba\u015flang\u0131\u00e7`, ru: `\u043e\u0442 ${money(q.basePrice)}`, de: `ab ${money(q.basePrice)}`, en: `from ${money(q.basePrice)}`, es: `desde ${money(q.basePrice)}`, it: `da ${money(q.basePrice)}` })}</span>
                            </span>
                          </div>
                          <button className="w-full py-1.5 sm:py-2.5 min-h-[44px] rounded-lg transition-colors duration-300" style={{ backgroundColor: '#3a1a2a', color: 'var(--tb-card)', fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '10px', letterSpacing: '0.04em', border: 'none', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#d4a5a5'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#3a1a2a'; }}>
                            <span className="sm:hidden">{tl(lang, { fr: 'Voir +', ar: '\u0639\u0631\u0636 \u0627\u0644\u0645\u0632\u064a\u062f' })}</span>
                            <span className="hidden sm:inline">{tl(lang, { fr: 'Voir le Produit', ar: '\u0639\u0631\u0636 \u0627\u0644\u0645\u0646\u062a\u062c' })}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <Footer />
      </div>
    );
  }

  /* ───── DETAIL VIEW ───── */
  const t = {
    length: tl(lang, { fr: 'Longueur', ar: '\u0627\u0644\u0637\u0648\u0644' }),
    density: tl(lang, { fr: 'Densit\u00e9', ar: '\u0627\u0644\u0643\u062b\u0627\u0641\u0629' }),
    hairType: tl(lang, { fr: 'Type de Cheveux', ar: '\u0646\u0648\u0639 \u0627\u0644\u0634\u0639\u0631' }),
    capType: tl(lang, { fr: 'Bonnet de Perruque', ar: '\u0642\u0628\u0639\u0629 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0629' }),
    wigSize: tl(lang, { fr: 'Taille de Perruque', ar: '\u062d\u062c\u0645 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0629' }),
    stock: tl(lang, { fr: 'disponibles', ar: '\u0645\u062a\u0648\u0641\u0631' }),
    addCart: tl(lang, { fr: 'Ajouter au Panier', ar: '\u0623\u0636\u064a\u0641\u064a \u0625\u0644\u0649 \u0627\u0644\u0633\u0644\u0629' }),
    buyNow: tl(lang, { fr: 'Acheter Maintenant', ar: '\u0627\u0634\u062a\u0631\u064a \u0627\u0644\u0622\u0646' }),
    info: tl(lang, { fr: 'Informations Produit', ar: '\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0644\u0645\u0646\u062a\u062c' }),
    descTitle: tl(lang, { fr: 'Description', ar: '\u0627\u0644\u0648\u0635\u0641' }),
    aiTitle: tl(lang, { fr: 'Aper\u00e7u du Produit', ar: '\u0646\u0638\u0631\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0646\u062a\u062c' }),
    shipping: tl(lang, { fr: 'Livraison gratuite', ar: '\u062a\u0648\u0635\u064a\u0644 \u0645\u062c\u0627\u0646\u064a' }),
    guarantee: tl(lang, { fr: 'Garantie 30 jours', ar: '\u0636\u0645\u0627\u0646 30 \u064a\u0648\u0645' }),
    back: tl(lang, { fr: 'Retour aux perruques', ar: '\u0627\u0644\u0639\u0648\u062f\u0629 \u0625\u0644\u0649 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0627\u062a' }),
  };

  /* The photos this wig actually has: the main shot, then any others grouped
     onto it. A product with one photo shows one, not the same one three
     times. */
  const images = [
    { src: selectedProduct.image, alt: selectedProduct.nameFr },
    ...(selectedProduct.gallery ?? []).map((src, i) => ({
      src,
      alt: `${selectedProduct.nameFr} - vue ${i + 2}`,
    })),
  ];

  const catLabel = tl(lang, { fr: selectedProduct.categoryFr, ar: selectedProduct.categoryAr });
  const name = tl(lang, { fr: selectedProduct.nameFr, ar: selectedProduct.nameAr });

  const specs = [
    { label: tl(lang, { fr: 'Mat\u00e9riau', ar: '\u0627\u0644\u0645\u0627\u062f\u0629' }), value: tl(lang, { fr: '100% Cheveux Humains Remy', ar: '100% \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a' })},
    { label: tl(lang, { fr: 'Type', ar: '\u0627\u0644\u0646\u0648\u0639' }), value: tl(lang, { fr: 'Ondul\u00e9s Glamour', ar: '\u0645\u0645\u0648\u062c \u0623\u0646\u064a\u0642' })},
    { label: tl(lang, { fr: 'Densit\u00e9', ar: '\u0627\u0644\u0643\u062b\u0627\u0641\u0629' }), value: '130% \u2013 280%' },
    { label: tl(lang, { fr: 'Longueur', ar: '\u0627\u0644\u0637\u0648\u0644' }), value: '10" \u2013 18"' },
    { label: tl(lang, { fr: 'Couleur', ar: '\u0627\u0644\u0644\u0648\u0646' }), value: catLabel },
    { label: tl(lang, { fr: 'Racines', ar: '\u0627\u0644\u062c\u0630\u0648\u0631' }), value: tl(lang, { fr: 'Fondues Naturelles', ar: '\u062c\u0630\u0648\u0631 \u0645\u062a\u062f\u0631\u062c\u0629 \u0637\u0628\u064a\u0639\u064a\u0629' })},
    { label: tl(lang, { fr: 'Lace', ar: '\u0627\u0644\u0644\u064a\u0633' }), value: 'HD Transparent Lace Front' },
    { label: tl(lang, { fr: 'Texture', ar: '\u0627\u0644\u0645\u0644\u0645\u0633' }), value: tl(lang, { fr: 'Souples Volumineuses', ar: '\u0646\u0627\u0639\u0645\u0629 \u0643\u062b\u064a\u0641\u0629' })},
    { label: tl(lang, { fr: 'Poids', ar: '\u0627\u0644\u0648\u0632\u0646' }), value: '140g \u2013 220g' },
  ];

  const descBlocks = tl(lang, {
    fr: [
    `Perruque Lace Front Premium ${name} \u2014 Qualit\u00e9 Haut de Gamme`,
    `Cette magnifique perruque longue de couleur ${catLabel.toLowerCase()} est confectionn\u00e9e avec des cheveux humains Remy de premi\u00e8re qualit\u00e9. Les fibres offrent une douceur soyeuse, une brillance naturelle et un mouvement fluide pour un r\u00e9sultat ultra-r\u00e9aliste.`,
    `La lace front HD transparente assure une int\u00e9gration parfaite et une ligne frontale discr\u00e8te. Densit\u00e9 personnalisable de 130% \u00e0 280%, longueurs disponibles de 10" \u00e0 18".`,
  ],
    ar: [
    `\u0628\u0627\u0631\u0648\u0643\u0629 \u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0628\u0631\u064a\u0645\u064a\u0648\u0645 ${name} \u2014 \u062c\u0648\u062f\u0629 \u0639\u0627\u0644\u064a\u0629`,
    `\u0647\u0630\u0647 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0629 \u0627\u0644\u0637\u0648\u064a\u0644\u0629 \u0627\u0644\u0631\u0627\u0626\u0639\u0629 \u0628\u0627\u0644\u0644\u0648\u0646 ${catLabel} \u0645\u0635\u0646\u0648\u0639\u0629 \u0645\u0646 \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0641\u0627\u0626\u0642 \u0627\u0644\u062c\u0648\u062f\u0629. \u062a\u0648\u0641\u0631 \u0627\u0644\u0623\u0644\u064a\u0627\u0641 \u0646\u0639\u0648\u0645\u0629 \u062d\u0631\u064a\u0631\u064a\u0629 \u0648\u0644\u0645\u0639\u0627\u0646 \u0637\u0628\u064a\u0639\u064a \u0648\u062d\u0631\u0643\u0629 \u0633\u0644\u0633\u0629 \u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0648\u0627\u0642\u0639\u064a\u0629.`,
    `\u064a\u0636\u0645\u0646 \u0627\u0644\u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0627\u0644\u0634\u0641\u0627\u0641 HD \u0627\u0646\u062f\u0645\u0627\u062c\u0627\u064b \u0645\u062b\u0627\u0644\u064a\u0627\u064b \u0648\u062e\u0637\u0627\u064b \u0623\u0645\u0627\u0645\u064a\u0627\u064b \u062f\u0642\u064a\u0642\u0627\u064b. \u0643\u062b\u0627\u0641\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062a\u062e\u0635\u064a\u0635 \u0645\u0646 130% \u0625\u0644\u0649 280%\u060c \u0648\u0623\u0637\u0648\u0627\u0644 \u0645\u062a\u0648\u0641\u0631\u0629 \u0645\u0646 10" \u0625\u0644\u0649 18".`,
  ],
  });

  const aiItems = tl(lang, {
    fr: [
    `Couleur ${catLabel.toLowerCase()} au rendu naturel et \u00e9l\u00e9gant`,
    'Racines fondues pour une transition ultra-r\u00e9aliste',
    'Ondulations glamour au volume ma\u00eetris\u00e9',
    'Lace front HD transparente pour int\u00e9gration parfaite',
    'Cheveux humains Remy premium : douceur et long\u00e9vit\u00e9',
    'Parfaite pour un usage quotidien ou des occasions sp\u00e9ciales',
  ],
    ar: [
    `\u0644\u0648\u0646 ${catLabel} \u0628\u0645\u0638\u0647\u0631 \u0637\u0628\u064a\u0639\u064a \u0648\u0623\u0646\u064a\u0642`,
    '\u062c\u0630\u0648\u0631 \u0645\u062a\u062f\u0631\u062c\u0629 \u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0641\u0627\u0626\u0642 \u0627\u0644\u0648\u0627\u0642\u0639\u064a\u0629',
    '\u0645\u0648\u062c\u0627\u062a \u0623\u0646\u064a\u0642\u0629 \u0628\u062d\u062c\u0645 \u0645\u062a\u062d\u0643\u0645 \u0641\u064a\u0647',
    '\u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a HD \u0634\u0641\u0627\u0641 \u0644\u0627\u0646\u062f\u0645\u0627\u062c \u0645\u062b\u0627\u0644\u064a',
    '\u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0628\u0631\u064a\u0645\u064a\u0648\u0645: \u0646\u0639\u0648\u0645\u0629 \u0648\u0645\u062a\u0627\u0646\u0629',
    '\u0645\u062b\u0627\u0644\u064a\u0629 \u0644\u0644\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0627\u0644\u064a\u0648\u0645\u064a \u0623\u0648 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062a \u0627\u0644\u062e\u0627\u0635\u0629',
  ],
  });

  const colorNote = tl(lang, {
    fr: "Toute coloration, d\u00e9coloration ou modification de la couleur doit imp\u00e9rativement \u00eatre r\u00e9alis\u00e9e par notre \u00e9quipe. Nous ne garantissons pas le r\u00e9sultat ni l'\u00e9tat de la perruque en cas de coloration effectu\u00e9e par une tierce personne ou \u00e0 domicile.",
    ar: '\u064a\u062c\u0628 \u0623\u0646 \u064a\u062a\u0645 \u0623\u064a \u0635\u0628\u063a\u0629 \u0623\u0648 \u062a\u0641\u062a\u064a\u062d \u0623\u0648 \u062a\u0639\u062f\u064a\u0644 \u0644\u0644\u0648\u0646 \u0645\u0646 \u0642\u0628\u0644 \u0641\u0631\u064a\u0642\u0646\u0627 \u0641\u0642\u0637. \u0646\u062d\u0646 \u0644\u0627 \u0646\u0636\u0645\u0646 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0623\u0648 \u062d\u0627\u0644\u0629 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0629 \u0641\u064a \u062d\u0627\u0644 \u0642\u0627\u0645 \u0634\u062e\u0635 \u0622\u062e\u0631 \u0628\u0627\u0644\u0635\u0628\u063a \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644.',
  });

  const tags = ['Premium Quality', tl(lang, { fr: `Couleur ${catLabel}`, ar: `\u0644\u0648\u0646 ${catLabel}`, tr: `${catLabel} rengi`, ru: `\u0426\u0432\u0435\u0442 ${catLabel}`, de: `Farbe ${catLabel}`, en: `${catLabel} colour`, es: `Color ${catLabel}`, it: `Colore ${catLabel}` }), 'Best Seller'];

  return (
    <div style={{ backgroundColor: 'var(--tb-card)', fontFamily: "'Inter', sans-serif", minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-2">
        <div className="flex items-center gap-2 text-xs flex-wrap" style={{ color: 'var(--tb-text-muted)' }}>
          <button onClick={() => navigate('/')} className="hover:text-[#d4a5a5] transition-colors">{tl(lang, { fr: 'Home', ar: 'الرئيسية' })}</button>
          <ChevronRight size={12} />
          <span>{tl(lang, { fr: 'Cheveux', ar: 'الشعر' })}</span>
          <ChevronRight size={12} />
          <button onClick={backToGrid} className="hover:text-[#d4a5a5] transition-colors">Perruques</button>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--tb-text)' }}>{name}</span>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* LEFT \u2014 Image Gallery */}
          <div className="flex gap-3">
            <div className="flex flex-col gap-2 flex-shrink-0">
              {images.map((img, i) => (
                <button key={i} onClick={() => setMainIdx(i)} className="w-16 h-16 overflow-hidden border-2 transition-all" style={{ borderColor: mainIdx === i ? '#d4a5a5' : '#eee', opacity: mainIdx === i ? 1 : 0.7 }}>
                  <img src={img.src} alt={img.alt} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <div ref={imgRef} className="relative flex-1 overflow-hidden cursor-crosshair" style={{ minHeight: '400px', maxHeight: '600px' }} onMouseEnter={() => setZoom(true)} onMouseLeave={() => setZoom(false)} onMouseMove={handleMouseMove}>
              <img src={images[mainIdx].src} alt={images[mainIdx].alt} className="w-full h-full object-contain transition-transform duration-300" style={{ transform: zoom ? `scale(2)` : 'scale(1)', transformOrigin: `${zoomPos.x * 100}% ${zoomPos.y * 100}%` }} loading="lazy" />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs" style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: 'var(--tb-card)' }}>
                {mainIdx + 1} / {images.length}
              </div>
            </div>
          </div>

          {/* RIGHT \u2014 Product Details */}
          <div>
            <button onClick={backToGrid} className="flex items-center gap-1 text-xs mb-4 hover:text-[#d4a5a5] transition-colors" style={{ color: '#888' }}>
              <ArrowLeft size={14} /> {t.back}
            </button>
            <h1 className="text-xl sm:text-2xl font-semibold leading-snug mb-2" style={{ color: 'var(--tb-text)', fontWeight: 600 }}>{name}</h1>
            <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--tb-text-secondary)' }}>
              {tl(lang, {
    fr: `Perruque Lace Front longue de couleur ${catLabel.toLowerCase()} aux longueurs ondul\u00e9es volumineuses. Cheveux humains Remy premium pour un r\u00e9sultat naturel, doux et brillant.`,
    tr: `Uzun lace front peruk, ${catLabel.toLowerCase()} renginde, hacimli dalgalı boylarda. Doğal, yumuşak ve parlak bir sonuç için premium Remy insan saçı.`,
    ru: `Длинный парик Lace Front цвета ${catLabel.toLowerCase()}, объёмные волнистые длины. Премиальные натуральные волосы Remy для естественного, мягкого и блестящего результата.`,
    de: `Lange Lace-Front-Perücke in der Farbe ${catLabel.toLowerCase()}, mit voluminösen welligen Längen. Premium-Remy-Echthaar für ein natürliches, weiches und glänzendes Ergebnis.`,
    en: `Long lace front wig in ${catLabel.toLowerCase()}, with voluminous wavy lengths. Premium Remy human hair for a natural, soft and shiny result.`,
    es: `Peluca lace front larga en tono ${catLabel.toLowerCase()}, con largos ondulados y voluminosos. Cabello humano Remy premium para un resultado natural, suave y brillante.`,
    it: `Parrucca lace front lunga nella tonalità ${catLabel.toLowerCase()}, con lunghezze mosse e voluminose. Capelli veri Remy premium per un risultato naturale, morbido e luminoso.`,
    ar: `\u0628\u0627\u0631\u0648\u0643\u0629 \u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0637\u0648\u064a\u0644\u0629 \u0628\u0627\u0644\u0644\u0648\u0646 ${catLabel} \u0628\u0623\u0637\u0648\u0627\u0644 \u0645\u0645\u0648\u062c\u0629 \u0643\u062b\u064a\u0641\u0629. \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0628\u0631\u064a\u0645\u064a\u0648\u0645 \u0644\u0646\u062a\u064a\u062c\u0629 \u0637\u0628\u064a\u0639\u064a\u0629 \u0648\u0646\u0627\u0639\u0645\u0629 \u0648\u0644\u0627\u0645\u0639\u0629.`,
  })}
            </p>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(s => <Star key={s} size={16} fill={s <= Math.floor(selectedProduct.rating) ? "#f4c430" : "none"} color="#f4c430" />)}
                <span className="text-sm font-semibold ml-1" style={{ color: 'var(--tb-text)' }}>{selectedProduct.rating}</span>
              </div>
              <span className="text-sm" style={{ color: '#888' }}>{selectedProduct.reviews} {tl(lang, { fr: 'Avis', ar: '\u062a\u0642\u064a\u064a\u0645' })}</span>
              <span className="text-sm" style={{ color: '#888' }}>|</span>
              <span className="text-sm font-medium" style={{ color: '#c44' }}>{selectedProduct.sold} {tl(lang, { fr: 'vendus', ar: '\u0645\u0628\u0627\u0639' })}</span>
            </div>
            <div className="flex gap-2 mb-4 flex-wrap">
              {tags.map(tag => <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: 'var(--tb-surface)', color: 'var(--tb-tint-text)' }}>{tag}</span>)}
            </div>
            <div className="flex items-end gap-3 mb-4 flex-wrap">
              <span className="text-3xl font-bold" style={{ color: '#c44' }}>{money(price, { decimals: 2 })}</span>
              <span className="text-lg line-through" style={{ color: '#aaa' }}>{money(original, { decimals: 2 })}</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold" style={{ backgroundColor: '#c44', color: 'var(--tb-card)' }}>-{discount}%</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg mb-5" style={{ backgroundColor: '#fff0f0', border: '1px solid #ffd0d0' }}>
              <Zap size={16} color="#c44" />
              <span className="text-sm" style={{ color: '#c44' }}>{tl(lang, { fr: 'Livraison gratuite + Garantie Qualit\u00e9 30 jours', ar: '\u062a\u0648\u0635\u064a\u0644 \u0645\u062c\u0627\u0646\u064a + \u0636\u0645\u0627\u0646 \u062c\u0648\u062f\u0629 30 \u064a\u0648\u0645' })}</span>
            </div>

            {/* Variant Selectors */}
            <div className="mb-4">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>{t.length}: <span style={{ color: '#888' }}>{selLength}</span></p>
              <div className="flex gap-2 flex-wrap">
                {lengths.map(l => <button key={l} onClick={() => setSelLength(l)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selLength === l ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selLength === l ? 'var(--tb-tint)' : 'var(--tb-card)', color: selLength === l ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selLength === l ? 500 : 400 }}>{l}</button>)}
              </div>
            </div>
            <div className="mb-4">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>{t.density}: <span style={{ color: '#888' }}>{selDensity}</span></p>
              <div className="flex gap-2 flex-wrap">
                {densities.map(d => <button key={d} onClick={() => setSelDensity(d)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selDensity === d ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selDensity === d ? 'var(--tb-tint)' : 'var(--tb-card)', color: selDensity === d ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selDensity === d ? 500 : 400 }}>{d}</button>)}
              </div>
            </div>
            <div className="mb-4">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>{t.hairType}: <span style={{ color: '#888' }}>{selHairType}</span></p>
              <div className="flex gap-2 flex-wrap">
                {hairTypes.map(h => <button key={h} onClick={() => setSelHairType(h)} className="px-4 py-2 text-sm border transition-all" style={{ borderColor: selHairType === h ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selHairType === h ? 'var(--tb-tint)' : 'var(--tb-card)', color: selHairType === h ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selHairType === h ? 500 : 400 }}>{h}</button>)}
              </div>
            </div>
            <div className="mb-4">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>{t.capType}: <span style={{ color: '#888' }}>{selCap}</span></p>
              <div className="flex gap-2 flex-wrap">
                {wigCaps.map(c => <button key={c} onClick={() => setSelCap(c)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selCap === c ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selCap === c ? 'var(--tb-tint)' : 'var(--tb-card)', color: selCap === c ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selCap === c ? 500 : 400 }}>{c}</button>)}
              </div>
            </div>
            <div className="mb-5">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>{t.wigSize}: <span style={{ color: '#888' }}>{selSize}</span></p>
              <div className="flex gap-2 flex-wrap">
                {wigSizes.map(s => <button key={s} onClick={() => setSelSize(s)} className="px-4 py-2 text-sm border transition-all" style={{ borderColor: selSize === s ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selSize === s ? 'var(--tb-tint)' : 'var(--tb-card)', color: selSize === s ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selSize === s ? 500 : 400 }}>{s}</button>)}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="flex items-center gap-4 mb-5">
              <div className="flex items-center gap-2">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 flex items-center justify-center border rounded" style={{ borderColor: 'var(--tb-border)' }}><Minus size={14} /></button>
                <span className="w-8 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-8 h-8 flex items-center justify-center border rounded" style={{ borderColor: 'var(--tb-border)' }}><Plus size={14} /></button>
              </div>
              <span className="text-xs" style={{ color: '#888' }}>{selectedProduct.stock} {t.stock}</span>
            </div>
            <div className="flex gap-3 mb-6">
              <button onClick={handleAdd} className="flex-1 py-3 rounded-lg text-sm font-medium transition-all" style={{ backgroundColor: added ? '#4a9b5e' : '#d4a5a5', color: 'var(--tb-card)', border: 'none', cursor: 'pointer' }}>
                {added ? <span className="flex items-center justify-center gap-2"><Check size={16} /> {tl(lang, { fr: 'Ajout\u00e9 !', ar: '\u062a\u0645 \u0627\u0644\u0625\u0636\u0627\u0641\u0629!' })}</span> : t.addCart}
              </button>
              <button className="px-4 py-3 rounded-lg border text-sm font-medium transition-all hover:bg-[var(--tb-tint)]" style={{ borderColor: '#d4a5a5', color: 'var(--tb-tint-text)' }}>{t.buyNow}</button>
              <button className="w-10 h-10 flex items-center justify-center rounded-lg border transition-all hover:bg-[var(--tb-tint)]" style={{ borderColor: 'var(--tb-border)' }}><Heart size={18} color="#d4a5a5" /></button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { icon: <Truck size={18} color="#d4a5a5" />, text: t.shipping },
                { icon: <Shield size={18} color="#d4a5a5" />, text: t.guarantee },
                { icon: <Package size={18} color="#d4a5a5" />, text: tl(lang, { fr: 'Livr\u00e9e en 2-5 jours', ar: '\u062a\u0648\u0635\u064a\u0644 \u0641\u064a 2-5 \u0623\u064a\u0627\u0645' })},
                { icon: <Sparkles size={18} color="#d4a5a5" />, text: tl(lang, { fr: 'Qualit\u00e9 Premium', ar: '\u062c\u0648\u062f\u0629 \u0628\u0631\u064a\u0645\u064a\u0648\u0645' })},
              ].map((badge, i) => (
                <div key={i} className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: 'var(--tb-bg)' }}>
                  {badge.icon}<span className="text-xs font-medium" style={{ color: 'var(--tb-text-secondary)' }}>{badge.text}</span>
                </div>
              ))}
            </div>

            {/* Color Note */}
            <div className="flex items-start gap-2 p-3 rounded-lg mb-6" style={{ backgroundColor: '#fff8e8', border: '1px solid #ffe0a0' }}>
              <AlertTriangle size={16} color="#c8840a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <p className="text-xs" style={{ color: '#8a6b3d' }}>{colorNote}</p>
            </div>

            {/* Product Info */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--tb-text)' }}>{t.info}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {specs.map((s, i) => (
                  <div key={i} className="flex justify-between py-1.5" style={{ borderBottom: '1px solid var(--tb-surface)' }}>
                    <span className="text-xs" style={{ color: '#888' }}>{s.label}</span>
                    <span className="text-xs font-medium" style={{ color: 'var(--tb-text)' }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--tb-text)' }}>{t.descTitle}</h3>
              <div className="space-y-2">
                {descBlocks.map((block, i) => <p key={i} className="text-sm leading-relaxed" style={{ color: 'var(--tb-text-secondary)' }}>{block}</p>)}
              </div>
            </div>

            {/* AI Summary */}
            <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--tb-bg)', border: '1px solid var(--tb-surface)' }}>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--tb-text)' }}>
                <Sparkles size={16} color="#d4a5a5" /> {t.aiTitle}
              </h3>
              <ul className="space-y-2">
                {aiItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: 'var(--tb-text-secondary)' }}>
                    <Check size={14} color="#4a9b5e" style={{ flexShrink: 0, marginTop: '3px' }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
