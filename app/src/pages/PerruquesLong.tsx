import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { LengthGuide, VolumeGuide, CapGuide } from '../components/SpecGuide';
import { useCart } from '../context/CartContext';
import {
  Star, Heart, ShoppingCart, Minus, Plus, Ruler,
  ChevronRight, Sparkles, Check, Package, AlertTriangle, ArrowLeft
} from 'lucide-react';
import ShadePicker from '../components/ShadePicker';
import { shadeLabel, type Shade } from '../data/shades';
import Footer from '../sections/Footer';

/* ═══════════════════════════════════════════
   PRODUCT DATA — Long Wigs by Color Category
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
  { id: 'll001', nameFr: 'Noir Naturel Lisse Luxe', nameAr: 'شعر أسود طبيعي ناعم فاخر', image: '/images/perruques/long/ll001.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.4, reviews: 41, sold: 40, stock: 38, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll002', nameFr: 'Noir Naturel Ondulé Volume', nameAr: 'شعر أسود مموج كثيف', image: '/images/perruques/long/ll002.jpg', gallery: ['/images/perruques/long/ll002_2.jpg', '/images/perruques/long/ll002_3.jpg'], typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.2, reviews: 29, sold: 13, stock: 53, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll003', nameFr: 'Frange Noire Vague Élégance', nameAr: 'غرة سوداء مموجة أنيقة', image: '/images/perruques/long/ll003.jpg', gallery: ['/images/perruques/long/ll003_2.jpg', '/images/perruques/long/ll003_3.jpg'], typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 3900, rating: 4.6, reviews: 32, sold: 38, stock: 50, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'll004', nameFr: 'Noir Vague Intense', nameAr: 'أسود مموج كثيف', image: '/images/perruques/long/ll004.jpg', gallery: ['/images/perruques/long/ll004_2.jpg'], typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 3900, rating: 4.6, reviews: 26, sold: 50, stock: 52, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'll005', nameFr: 'Noir Festive Élégance', nameAr: 'أسود احتفالي أنيق', image: '/images/perruques/long/ll005.jpg', typeFr: 'Perruque Longue — Noir', typeAr: 'باروكة طويلة — أسود', basePrice: 3900, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'natural-black', categoryFr: 'Noir', categoryAr: 'أسود' },
  { id: 'll006', nameFr: 'Noir Naturel Lisse Duo Élégance', nameAr: 'أسود طبيعي ناعم ثنائي أنيق', image: '/images/perruques/long/ll006.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.6, reviews: 27, sold: 38, stock: 55, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll007', nameFr: 'Noir Naturel Lisse Volume', nameAr: 'أسود طبيعي ناعم كثيف', image: '/images/perruques/long/ll007.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.5, reviews: 24, sold: 35, stock: 50, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll008', nameFr: 'Noir Naturel Frange Glamour', nameAr: 'أسود طبيعي غرة جلامور', image: '/images/perruques/long/ll008.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.8, reviews: 36, sold: 47, stock: 46, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll009', nameFr: 'Noir Naturel Vague Éclat', nameAr: 'أسود طبيعي مموج لمعان', image: '/images/perruques/long/ll009.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.7, reviews: 28, sold: 18, stock: 60, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll010', nameFr: 'Noir Intense Lisse', nameAr: 'أسود كثيف ناعم', image: '/images/perruques/long/ll010.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.4, reviews: 18, sold: 28, stock: 40, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll011', nameFr: 'Noir Profond Lisse Soie', nameAr: 'أسود عميق ناعم حريري', image: '/images/perruques/long/ll011.jpg', gallery: ['/images/perruques/long/ll011_2.jpg'], typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.6, reviews: 22, sold: 31, stock: 44, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll012', nameFr: 'Noir Nuit Lisse Longue', nameAr: 'أسود ليلي ناعم طويل', image: '/images/perruques/long/ll012.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.7, reviews: 29, sold: 39, stock: 49, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll013', nameFr: 'Noir Naturel Duo Lisse', nameAr: 'أسود طبيعي ثنائي ناعم', image: '/images/perruques/long/ll013.jpg', gallery: ['/images/perruques/long/ll013_2.jpg'], typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — أسود طبيعي', basePrice: 3900, rating: 4.5, reviews: 20, sold: 29, stock: 42, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: 'أسود طبيعي' },
  { id: 'll189', nameFr: 'Noir Naturel Volume Intense', nameAr: '\u0634\u0639\u0631 \u0623\u0633\u0648\u062f \u0637\u0628\u064a\u0639\u064a \u062d\u062c\u0645 \u0643\u062b\u064a\u0641', image: '/images/perruques/natural-black/nb003.jpg', typeFr: 'Perruque Longue — Noir Naturel', typeAr: 'باروكة طويلة — \u0623\u0633\u0648\u062f \u0637\u0628\u064a\u0639\u064a', basePrice: 3900, rating: 5, reviews: 18, sold: 28, stock: 55, category: 'natural-black', categoryFr: 'Noir Naturel', categoryAr: '\u0623\u0633\u0648\u062f \u0637\u0628\u064a\u0639\u064a' },
  { id: 'll014', nameFr: 'Châtain Foncé Balayage', nameAr: 'كستنائي داكن بالياج', image: '/images/perruques/long/ll014.jpg', gallery: ['/images/perruques/long/ll014_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.5, reviews: 14, sold: 67, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll015', nameFr: 'Châtain Foncé Ondulé', nameAr: 'كستنائي داكن مموج', image: '/images/perruques/long/ll015.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 40, sold: 50, stock: 41, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll016', nameFr: 'Châtain Foncé Volume', nameAr: 'كستنائي داكن كثيف', image: '/images/perruques/long/ll016.jpg', gallery: ['/images/perruques/long/ll016_2.jpg', '/images/perruques/long/ll016_3.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.4, reviews: 18, sold: 46, stock: 65, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll017', nameFr: 'Châtain Foncé Soyeux', nameAr: 'كستنائي داكن حريري', image: '/images/perruques/long/ll017.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.1, reviews: 39, sold: 64, stock: 37, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll018', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن موجة بريستيج', image: '/images/perruques/long/ll018.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.5, reviews: 28, sold: 35, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll019', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن موجة أناقة', image: '/images/perruques/long/ll019.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 46, sold: 15, stock: 42, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll020', nameFr: 'Châtain Foncé Frange Intense', nameAr: 'كستنائي داكن غرة كثيف', image: '/images/perruques/long/ll020.jpg', gallery: ['/images/perruques/long/ll020_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.4, reviews: 49, sold: 20, stock: 65, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll021', nameFr: 'Châtain Foncé Ondulé Floral', nameAr: 'كستنائي داكن مموج زهري', image: '/images/perruques/long/ll021.jpg', gallery: ['/images/perruques/long/ll021_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.2, reviews: 9, sold: 28, stock: 38, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll022', nameFr: 'Châtain Foncé Volume Prestige', nameAr: 'كستنائي داكن كثيف بريستيج', image: '/images/perruques/long/ll022.jpg', gallery: ['/images/perruques/long/ll022_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.4, reviews: 47, sold: 17, stock: 64, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll023', nameFr: 'Châtain Foncé Balayage Lisse', nameAr: 'كستنائي داكن ناعم بالياج', image: '/images/perruques/long/ll023.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 33, sold: 40, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll024', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/long/ll024.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 30, sold: 48, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll025', nameFr: 'Châtain Foncé Vague Glamour', nameAr: 'كستنائي داكن مموج جلامور', image: '/images/perruques/long/ll025.jpg', gallery: ['/images/perruques/long/ll025_2.jpg', '/images/perruques/long/ll025_3.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 28, sold: 50, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll026', nameFr: 'Balayage Châtain Foncé Vague', nameAr: 'كستنائي داكن مموج بالياج', image: '/images/perruques/long/ll026.jpg', gallery: ['/images/perruques/long/ll026_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 34, sold: 38, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll027', nameFr: 'Châtain Foncé Lisse Élégance', nameAr: 'كستنائي داكن ناعم أنيق', image: '/images/perruques/long/ll027.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 28, sold: 45, stock: 55, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll028', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/long/ll028.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll029', nameFr: 'Châtain Foncé Vague Luxe', nameAr: 'كستنائي داكن موجات فاخرة', image: '/images/perruques/long/ll029.jpg', gallery: ['/images/perruques/long/ll029_2.jpg', '/images/perruques/long/ll029_3.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 33, sold: 45, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll030', nameFr: 'Châtain Foncé Frange Soyeuse', nameAr: 'كستنائي داكن غرة حريرية', image: '/images/perruques/long/ll030.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.5, reviews: 26, sold: 36, stock: 54, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll031', nameFr: 'Châtain Foncé Vague Prestige', nameAr: 'كستنائي داكن مموج بريستيج', image: '/images/perruques/long/ll031.jpg', gallery: ['/images/perruques/long/ll031_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 35, sold: 48, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll032', nameFr: 'Châtain Foncé Vague Douce', nameAr: 'كستنائي داكن موجات ناعمة', image: '/images/perruques/long/ll032.jpg', gallery: ['/images/perruques/long/ll032_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 28, sold: 40, stock: 54, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll033', nameFr: 'Châtain Foncé Vague Duo Festive', nameAr: 'كستنائي داكن مموج ثنائي', image: '/images/perruques/long/ll033.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 31, sold: 43, stock: 50, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll034', nameFr: 'Frange Châtain Foncé Vague Douce', nameAr: 'غرة كستنائية داكنة مموجة ناعمة', image: '/images/perruques/long/ll034.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 46, sold: 15, stock: 42, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll035', nameFr: 'Balayage Châtain Foncé Vague', nameAr: 'كستنائي داكن مموج بالياج', image: '/images/perruques/long/ll035.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.2, reviews: 9, sold: 28, stock: 38, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll036', nameFr: 'Balayage Châtain Foncé Vague Soyeux', nameAr: 'كستنائي داكن مموج بالياج حريري', image: '/images/perruques/long/ll036.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 35, sold: 22, stock: 44, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll037', nameFr: 'Châtain Foncé Vague Élégance', nameAr: 'كستنائي داكن مموج أنيق', image: '/images/perruques/long/ll037.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 28, sold: 23, stock: 49, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll038', nameFr: 'Moka Profond Lisse', nameAr: 'موكا عميق ناعم', image: '/images/perruques/long/ll038.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 23, sold: 37, stock: 44, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll039', nameFr: 'Cuivré Foncé Lisse', nameAr: 'نحاسي داكن ناعم', image: '/images/perruques/long/ll039.jpg', gallery: ['/images/perruques/long/ll039_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.8, reviews: 33, sold: 55, stock: 52, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll040', nameFr: 'Châtain Foncé Vague', nameAr: 'كستنائي داكن مموج', image: '/images/perruques/long/ll040.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 38, sold: 29, stock: 56, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll041', nameFr: 'Moka Profond Vague', nameAr: 'موكا عميق مموج', image: '/images/perruques/long/ll041.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.4, reviews: 43, sold: 38, stock: 40, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll042', nameFr: 'Espresso Vague', nameAr: 'إسبريسو مموج', image: '/images/perruques/long/ll042.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.7, reviews: 18, sold: 47, stock: 44, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll043', nameFr: 'Cuivré Foncé Vague', nameAr: 'نحاسي داكن مموج', image: '/images/perruques/long/ll043.jpg', typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.5, reviews: 23, sold: 56, stock: 48, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll044', nameFr: 'Moka Frange Soyeuse', nameAr: 'موكا بغرة حريرية', image: '/images/perruques/long/ll044.jpg', gallery: ['/images/perruques/long/ll044_2.jpg'], typeFr: 'Perruque Longue — Châtain Foncé', typeAr: 'باروكة طويلة — كستنائي داكن', basePrice: 3900, rating: 4.6, reviews: 26, sold: 36, stock: 46, category: 'dark-brown', categoryFr: 'Châtain Foncé', categoryAr: 'كستنائي داكن' },
  { id: 'll190', nameFr: 'Ch\xe2tain Fonc\xe9 Multi-Vues', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062f\u0627\u0643\u0646 \u0645\u062a\u0639\u062f\u062f \u0627\u0644\u0632\u0648\u0627\u064a\u0627', image: '/images/perruques/dark-brown/db002.jpg', gallery: ['/images/perruques/dark-brown/db001.jpg'], typeFr: 'Perruque Longue — Ch\xe2tain Fonc\xe9', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062f\u0627\u0643\u0646', basePrice: 3900, rating: 4.5, reviews: 12, sold: 18, stock: 50, category: 'dark-brown', categoryFr: 'Ch\xe2tain Fonc\xe9', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062f\u0627\u0643\u0646' },
  { id: 'll191', nameFr: 'Ch\xe2tain Fonc\xe9 Vagues Luxe', nameAr: '\u0643ستنائي داكن موجات فاخرة', image: '/images/perruques/dark-brown/db008.jpg', typeFr: 'Perruque Longue — Ch\xe2tain Fonc\xe9', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062f\u0627\u0643\u0646', basePrice: 3900, rating: 5, reviews: 24, sold: 36, stock: 62, category: 'dark-brown', categoryFr: 'Ch\xe2tain Fonc\xe9', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062f\u0627\u0643\u0646' },
  { id: 'll045', nameFr: 'Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم', image: '/images/perruques/long/ll045.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.2, reviews: 10, sold: 63, stock: 45, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll046', nameFr: 'Châtain Miel Ondulé', nameAr: 'كستنائي عسلي مموج', image: '/images/perruques/long/ll046.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.3, reviews: 21, sold: 48, stock: 63, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll047', nameFr: 'Châtain Doré Balayage', nameAr: 'كستنائي ذهبي بالياج', image: '/images/perruques/long/ll047.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.2, reviews: 39, sold: 37, stock: 63, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll048', nameFr: 'Châtain Caramel Vagues', nameAr: 'كستنائي كراميل موجات', image: '/images/perruques/long/ll048.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.1, reviews: 16, sold: 27, stock: 58, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll049', nameFr: 'Châtain Beige Satiné', nameAr: 'كستنائي بيج حريري', image: '/images/perruques/long/ll049.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 55, sold: 49, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll050', nameFr: 'Châtain Moka Doux', nameAr: 'كستنائي موكا ناعم', image: '/images/perruques/long/ll050.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 22, sold: 20, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll051', nameFr: 'Châtain Soleil Volume', nameAr: 'كستنائي شمسي كثيف', image: '/images/perruques/long/ll051.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.1, reviews: 11, sold: 67, stock: 38, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll052', nameFr: 'Châtain Nude Lisse', nameAr: 'كستنائي عاري ناعم', image: '/images/perruques/long/ll052.jpg', gallery: ['/images/perruques/long/ll052_2.jpg'], typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 51, sold: 39, stock: 54, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll053', nameFr: 'Châtain Lisse Élégance', nameAr: 'كستنائي ناعم أنيق', image: '/images/perruques/long/ll053.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 30, sold: 42, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll054', nameFr: 'Balayage Châtain Lisse', nameAr: 'كستنائي ناعم بالياج', image: '/images/perruques/long/ll054.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 32, sold: 40, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll055', nameFr: 'Châtain Balayage Lisse', nameAr: 'كستنائي بالياج ناعم', image: '/images/perruques/long/ll055.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 28, sold: 42, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll056', nameFr: 'Châtain Vague Festive', nameAr: 'كستنائي مموج احتفالي', image: '/images/perruques/long/ll056.jpg', gallery: ['/images/perruques/long/ll056_2.jpg'], typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 25, sold: 50, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll057', nameFr: 'Châtain Foncé Festive', nameAr: 'كستنائي داكن احتفالي', image: '/images/perruques/long/ll057.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll058', nameFr: 'Châtain Balayage Élégance', nameAr: 'كستنائي بالياج أنيق', image: '/images/perruques/long/ll058.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll059', nameFr: 'Châtain sur Modèle Glamour', nameAr: 'كستنائي على عارضة جلامور', image: '/images/perruques/long/ll059.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 28, sold: 48, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll060', nameFr: 'Châtain Crépu Volume Naturel', nameAr: 'كستنائي مجعد كثيف طبيعي', image: '/images/perruques/long/ll060.jpg', gallery: ['/images/perruques/long/ll060_2.jpg'], typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 29, sold: 40, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll061', nameFr: 'Châtain Cendré Lisse Premium', nameAr: 'كستنائي رمادي ناعم بريميوم', image: '/images/perruques/long/ll061.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 34, sold: 46, stock: 49, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll062', nameFr: 'Châtain Clair Lisse Luxe', nameAr: 'كستنائي فاتح ناعم فاخر', image: '/images/perruques/long/ll062.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 30, sold: 42, stock: 51, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll063', nameFr: 'Châtain Vague Brushing', nameAr: 'كستنائي موجات بروشينغ', image: '/images/perruques/long/ll063.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 38, sold: 50, stock: 46, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll064', nameFr: 'Châtain Lisse Longueur Prestige', nameAr: 'كستنائي ناعم طويل بريستيج', image: '/images/perruques/long/ll064.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 28, sold: 39, stock: 53, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll065', nameFr: 'Châtain Lisse Chocolat', nameAr: 'كستنائي ناعم شوكولاتة', image: '/images/perruques/long/ll065.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 31, sold: 43, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll066', nameFr: 'Balayage Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم بالياج', image: '/images/perruques/long/ll066.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 5.0, reviews: 38, sold: 49, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll067', nameFr: 'Balayage Châtain Caramel Vague', nameAr: 'كستنائي كاراميل مموج بالياج', image: '/images/perruques/long/ll067.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 31, sold: 24, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll068', nameFr: 'Châtain Lisse Soyeux Naturel', nameAr: 'كستنائي ناعم حريري طبيعي', image: '/images/perruques/long/ll068.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 22, sold: 16, stock: 57, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll069', nameFr: 'Châtain Caramel Lisse', nameAr: 'كستنائي كاراميل ناعم', image: '/images/perruques/long/ll069.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 18, sold: 28, stock: 40, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll070', nameFr: 'Châtain Miel Lisse', nameAr: 'كستنائي عسلي ناعم', image: '/images/perruques/long/ll070.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 23, sold: 37, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll071', nameFr: 'Châtain Noisette Lisse', nameAr: 'كستنائي بندقي ناعم', image: '/images/perruques/long/ll071.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 28, sold: 46, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll072', nameFr: 'Châtain Latte Lisse', nameAr: 'كستنائي لاتيه ناعم', image: '/images/perruques/long/ll072.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 33, sold: 55, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll073', nameFr: 'Châtain Doré Lisse', nameAr: 'كستنائي ذهبي ناعم', image: '/images/perruques/long/ll073.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 38, sold: 29, stock: 56, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll074', nameFr: 'Châtain Caramel Vague', nameAr: 'كستنائي كاراميل مموج', image: '/images/perruques/long/ll074.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 43, sold: 38, stock: 40, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll075', nameFr: 'Châtain Miel Vague', nameAr: 'كستنائي عسلي مموج', image: '/images/perruques/long/ll075.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 18, sold: 47, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll076', nameFr: 'Balayage Châtain Vague', nameAr: 'بالياج كستنائي مموج', image: '/images/perruques/long/ll076.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 23, sold: 56, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll077', nameFr: 'Châtain Noisette Vague', nameAr: 'كستنائي بندقي مموج', image: '/images/perruques/long/ll077.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 28, sold: 30, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll078', nameFr: 'Châtain Latte Vague', nameAr: 'كستنائي لاتيه مموج', image: '/images/perruques/long/ll078.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 33, sold: 39, stock: 56, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll079', nameFr: 'Châtain Doré Vague', nameAr: 'كستنائي ذهبي مموج', image: '/images/perruques/long/ll079.jpg', gallery: ['/images/perruques/long/ll079_2.jpg'], typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 38, sold: 48, stock: 40, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll080', nameFr: 'Balayage Châtain Ondulé', nameAr: 'بالياج كستنائي متموج', image: '/images/perruques/long/ll080.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 18, sold: 31, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll081', nameFr: 'Châtain Noisette Ondulé', nameAr: 'كستنائي بندقي متموج', image: '/images/perruques/long/ll081.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 23, sold: 40, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll082', nameFr: 'Châtain Latte Ondulé', nameAr: 'كستنائي لاتيه متموج', image: '/images/perruques/long/ll082.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 28, sold: 49, stock: 56, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll083', nameFr: 'Châtain Doré Ondulé', nameAr: 'كستنائي ذهبي متموج', image: '/images/perruques/long/ll083.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.4, reviews: 33, sold: 58, stock: 40, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll084', nameFr: 'Châtain Caramel Soyeux', nameAr: 'كستنائي كاراميل حريري', image: '/images/perruques/long/ll084.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 38, sold: 32, stock: 44, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll085', nameFr: 'Châtain Miel Soyeux', nameAr: 'كستنائي عسلي حريري', image: '/images/perruques/long/ll085.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 43, sold: 41, stock: 48, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll086', nameFr: 'Balayage Châtain Soyeux', nameAr: 'بالياج كستنائي حريري', image: '/images/perruques/long/ll086.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.8, reviews: 18, sold: 50, stock: 52, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll087', nameFr: 'Châtain Noisette Vague Douce', nameAr: 'كستنائي بندقي مموج', image: '/images/perruques/long/ll087.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.5, reviews: 20, sold: 29, stock: 42, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll088', nameFr: 'Châtain Miel Lumière', nameAr: 'كستنائي عسلي مضيء', image: '/images/perruques/long/ll088.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.6, reviews: 26, sold: 36, stock: 46, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll089', nameFr: 'Châtain Caramel Long Lisse', nameAr: 'كستنائي كاراميل ناعم', image: '/images/perruques/long/ll089.jpg', typeFr: 'Perruque Longue — Châtain', typeAr: 'باروكة طويلة — كستنائي', basePrice: 3900, rating: 4.7, reviews: 32, sold: 43, stock: 50, category: 'brown', categoryFr: 'Châtain', categoryAr: 'كستنائي' },
  { id: 'll192', nameFr: 'Ch\xe2tain Lisse Satin\xe9', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0646\u0627\u0639\u0645 \u062d\u0631\u064a\u0631\u064a', image: '/images/perruques/brown/br004.jpg', gallery: ['/images/perruques/brown/br002.jpg'], typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 14, sold: 18, stock: 49, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll193', nameFr: 'Ch\xe2tain Clair Ondul\xe9 Doux', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0641\u0627\u062a\u062d \u0645\u0645\u0648\u062c \u0646\u0627\u0639\u0645', image: '/images/perruques/brown/br001.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 8, sold: 12, stock: 40, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll194', nameFr: 'Ch\xe2tain Miel Volumineux', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0639\u0633\u0644\u064a \u0643\u062b\u064a\u0641', image: '/images/perruques/brown/br003.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 12, sold: 16, stock: 46, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll195', nameFr: 'Ch\xe2tain M\xe8ches Dor\xe9es', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062e\u0635\u0644 \u0630\u0647\u0628\u064a\u0629', image: '/images/perruques/brown/br005.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 16, sold: 20, stock: 52, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll196', nameFr: 'Ch\xe2tain Blond Doux', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0623\u0634\u0642\u0631 \u0646\u0627\u0639\u0645', image: '/images/perruques/brown/br006.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 18, sold: 22, stock: 55, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll197', nameFr: 'Ch\xe2tain Moka Lisse', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0645\u0648\u0643\u0627 \u0646\u0627\u0639\u0645', image: '/images/perruques/brown/br008.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 22, sold: 26, stock: 46, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll198', nameFr: 'Ch\xe2tain Dor\xe9 Glamour', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0630\u0647\u0628\u064a \u0623\u0646\u064a\u0642', image: '/images/perruques/brown/br010.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 24, sold: 28, stock: 49, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll199', nameFr: 'Ch\xe2tain Cendr\xe9 \xc9l\xe9gant', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0631\u0645\u0627\u062f\u064a \u0623\u0646\u064a\u0642', image: '/images/perruques/brown/br011.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 26, sold: 30, stock: 52, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll200', nameFr: 'Ch\xe2tain Beige Ondul\xe9', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0628\u064a\u062c \u0645\u0645\u0648\u062c', image: '/images/perruques/brown/br012.jpg', gallery: ['/images/perruques/brown/br017.jpg'], typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 28, sold: 32, stock: 55, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll201', nameFr: 'Ch\xe2tain M\xe8ches Blondes', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u062e\u0635\u0644 \u0623\u0634\u0642\u0631', image: '/images/perruques/brown/br013.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 30, sold: 34, stock: 40, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll202', nameFr: 'Ch\xe2tain Nude Lisse', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0639\u0627\u0631\u064a \u0646\u0627\u0639\u0645', image: '/images/perruques/brown/br014.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 32, sold: 36, stock: 43, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll203', nameFr: 'Ch\xe2tain Gris\xe9 Premium', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0631مادي بريميوم', image: '/images/perruques/brown/br016.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 36, sold: 40, stock: 49, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll204', nameFr: 'Ch\xe2tain Chocolat Intense', nameAr: '\u0643ستنائي شوكولاتة كثيف', image: '/images/perruques/brown/br018.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 40, sold: 44, stock: 55, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll205', nameFr: 'Ch\xe2tain Ros\xe9 Ondul\xe9', nameAr: '\u0643ستنائي وردي مموج', image: '/images/perruques/brown/br019.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 4.5, reviews: 42, sold: 46, stock: 58, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll206', nameFr: 'Ch\xe2tain Cr\xe8me Boucl\xe9', nameAr: '\u0643ستنائي كريمي مجعد', image: '/images/perruques/brown/br020.jpg', typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 44, sold: 48, stock: 42, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll207', nameFr: 'Ch\xe2tain Moka Ondul\xe9', nameAr: '\u0643ستنائي موكا مموج', image: '/images/perruques/brown/br022.jpg', gallery: ['/images/perruques/brown/br024.jpg'], typeFr: 'Perruque Longue — Ch\xe2tain', typeAr: 'باروكة طويلة — \u0643\u0633\u062a\u0646\u0627\u0626\u064a', basePrice: 3900, rating: 5, reviews: 48, sold: 52, stock: 48, category: 'brown', categoryFr: 'Ch\xe2tain', categoryAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a' },
  { id: 'll090', nameFr: 'Balayage Blond Châtain', nameAr: 'بالياج أشقر كستنائي', image: '/images/perruques/long/ll090.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.8, reviews: 16, sold: 54, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll091', nameFr: 'Balayage Miel Intense', nameAr: 'بالياج عسلي كثيف', image: '/images/perruques/long/ll091.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.2, reviews: 41, sold: 67, stock: 54, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll092', nameFr: 'Highlight Balayage Floral', nameAr: 'هايلايت بالياج زهري', image: '/images/perruques/long/ll092.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.7, reviews: 19, sold: 31, stock: 44, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll093', nameFr: 'Highlight Racine Dorée', nameAr: 'هايلايت جذور ذهبية', image: '/images/perruques/long/ll093.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.4, reviews: 24, sold: 28, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll094', nameFr: 'Highlight Mèches Lumière', nameAr: 'هايلايت خصل نورانية', image: '/images/perruques/long/ll094.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.6, reviews: 22, sold: 33, stock: 46, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll095', nameFr: 'Highlight Balayage Trio', nameAr: 'هايلايت بالياج ثلاثي', image: '/images/perruques/long/ll095.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.2, reviews: 36, sold: 56, stock: 53, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll096', nameFr: 'Highlight Doré Ondulé', nameAr: 'هايلايت ذهبي مموج', image: '/images/perruques/long/ll096.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.3, reviews: 45, sold: 45, stock: 63, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll097', nameFr: 'Highlight Floral Balayage', nameAr: 'هايلايت زهري بالياج', image: '/images/perruques/long/ll097.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.6, reviews: 49, sold: 47, stock: 59, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll098', nameFr: 'Balayage Châtain Clair Lisse', nameAr: 'كستنائي فاتح ناعم بالياج', image: '/images/perruques/long/ll098.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll099', nameFr: 'Balayage Châtain Clair Élégance', nameAr: 'كستنائي فاتح بالياج أنيق', image: '/images/perruques/long/ll099.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll100', nameFr: 'Balayage Doré Vague Prestige', nameAr: 'بالياج ذهبي مموج بريستيج', image: '/images/perruques/long/ll100.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.8, reviews: 42, sold: 54, stock: 39, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll101', nameFr: 'Balayage Cendré Porté Prestige', nameAr: 'بالياج رمادي مطبق بريستيج', image: '/images/perruques/long/ll101.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.8, reviews: 42, sold: 54, stock: 37, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll102', nameFr: 'Balayage Cendré Porté Élégance', nameAr: 'بالياج رمادي مطبق أنيق', image: '/images/perruques/long/ll102.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.7, reviews: 37, sold: 49, stock: 40, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll103', nameFr: 'Triptyque Balayage Mixte Élégance', nameAr: 'ثلاثي بالياج مختلط أنيق', image: '/images/perruques/long/ll103.jpg', gallery: ['/images/perruques/long/ll103_2.jpg', '/images/perruques/long/ll103_3.jpg'], typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.2, reviews: 36, sold: 56, stock: 53, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll104', nameFr: 'Balayage Blond Vague Élégance', nameAr: 'أشقر مموج بالياج أنيق', image: '/images/perruques/long/ll104.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.3, reviews: 42, sold: 29, stock: 64, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll105', nameFr: 'Balayage Blond Vague Douce', nameAr: 'أشقر مموج بالياج ناعم', image: '/images/perruques/long/ll105.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.1, reviews: 16, sold: 22, stock: 43, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll106', nameFr: 'Racines Foncées Blond Lisse', nameAr: 'أشقر ناعم بجذور داكنة', image: '/images/perruques/long/ll106.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.6, reviews: 49, sold: 47, stock: 59, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll107', nameFr: 'Quadriptyque Balayage Miel Vague', nameAr: 'رباعي بالياج عسلي مموج', image: '/images/perruques/long/ll107.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.5, reviews: 27, sold: 19, stock: 52, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll108', nameFr: 'Highlight Châtain Lisse Prestige', nameAr: 'هايلايت كستنائي ناعم بريستيج', image: '/images/perruques/long/ll108.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.8, reviews: 35, sold: 28, stock: 45, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll109', nameFr: 'Balayage Blé Bouclé', nameAr: 'بالياج قمحي مجعد', image: '/images/perruques/long/ll109.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.6, reviews: 22, sold: 31, stock: 44, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll110', nameFr: 'Balayage Bronde Lumière', nameAr: 'بالياج بروند مضيء', image: '/images/perruques/long/ll110.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.7, reviews: 29, sold: 39, stock: 49, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll111', nameFr: 'Balayage Doré Volume', nameAr: 'بالياج ذهبي بكثافة', image: '/images/perruques/long/ll111.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — هايلايت', basePrice: 3900, rating: 4.5, reviews: 20, sold: 29, stock: 42, category: 'highlight', categoryFr: 'Highlight', categoryAr: 'هايلايت' },
  { id: 'll210', nameFr: 'Balayage Ch\xe2tain Caramel', nameAr: '\u0628\u0627\u0644\u064a\u0627\u062c \u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0643\u0631\u0627\u0645\u064a\u0644', image: '/images/highlight/hl001.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — \u0647\u0627\u064a\u0644\u0627\u064a\u062a', basePrice: 3900, rating: 5, reviews: 14, sold: 23, stock: 72, category: 'highlight', categoryFr: 'Highlight', categoryAr: '\u0647\u0627\u064a\u0644\u0627\u064a\u062a' },
  { id: 'll211', nameFr: 'Blond Balayage Multi-Vues', nameAr: '\u0623\u0634\u0642\u0631 \u0628\u0627\u0644\u064a\u0627\u062c \u0645\u062a\u0639\u062f\u062f \u0627\u0644\u0632\u0648\u0627\u064a\u0627', image: '/images/highlight/hl002.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — \u0647\u0627\u064a\u0644\u0627\u064a\u062a', basePrice: 3900, rating: 5, reviews: 18, sold: 31, stock: 58, category: 'highlight', categoryFr: 'Highlight', categoryAr: '\u0647\u0627\u064a\u0644\u0627\u064a\u062a' },
  { id: 'll212', nameFr: 'Ch\xe2tain Clair Lisse Premium', nameAr: '\u0643\u0633\u062a\u0646\u0627\u0626\u064a \u0641\u0627\u062a\u062d \u0646\u0627\u0639\u0645 \u0628\u0631\u064a\u0645\u064a\u0648\u0645', image: '/images/highlight/hl003.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — \u0647\u0627\u064a\u0644\u0627\u064a\u062a', basePrice: 3900, rating: 4.5, reviews: 11, sold: 19, stock: 64, category: 'highlight', categoryFr: 'Highlight', categoryAr: '\u0647\u0627\u064a\u0644\u0627\u064a\u062a' },
  { id: 'll213', nameFr: 'Balayage Caramel Glamour', nameAr: '\u0628\u0627\u0644\u064a\u0627\u062c \u0643\u0631\u0627\u0645\u064a\u0644 \u062c\u0644\u0627\u0645\u0648\u0631', image: '/images/highlight/hl004.jpg', typeFr: 'Perruque Longue — Highlight', typeAr: 'باروكة طويلة — \u0647\u0627\u064a\u0644\u0627\u064a\u062a', basePrice: 3900, rating: 5, reviews: 16, sold: 27, stock: 61, category: 'highlight', categoryFr: 'Highlight', categoryAr: '\u0647\u0627\u064a\u0644\u0627\u064a\u062a' },
  { id: 'll112', nameFr: 'Blond Balayage Lumière', nameAr: 'شعر أشقر بالياج لامع', image: '/images/perruques/long/ll112.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.1, reviews: 55, sold: 29, stock: 42, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll113', nameFr: 'Blond Sable Glamour', nameAr: 'شعر رملي جلامور', image: '/images/perruques/long/ll113.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.1, reviews: 35, sold: 14, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll114', nameFr: 'Blond Platine Soyeux', nameAr: 'شعر بلاتيني حريري', image: '/images/perruques/long/ll114.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.2, reviews: 45, sold: 29, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll115', nameFr: 'Blond Crème Bouclé', nameAr: 'شعر كريمي مجعد', image: '/images/perruques/long/ll115.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 18, sold: 56, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll116', nameFr: 'Blond Champagne Luxe', nameAr: 'شعر شامبانيا فاخر', image: '/images/perruques/long/ll116.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.3, reviews: 21, sold: 60, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll117', nameFr: 'Blond Cendré Naturel', nameAr: 'شعر رمادي طبيعي', image: '/images/perruques/long/ll117.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 10, sold: 58, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll118', nameFr: 'Blond Pêche Doux', nameAr: 'شعر خوخي ناعم', image: '/images/perruques/long/ll118.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.1, reviews: 32, sold: 17, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll119', nameFr: 'Blond Vanille Balayage', nameAr: 'شعر فانيليا بالياج', image: '/images/perruques/long/ll119.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.2, reviews: 26, sold: 17, stock: 62, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll120', nameFr: 'Blond Opale Mèches', nameAr: 'شعر أوبال خصل', image: '/images/perruques/long/ll120.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.9, reviews: 32, sold: 29, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll121', nameFr: 'Blond Marbre Premium', nameAr: 'شعر رخامي بريميوم', image: '/images/perruques/long/ll121.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 52, sold: 55, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll122', nameFr: 'Blond Toffee Vagues', nameAr: 'شعر توفي موجات', image: '/images/perruques/long/ll122.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 18, sold: 46, stock: 58, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll123', nameFr: 'Blond Nacré Lumière', nameAr: 'شعر لؤلؤي لامع', image: '/images/perruques/long/ll123.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.2, reviews: 32, sold: 29, stock: 64, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll124', nameFr: 'Blond Soleil Royal', nameAr: 'شعر أشقر شمسي ملكي', image: '/images/perruques/long/ll124.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 33, sold: 42, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll125', nameFr: 'Blond Platine Lisse Élégance', nameAr: 'شعر بلاتيني ناعم أناقة', image: '/images/perruques/long/ll125.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 30, sold: 38, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll126', nameFr: 'Blond Bouclé Volume', nameAr: 'شعر أشقر مجعد كثيف', image: '/images/perruques/long/ll126.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 20, sold: 13, stock: 41, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll127', nameFr: 'Blond Soyeux Lumière', nameAr: 'شعر أشقر حريري لامع', image: '/images/perruques/long/ll127.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 20, sold: 56, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll128', nameFr: 'Blond Vague Glamour', nameAr: 'شعر أشقر موجة جلامور', image: '/images/perruques/long/ll128.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.3, reviews: 34, sold: 52, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll129', nameFr: 'Blond Lisse Prestige', nameAr: 'شعر أشقر ناعم بريستيج', image: '/images/perruques/long/ll129.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.3, reviews: 11, sold: 57, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll130', nameFr: 'Blond Platine Soyeux', nameAr: 'شعر أشقر بلاتيني حريري', image: '/images/perruques/long/ll130.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 18, sold: 19, stock: 43, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll131', nameFr: 'Blond Lisse Royal', nameAr: 'شعر أشقر ناعم ملكي', image: '/images/perruques/long/ll131.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.2, reviews: 29, sold: 64, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll132', nameFr: 'Blond Lisse Naturel', nameAr: 'شعر أشقر ناعم طبيعي', image: '/images/perruques/long/ll132.jpg', gallery: ['/images/perruques/long/ll132_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 26, sold: 30, stock: 51, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll133', nameFr: 'Blond Frange Élégance', nameAr: 'شعر أشقر غرة أنيقة', image: '/images/perruques/long/ll133.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 20, sold: 22, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll134', nameFr: 'Blond Naturel Soyeux', nameAr: 'شعر أشقر طبيعي حريري', image: '/images/perruques/long/ll134.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 42, sold: 16, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll135', nameFr: 'Blond Vague Volume Glamour', nameAr: 'أشقر مموج بحجم جلامور', image: '/images/perruques/long/ll135.jpg', gallery: ['/images/perruques/long/ll135_2.jpg', '/images/perruques/long/ll135_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 30, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll136', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/long/ll136.jpg', gallery: ['/images/perruques/long/ll136_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 30, sold: 48, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll137', nameFr: 'Diptyque Blond Vague Mixte', nameAr: 'ثنائي أشقر مموج مختلط', image: '/images/perruques/long/ll137.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll138', nameFr: 'Blond Vague Glamour', nameAr: 'أشقر مموج جلامور', image: '/images/perruques/long/ll138.jpg', gallery: ['/images/perruques/long/ll138_2.jpg', '/images/perruques/long/ll138_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll139', nameFr: 'Blond Vague Douce', nameAr: 'أشقر مموج ناعم', image: '/images/perruques/long/ll139.jpg', gallery: ['/images/perruques/long/ll139_2.jpg', '/images/perruques/long/ll139_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll140', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/long/ll140.jpg', gallery: ['/images/perruques/long/ll140_2.jpg', '/images/perruques/long/ll140_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll141', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/long/ll141.jpg', gallery: ['/images/perruques/long/ll141_2.jpg', '/images/perruques/long/ll141_3.jpg', '/images/perruques/long/ll141_4.jpg', '/images/perruques/long/ll141_5.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 42, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll142', nameFr: 'Blond Balayage Vague Douce', nameAr: 'أشقر بالياج مموج ناعم', image: '/images/perruques/long/ll142.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 25, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll143', nameFr: 'Blond Balayage Top Glamour', nameAr: 'أشقر بالياج علوي جلامور', image: '/images/perruques/long/ll143.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll144', nameFr: 'Diptyque Blond Festive', nameAr: 'ثنائي أشقر احتفالي', image: '/images/perruques/long/ll144.jpg', gallery: ['/images/perruques/long/ll144_2.jpg', '/images/perruques/long/ll144_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 30, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll145', nameFr: 'Blond Vague Soyeux', nameAr: 'أشقر مموج حريري', image: '/images/perruques/long/ll145.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll146', nameFr: 'Blond sur Modèle Glamour', nameAr: 'أشقر على عارضة جلامور', image: '/images/perruques/long/ll146.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 42, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll147', nameFr: 'Blond avec Racines Foncées', nameAr: 'أشقر بجذور داكنة', image: '/images/perruques/long/ll147.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 33, sold: 40, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll148', nameFr: 'Blond Vague Élégance', nameAr: 'أشقر مموج أنيق', image: '/images/perruques/long/ll148.jpg', gallery: ['/images/perruques/long/ll148_2.jpg', '/images/perruques/long/ll148_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 30, sold: 45, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll149', nameFr: 'Blond Platine Lisse Racines', nameAr: 'أشقر بلاتيني ناعم بجذور', image: '/images/perruques/long/ll149.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 36, sold: 48, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll150', nameFr: 'Blond Sable Vague Douce', nameAr: 'أشقر رملي موجات ناعمة', image: '/images/perruques/long/ll150.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 31, sold: 43, stock: 47, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll151', nameFr: 'Blond Miel Vague Glamour', nameAr: 'أشقر عسلي مموج جلامور', image: '/images/perruques/long/ll151.jpg', gallery: ['/images/perruques/long/ll151_2.jpg', '/images/perruques/long/ll151_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 35, sold: 47, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll152', nameFr: 'Blond Clair Lisse Prestige', nameAr: 'أشقر فاتح ناعم بريستيج', image: '/images/perruques/long/ll152.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 30, sold: 42, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll153', nameFr: 'Blond Ombré Vague Signature', nameAr: 'أشقر أومبريه مموج مميز', image: '/images/perruques/long/ll153.jpg', gallery: ['/images/perruques/long/ll153_2.jpg', '/images/perruques/long/ll153_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 37, sold: 49, stock: 38, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll154', nameFr: 'Blond Vanille Vague Luxe', nameAr: 'أشقر فانيليا موجات فاخرة', image: '/images/perruques/long/ll154.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 39, sold: 51, stock: 42, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll155', nameFr: 'Balayage Blond Vague Glamour', nameAr: 'أشقر مموج بالياج جلامور', image: '/images/perruques/long/ll155.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.3, reviews: 11, sold: 57, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll156', nameFr: 'Triptyque Balayage Blond Mixte', nameAr: 'ثلاثي أشقر بالياج مختلط', image: '/images/perruques/long/ll156.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 18, sold: 19, stock: 43, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll157', nameFr: 'Platine Lisse Argenté Intense', nameAr: 'فضي ناعم بلاتيني كثيف', image: '/images/perruques/long/ll157.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.2, reviews: 29, sold: 64, stock: 49, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll158', nameFr: 'Balayage Blond Vague Soyeuse', nameAr: 'أشقر مموج بالياج حريري', image: '/images/perruques/long/ll158.jpg', gallery: ['/images/perruques/long/ll158_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 26, sold: 30, stock: 51, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll159', nameFr: 'Balayage Blond Vague Élégance', nameAr: 'أشقر مموج بالياج أنيق', image: '/images/perruques/long/ll159.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 20, sold: 22, stock: 39, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll160', nameFr: 'Balayage Châtain Foncé Vague Floral', nameAr: 'كستنائي داكن مموج بالياج زهري', image: '/images/perruques/long/ll160.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 42, sold: 21, stock: 64, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll161', nameFr: 'Balayage Blond Platine Vague', nameAr: 'أشقر بلاتيني مموج بالياج', image: '/images/perruques/long/ll161.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 12, sold: 45, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll162', nameFr: 'Balayage Blond Cendré Vague', nameAr: 'أشقر رمادي مموج بالياج', image: '/images/perruques/long/ll162.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 29, sold: 21, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll163', nameFr: 'Blond Balayage Vague Glamour', nameAr: 'أشقر بالياج مموج جلامور', image: '/images/perruques/long/ll163.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 33, sold: 26, stock: 46, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll164', nameFr: 'Blond Miel Vague Douce', nameAr: 'أشقر عسلي مموج ناعم', image: '/images/perruques/long/ll164.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 25, sold: 18, stock: 54, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll165', nameFr: 'Blond Beige Lisse', nameAr: 'أشقر بيج ناعم', image: '/images/perruques/long/ll165.jpg', gallery: ['/images/perruques/long/ll165_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 18, sold: 28, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll166', nameFr: 'Blond Miel Lisse', nameAr: 'أشقر عسلي ناعم', image: '/images/perruques/long/ll166.jpg', gallery: ['/images/perruques/long/ll166_2.jpg', '/images/perruques/long/ll166_3.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 28, sold: 46, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll167', nameFr: 'Blond Cendré Lisse', nameAr: 'أشقر رمادي ناعم', image: '/images/perruques/long/ll167.jpg', gallery: ['/images/perruques/long/ll167_2.jpg', '/images/perruques/long/ll167_3.jpg', '/images/perruques/long/ll167_4.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 33, sold: 55, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll168', nameFr: 'Blond Nude Lisse', nameAr: 'أشقر نيود ناعم', image: '/images/perruques/long/ll168.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 38, sold: 29, stock: 56, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll169', nameFr: 'Blond Vanille Lisse', nameAr: 'أشقر فانيلا ناعم', image: '/images/perruques/long/ll169.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 43, sold: 38, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll170', nameFr: 'Blond Platine Lisse', nameAr: 'أشقر بلاتيني ناعم', image: '/images/perruques/long/ll170.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 18, sold: 47, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll171', nameFr: 'Blond Beige Vague', nameAr: 'أشقر بيج مموج', image: '/images/perruques/long/ll171.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 28, sold: 30, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll172', nameFr: 'Blond Miel Vague', nameAr: 'أشقر عسلي مموج', image: '/images/perruques/long/ll172.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 38, sold: 48, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll173', nameFr: 'Blond Nude Vague', nameAr: 'أشقر نيود مموج', image: '/images/perruques/long/ll173.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 18, sold: 31, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll174', nameFr: 'Blond Vanille Vague', nameAr: 'أشقر فانيلا مموج', image: '/images/perruques/long/ll174.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 23, sold: 40, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll175', nameFr: 'Blond Platine Vague', nameAr: 'أشقر بلاتيني مموج', image: '/images/perruques/long/ll175.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 28, sold: 49, stock: 56, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll176', nameFr: 'Blond Beige Ondulé', nameAr: 'أشقر بيج متموج', image: '/images/perruques/long/ll176.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 38, sold: 32, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll177', nameFr: 'Balayage Blond Ondulé', nameAr: 'بالياج أشقر متموج', image: '/images/perruques/long/ll177.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 43, sold: 41, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll178', nameFr: 'Blond Cendré Ondulé', nameAr: 'أشقر رمادي متموج', image: '/images/perruques/long/ll178.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 23, sold: 59, stock: 56, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll179', nameFr: 'Blond Nude Ondulé', nameAr: 'أشقر نيود متموج', image: '/images/perruques/long/ll179.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 28, sold: 33, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll180', nameFr: 'Blond Vanille Ondulé', nameAr: 'أشقر فانيلا متموج', image: '/images/perruques/long/ll180.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 33, sold: 42, stock: 44, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll181', nameFr: 'Blond Platine Ondulé', nameAr: 'أشقر بلاتيني متموج', image: '/images/perruques/long/ll181.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 38, sold: 51, stock: 48, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll182', nameFr: 'Blond Sable Ondulé', nameAr: 'أشقر رملي متموج', image: '/images/perruques/long/ll182.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 43, sold: 60, stock: 52, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll183', nameFr: 'Blond Beige Soyeux', nameAr: 'أشقر بيج حريري', image: '/images/perruques/long/ll183.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.6, reviews: 18, sold: 34, stock: 56, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll184', nameFr: 'Balayage Blond Soyeux', nameAr: 'بالياج أشقر حريري', image: '/images/perruques/long/ll184.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.4, reviews: 23, sold: 43, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll185', nameFr: 'Blond Sable Lisse Long', nameAr: 'أشقر رملي ناعم طويل', image: '/images/perruques/long/ll185.jpg', gallery: ['/images/perruques/long/ll185_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.5, reviews: 20, sold: 29, stock: 42, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll186', nameFr: 'Blond Vanille Bouclé Salon', nameAr: 'أشقر فانيلا مجعد', image: '/images/perruques/long/ll186.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.7, reviews: 32, sold: 43, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll188', nameFr: 'Blond Cendré Lisse Longue', nameAr: 'أشقر رمادي ناعم طويل', image: '/images/perruques/long/ll188.jpg', gallery: ['/images/perruques/long/ll188_2.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — أشقر', basePrice: 3900, rating: 4.8, reviews: 34, sold: 47, stock: 41, category: 'blonde', categoryFr: 'Blond', categoryAr: 'أشقر' },
  { id: 'll214', nameFr: 'Blond Platine Lisse Luxe', nameAr: '\u0634\u0639\u0631 \u0628\u0644\u0627\u062a\u064a\u0646\u064a \u0623\u0634\u0642\u0631 \u0646\u0627\u0639\u0645 \u0641\u0627\u062e\u0631', image: '/images/perruques/blonde/bl001.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 60, sold: 80, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll215', nameFr: 'Blond Dor\u00e9 Ondul\u00e9 Glamour', nameAr: '\u0634\u0639\u0631 \u0630\u0647\u0628\u064a \u0645\u0645\u0648\u062c \u0623\u0646\u064a\u0642', image: '/images/perruques/blonde/bl002.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 20, sold: 33, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll216', nameFr: 'Blond Miel Vagues Douces', nameAr: '\u0634\u0639\u0631 \u0639\u0633\u0644\u064a \u0645\u0648\u062c\u0627\u062a \u0646\u0627\u0639\u0645\u0629', image: '/images/perruques/blonde/bl003.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 13, sold: 21, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll217', nameFr: 'Blond Cr\u00e8me Balayage', nameAr: '\u0634\u0639\u0631 \u0643\u0631\u064a\u0645\u064a \u0628\u0627\u0644\u064a\u0627\u062c', image: '/images/perruques/blonde/bl005.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 31, sold: 46, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll218', nameFr: 'Blond Toffee Boucl\u00e9', nameAr: '\u0634\u0639\u0631 \u062a\u0648\u0641\u064a \u0645\u062c\u0639\u062f', image: '/images/perruques/blonde/bl025.jpg', gallery: ['/images/perruques/blonde/bl006.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 14, sold: 21, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll219', nameFr: 'Blond Vanille Volume', nameAr: '\u0634\u0639\u0631 \u0641\u0627\u0646\u064a\u0644\u064a\u0627 \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl010.jpg', gallery: ['/images/perruques/blonde/bl008.jpg', '/images/perruques/blonde/bl007.jpg', '/images/perruques/blonde/bl012.jpg', '/images/perruques/blonde/bl015.jpg', '/images/perruques/blonde/bl024.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 12, sold: 27, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll220', nameFr: 'Blond P\u00eache Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u062e\u0648\u062e\u064a \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl009.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 41, sold: 54, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll221', nameFr: 'Blond Nacr\u00e9 Frange', nameAr: '\u0634\u0639\u0631 \u0644\u0624\u0644\u0624\u064a \u0628\u063a\u0631\u0629', image: '/images/perruques/blonde/bl013.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 34, sold: 42, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll222', nameFr: 'Blond Ros\u00e9 Balayage', nameAr: '\u0634\u0639\u0631 \u0648\u0631\u062f\u064a \u0628\u0627\u0644\u064a\u0627\u062c', image: '/images/perruques/blonde/bl014.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 21, sold: 40, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll223', nameFr: 'Blond Poudr\u00e9 Volume', nameAr: '\u0634\u0639\u0631 \u0628\u0648\u062f\u0631\u0629 \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl020.jpg', gallery: ['/images/perruques/blonde/bl016.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 34, sold: 47, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll224', nameFr: 'Blond Caramel Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u0643\u0631\u0627\u0645\u064a\u0644 \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl022.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 39, sold: 56, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll225', nameFr: 'Blond Satin Frange', nameAr: '\u0634\u0639\u0631 \u0633\u0627\u062a\u0627\u0646 \u0628\u063a\u0631\u0629', image: '/images/perruques/blonde/bl026.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 33, sold: 48, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll226', nameFr: 'Blond \u00c9cru Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u062e\u0627\u0645\u064a \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl028.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 57, sold: 72, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll227', nameFr: 'Blond Perle Lisse Luxe', nameAr: '\u0634\u0639\u0631 \u0644\u0624\u0644\u0624\u064a \u0646\u0627\u0639\u0645 \u0641\u0627\u062e\u0631', image: '/images/perruques/blonde/bl058.jpg', gallery: ['/images/perruques/blonde/bl061.jpg', '/images/perruques/blonde/bl059.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 39, sold: 55, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll228', nameFr: 'Blond Beige Volumineux', nameAr: '\u0634\u0639\u0631 \u0628\u064a\u062c \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl060.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 32, sold: 46, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll229', nameFr: 'Blond Miel Intense', nameAr: '\u0634\u0639\u0631 \u0639\u0633\u0644\u064a \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl062.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 13, sold: 28, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll230', nameFr: 'Blond Nacr\u00e9 Vagues', nameAr: '\u0634\u0639\u0631 \u0644\u0624\u0644\u0624\u064a \u0645\u0648\u062c\u0627\u062a', image: '/images/perruques/blonde/bl073.jpg', gallery: ['/images/perruques/blonde/bl067.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 20, sold: 40, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll231', nameFr: 'Blond P\u00eache Lisse', nameAr: '\u0634\u0639\u0631 \u062e\u0648\u062e\u064a \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl068.jpg', gallery: ['/images/perruques/blonde/bl070.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 25, sold: 38, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll232', nameFr: 'Blond Cristal Volume', nameAr: '\u0634\u0639\u0631 \u0643\u0631\u064a\u0633\u062a\u0627\u0644\u064a \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl075.jpg', gallery: ['/images/perruques/blonde/bl071.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 37, sold: 54, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll233', nameFr: 'Blond Champagne Balayage', nameAr: '\u0634\u0639\u0631 \u0634\u0627\u0645\u0628\u0627\u0646\u064a\u0627 \u0628\u0627\u0644\u064a\u0627\u062c', image: '/images/perruques/blonde/bl069.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 15, sold: 32, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll234', nameFr: 'Blond Moka Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u0645\u0648\u0643\u0627 \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl078.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 20, sold: 30, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll235', nameFr: 'Blond Platine Glamour', nameAr: '\u0634\u0639\u0631 \u0628\u0644\u0627\u062a\u064a\u0646\u064a \u062c\u0644\u0627\u0645\u0648\u0631', image: '/images/perruques/blonde/bl079.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 34, sold: 39, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll236', nameFr: 'Blond Dor\u00e9 Vagues Luxe', nameAr: '\u0634\u0639\u0631 \u0630\u0647\u0628\u064a \u0645\u0648\u062c\u0627\u062a \u0641\u0627\u062e\u0631\u0629', image: '/images/perruques/blonde/bl080.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 23, sold: 41, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll237', nameFr: 'Blond Polaire Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u0642\u0637\u0628\u064a \u0623\u0634\u0642\u0631 \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl029.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 17, sold: 33, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll238', nameFr: 'Blond Dune Lisse', nameAr: '\u0634\u0639\u0631 \u0643\u062b\u064a\u0641 \u0623\u0634\u0642\u0631 \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl030.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 8, sold: 21, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll239', nameFr: 'Blond Festif Miel', nameAr: '\u0634\u0639\u0631 \u0639\u0633\u0644\u064a \u0627\u062d\u062a\u0641\u0627\u0644\u064a', image: '/images/perruques/blonde/bl031.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 33, sold: 46, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll240', nameFr: 'Blond Nude \u00c9l\u00e9gant', nameAr: '\u0634\u0639\u0631 \u0639\u0627\u0631\u064a \u0623\u0646\u064a\u0642', image: '/images/perruques/blonde/bl032.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 17, sold: 32, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll241', nameFr: 'Blond Ivoire Doux', nameAr: '\u0634\u0639\u0631 \u0639\u0627\u062c\u064a \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl033.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 15, sold: 21, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll242', nameFr: 'Blond Perle Frange', nameAr: '\u0634\u0639\u0631 \u0644\u0624\u0644\u0624\u064a \u0628\u063a\u0631\u0629', image: '/images/perruques/blonde/bl034.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 49, sold: 64, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll243', nameFr: 'Blond Solaire Lisse', nameAr: '\u0634\u0639\u0631 \u0634\u0645\u0633\u064a \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl036.jpg', gallery: ['/images/perruques/blonde/bl041.jpg', '/images/perruques/blonde/bl048.jpg', '/images/perruques/blonde/bl052.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 34, sold: 43, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll244', nameFr: 'Blond Cr\u00e8me Boucl\u00e9', nameAr: '\u0634\u0639\u0631 \u0643\u0631\u064a\u0645\u064a \u0645\u062c\u0639\u062f', image: '/images/perruques/blonde/bl037.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 59, sold: 75, stock: 35, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll245', nameFr: 'Blond Platine \u00c9l\u00e9gant', nameAr: '\u0634\u0639\u0631 \u0628\u0644\u0627\u062a\u064a\u0646\u064a \u0623\u0646\u064a\u0642', image: '/images/perruques/blonde/bl039.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 58, sold: 63, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll246', nameFr: 'Blond Topaze Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u062a\u0648\u0628\u0627\u0632 \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl043.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 42, sold: 49, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll247', nameFr: 'Blond Marbre Lisse', nameAr: '\u0634\u0639\u0631 \u0631\u062e\u0627\u0645\u064a \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl045.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 13, sold: 32, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll248', nameFr: 'Blond Dor\u00e9 Intense', nameAr: '\u0634\u0639\u0631 \u0630\u0647\u0628\u064a \u0643\u062b\u064a\u0641', image: '/images/perruques/blonde/bl046.jpg', gallery: ['/images/perruques/blonde/bl053.jpg'], typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 22, sold: 29, stock: 40, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll249', nameFr: 'Blond Caramel Lisse', nameAr: '\u0634\u0639\u0631 \u0643\u0631\u0627\u0645\u064a\u0644 \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl050.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 27, sold: 43, stock: 45, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll250', nameFr: 'Blond Opale Ondul\u00e9', nameAr: '\u0634\u0639\u0631 \u0623\u0648\u0628\u0627\u0644 \u0645\u0645\u0648\u062c', image: '/images/perruques/blonde/bl051.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 46, sold: 53, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll251', nameFr: 'Blond Miel Premium', nameAr: '\u0634\u0639\u0631 \u0639\u0633\u0644\u064a \u0628\u0631\u064a\u0645\u064a\u0648\u0645', image: '/images/perruques/blonde/bl057.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 52, sold: 66, stock: 55, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll252', nameFr: 'Blond Solaire \u00c9clat', nameAr: '\u0634\u0639\u0631 \u0634\u0645\u0633\u064a \u0644\u0627\u0645\u0639', image: '/images/perruques/blonde/bl063.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 4.5, reviews: 13, sold: 26, stock: 50, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll253', nameFr: 'Blond Moka Lisse', nameAr: '\u0634\u0639\u0631 \u0645\u0648\u0643\u0627 \u0646\u0627\u0639\u0645', image: '/images/perruques/blonde/bl019.jpg', typeFr: 'Perruque Longue — Blond', typeAr: 'باروكة طويلة — \u0623\u0634\u0642\u0631', basePrice: 3900, rating: 5, reviews: 39, sold: 55, stock: 60, category: 'blonde', categoryFr: 'Blond', categoryAr: '\u0623\u0634\u0642\u0631' },
  { id: 'll187', nameFr: 'Rouge Grenat Ondulé', nameAr: 'أحمر عنابي متموج', image: '/images/perruques/long/ll187.jpg', typeFr: 'Perruque Longue — Rouge', typeAr: 'باروكة طويلة — أحمر', basePrice: 3900, rating: 4.6, reviews: 22, sold: 31, stock: 44, category: 'red', categoryFr: 'Rouge', categoryAr: 'أحمر' },
  { id: 'll208', nameFr: 'Ombr\xe9 Blond Glamour', nameAr: '\u0623\u0648\u0645\u0628\u0631\u064a\u0647 \u0623\u0634\u0642\u0631 \u0623\u0646\u064a\u0642', image: '/images/perruques/ombre/om001.jpg', typeFr: 'Perruque Longue — Ombr\xe9', typeAr: 'باروكة طويلة — \u0623\u0648\u0645\u0628\u0631\u064a\u0647', basePrice: 3900, rating: 5, reviews: 20, sold: 30, stock: 35, category: 'ombre', categoryFr: 'Ombr\xe9', categoryAr: '\u0623\u0648\u0645\u0628\u0631\u064a\u0647' },
  { id: 'll209', nameFr: 'Ombr\xe9 Miel Lisse Luxe', nameAr: '\u0623\u0648\u0645\u0628\u0631\u064a\u0647 \u0639\u0633\u0644\u064a \u0646\u0627\u0639\u0645 \u0641\u0627\u062e\u0631', image: '/images/perruques/ombre/om003.jpg', typeFr: 'Perruque Longue — Ombr\xe9', typeAr: 'باروكة طويلة — \u0623\u0648\u0645\u0628\u0631\u064a\u0647', basePrice: 3900, rating: 5, reviews: 30, sold: 40, stock: 45, category: 'ombre', categoryFr: 'Ombr\xe9', categoryAr: '\u0623\u0648\u0645\u0628\u0631\u064a\u0647' },
];



/* ═══════════════════════════════════════════
   VARIANT OPTIONS (shared)
   ═══════════════════════════════════════════ */

const lengths = [
  '20 pouces', '22 pouces', '24 pouces',
  '26 pouces', '28 pouces', '30 pouces',
];
const densities = ['120%', '150%', '180%', '220%', '280%'];
const hairTypes = ['Lisses', 'Ondul\u00e9s', 'Cr\u00e9pus', 'Fris\u00e9s'];
const wigCaps = [
  '5\u00d75 Glueless Wig', '13\u00d74 Lace Front Wig', '13\u00d76 Lace Front Wig',
  '2\u00d76 Lace', '6\u00d76 Closure Wig', '7\u00d77 Closure Wig',
  '360\u00b0 Lace', 'Full Lace Wig', 'Silicone M\u00e9dicale', 'Silk M\u00e9dicale', 'Mono M\u00e9dicale',
];
const wigSizes = ['Standard', 'Taille S', 'Taille M', 'Taille L', 'Sur Mesure'];

/* Twenty inches is the price the page quotes; every longer length adds
   the same hundred, as the studio set it. Each supplement reaches the
   struck-out figure too, so the saving stays the saving. */
const priceMap: Record<string, number> = {
  '20 pouces': 0, '22 pouces': 100, '24 pouces': 200,
  '26 pouces': 300, '28 pouces': 400, '30 pouces': 500,
};
const originalMap: Record<string, number> = {
  '20 pouces': 0, '22 pouces': 100, '24 pouces': 200,
  '26 pouces': 300, '28 pouces': 400, '30 pouces': 500,
};
const densitySupp: Record<string, number> = { '220%': 150, '280%': 200 };
const capSupp: Record<string, number> = {
  '13\u00d76 Lace Front Wig': 100,
  '360\u00b0 Lace': 200, 'Full Lace Wig': 200,
  'Silicone M\u00e9dicale': 200, 'Silk M\u00e9dicale': 200, 'Mono M\u00e9dicale': 200,
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════ */

export default function PerruquesLong() {
  const { lang, isRTL } = useLanguage();
  const { price: money } = useCurrency();
  const { add: addToCart, open: openCart } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('product');

  const [mainIdx, setMainIdx] = useState(0);
  const [selLength, setSelLength] = useState('20 pouces');
  const [selDensity, setSelDensity] = useState('180%');
  const [selHairType, setSelHairType] = useState('Ondul\u00e9s');
  const [selCap, setSelCap] = useState('13\u00d74 Lace Front Wig');
  const [selSize, setSelSize] = useState('Standard');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [note, setNote] = useState('');
  const [shade, setShade] = useState<Shade | null>(null);
  const [zoom, setZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0.5, y: 0.5 });
  const imgRef = useRef<HTMLDivElement>(null);

  const selectedProduct = products.find(p => p.id === selectedId);

  const basePrice = selectedProduct?.basePrice || 420;
  /* a shade that costs more to make carries its supplement into both
     figures, so the discount on the page stays what it says */
  const price = basePrice + (priceMap[selLength] || 0) + (densitySupp[selDensity] || 0) + (capSupp[selCap] || 0) + (shade?.surcharge || 0);
  const original = (basePrice + 400) + (originalMap[selLength] || 0) + (densitySupp[selDensity] || 0) + (capSupp[selCap] || 0) + (shade?.surcharge || 0);
  const discount = Math.round((1 - price / original) * 100);


  useEffect(() => { window.scrollTo(0, 0); }, [selectedId]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    setZoomPos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
  };

  /* The basket line carries everything the shop needs to fill the order:
     which wig, which options, how many, and what one costs. */
  const cartLine = () => ({
    id: selectedProduct!.id,
    nameFr: selectedProduct!.nameFr,
    nameAr: selectedProduct!.nameAr,
    image: selectedProduct!.image,
    unitPrice: price,
    qty,
    /* the note joins the options, so it reaches the cart, the
       checkout and the order mail, and keeps its own line */
    options: [selLength, selDensity, selHairType, selCap, selSize,
      shade ? `Couleur : ${shadeLabel(shade)}` : '',
      note.trim() ? `Note : ${note.trim()}` : ''].filter(Boolean),
  });

  const handleAdd = () => {
    if (!selectedProduct) return;
    addToCart(cartLine());
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  /* "Buy now" is the same add, minus the wait: it opens the basket so she can
     send the order straight away. */
  const handleBuyNow = () => {
    if (!selectedProduct) return;
    addToCart(cartLine());
    openCart();
  };

  const openProduct = (id: string) => {
    setSearchParams({ product: id });
    setMainIdx(0);
    setSelLength('20 pouces');
    setSelDensity('180%');
    setSelHairType('Ondul\u00e9s');
    setSelCap('13\u00d74 Lace Front Wig');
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
            {tl(lang, { fr: 'COLLECTION PERRUQUES LONGUES', ar: 'مجموعة الباروكات الطويلة', tr: 'UZUN PERUK KOLEKSİYONU', ru: 'КОЛЛЕКЦИЯ ДЛИННЫХ ПАРИКОВ', de: 'KOLLEKTION LANGE PERÜCKEN', en: 'LONG WIG COLLECTION', es: 'COLECCIÓN DE PELUCAS LARGAS', it: 'COLLEZIONE PARRUCCHE LUNGHE' })} — {products.length} {tl(lang, { fr: 'MODÈLES', ar: 'موديل', tr: 'MODEL', ru: 'МОДЕЛЕЙ', de: 'MODELLE', en: 'MODELS', es: 'MODELOS', it: 'MODELLI' })}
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
    { label: tl(lang, { fr: 'Longueur', ar: '\u0627\u0644\u0637\u0648\u0644' }), value: '20" \u2013 30"' },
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
    `La lace front HD transparente assure une int\u00e9gration parfaite et une ligne frontale discr\u00e8te. Densit\u00e9 personnalisable de 130% \u00e0 280%, longueurs disponibles de 20" \u00e0 30".`,,
    `Chez Toujours Belle, d\u00e9couvrez une s\u00e9lection exclusive de cheveux : Raw Hair, Virgin Hair, Remy Hair, Single Donor, European, Brazilian, Russian, Vietnamese, Indian et bien d\u2019autres. Une vari\u00e9t\u00e9 de textures et de qualit\u00e9s pour r\u00e9pondre \u00e0 toutes vos envies.`
  ],
    ar: [
    `\u0628\u0627\u0631\u0648\u0643\u0629 \u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0628\u0631\u064a\u0645\u064a\u0648\u0645 ${name} \u2014 \u062c\u0648\u062f\u0629 \u0639\u0627\u0644\u064a\u0629`,
    `\u0647\u0630\u0647 \u0627\u0644\u0628\u0627\u0631\u0648\u0643\u0629 \u0627\u0644\u0637\u0648\u064a\u0644\u0629 \u0627\u0644\u0631\u0627\u0626\u0639\u0629 \u0628\u0627\u0644\u0644\u0648\u0646 ${catLabel} \u0645\u0635\u0646\u0648\u0639\u0629 \u0645\u0646 \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0641\u0627\u0626\u0642 \u0627\u0644\u062c\u0648\u062f\u0629. \u062a\u0648\u0641\u0631 \u0627\u0644\u0623\u0644\u064a\u0627\u0641 \u0646\u0639\u0648\u0645\u0629 \u062d\u0631\u064a\u0631\u064a\u0629 \u0648\u0644\u0645\u0639\u0627\u0646 \u0637\u0628\u064a\u0639\u064a \u0648\u062d\u0631\u0643\u0629 \u0633\u0644\u0633\u0629 \u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0648\u0627\u0642\u0639\u064a\u0629.`,
    `\u064a\u0636\u0645\u0646 \u0627\u0644\u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0627\u0644\u0634\u0641\u0627\u0641 HD \u0627\u0646\u062f\u0645\u0627\u062c\u0627\u064b \u0645\u062b\u0627\u0644\u064a\u0627\u064b \u0648\u062e\u0637\u0627\u064b \u0623\u0645\u0627\u0645\u064a\u0627\u064b \u062f\u0642\u064a\u0642\u0627\u064b. \u0643\u062b\u0627\u0641\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062a\u062e\u0635\u064a\u0635 \u0645\u0646 130% \u0625\u0644\u0649 280%\u060c \u0648\u0623\u0637\u0648\u0627\u0644 \u0645\u062a\u0648\u0641\u0631\u0629 \u0645\u0646 20" \u0625\u0644\u0649 30".`,,
    `\u0641\u064a Toujours Belle\u060c \u0627\u0643\u062a\u0634\u0641\u064a \u062a\u0634\u0643\u064a\u0644\u0629 \u062d\u0635\u0631\u064a\u0629 \u0645\u0646 \u0627\u0644\u0634\u0639\u0631: Raw Hair \u0648Virgin Hair \u0648Remy Hair \u0648Single Donor \u0648European \u0648Brazilian \u0648Russian \u0648Vietnamese \u0648Indian \u0648\u063a\u064a\u0631\u0647\u0627 \u0627\u0644\u0643\u062b\u064a\u0631. \u062a\u0646\u0648\u0651\u0639 \u0641\u064a \u0627\u0644\u0645\u0644\u0645\u0633 \u0648\u0627\u0644\u062c\u0648\u062f\u0629 \u064a\u0644\u0628\u0651\u064a \u0643\u0644 \u0631\u063a\u0628\u0627\u062a\u0643.`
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
          <div>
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
            <ShadePicker value={shade} onChange={setShade} />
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

            {/* Variant Selectors */}
            <div className="mb-4">
              <div className="flex items-center justify-between gap-3 mb-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--tb-text)', margin: 0 }}>{t.length}: <span style={{ color: '#888' }}>{selLength}</span></p>
                <LengthGuide />
              </div>
              <div className="flex gap-2 flex-wrap">
                {lengths.map(l => <button key={l} onClick={() => setSelLength(l)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selLength === l ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selLength === l ? 'var(--tb-tint)' : 'var(--tb-card)', color: selLength === l ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selLength === l ? 500 : 400 }}>{l}</button>)}
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between gap-3 mb-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--tb-text)', margin: 0 }}>{t.density}: <span style={{ color: '#888' }}>{selDensity}</span></p>
                <VolumeGuide />
              </div>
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
              <div className="flex items-center justify-between gap-3 mb-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--tb-text)', margin: 0 }}>{t.capType}: <span style={{ color: '#888' }}>{selCap}</span></p>
                <CapGuide />
              </div>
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

            {/* A note the customer writes, carried on the cart line */}
            <div className="mb-5">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--tb-text)' }}>
                {tl(lang, { fr: 'Ajouter une note \u00e0 votre commande', ar: '\u0623\u0636\u0641 \u0645\u0644\u0627\u062d\u0638\u0629 \u0625\u0644\u0649 \u0637\u0644\u0628\u0643', tr: 'Sipari\u015finize not ekleyin', ru: '\u0414\u043e\u0431\u0430\u0432\u044c\u0442\u0435 \u043a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439 \u043a \u0437\u0430\u043a\u0430\u0437\u0443', de: 'F\u00fcgen Sie Ihrer Bestellung eine Notiz hinzu', en: 'Add a note to your order', es: 'A\u00f1ade una nota a tu pedido', it: 'Aggiungi una nota al tuo ordine' })}
              </p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 300))}
                rows={3}
                maxLength={300}
                className="w-full p-3 text-sm rounded-lg resize-y"
                style={{ border: '1px solid var(--tb-border)', backgroundColor: 'var(--tb-card)', color: 'var(--tb-text)', fontFamily: "'Inter', sans-serif" }}
              />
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
              <button onClick={handleBuyNow} className="cursor-pointer px-4 py-3 rounded-lg border text-sm font-medium transition-all hover:bg-[var(--tb-tint)]" style={{ borderColor: '#d4a5a5', color: 'var(--tb-tint-text)' }}>{t.buyNow}</button>
              <button className="w-10 h-10 flex items-center justify-center rounded-lg border transition-all hover:bg-[var(--tb-tint)]" style={{ borderColor: 'var(--tb-border)' }}><Heart size={18} color="#d4a5a5" /></button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {[
                { icon: <Ruler size={18} color="#d4a5a5" />, text: tl(lang, { fr: 'Commande personnalis\u00e9e', ar: '\u0637\u0644\u0628 \u0645\u062e\u0635\u0635', tr: 'Ki\u015fiye \u00f6zel sipari\u015f', ru: '\u0418\u043d\u0434\u0438\u0432\u0438\u0434\u0443\u0430\u043b\u044c\u043d\u044b\u0439 \u0437\u0430\u043a\u0430\u0437', de: 'Ma\u00dfanfertigung', en: 'Made to order', es: 'Pedido personalizado', it: 'Ordine personalizzato' })},
                { icon: <Package size={18} color="#d4a5a5" />, text: tl(lang, { fr: 'Livr\u00e9e en 5-10 jours', ar: '\u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u062e\u0644\u0627\u0644 5-10 \u0623\u064a\u0627\u0645', tr: '5-10 g\u00fcnde teslim', ru: '\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u0437\u0430 5\u201310 \u0434\u043d\u0435\u0439', de: 'Lieferung in 5-10 Tagen', en: 'Delivered in 5-10 days', es: 'Entrega en 5-10 d\u00edas', it: 'Consegna in 5-10 giorni' })},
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
