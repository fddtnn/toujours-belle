import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useLanguage, tl } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { LengthGuide, VolumeGuide, CapGuide } from '../components/SpecGuide';
import { useCart } from '../context/CartContext';
import {
  Star, Heart, Minus, Plus, Ruler,
  ChevronRight, Sparkles, Check, Package, AlertTriangle, ArrowLeft
} from 'lucide-react';
import ShadePicker from '../components/ShadePicker';
import { shadeLabel, type Shade } from '../data/shades';
import Footer from '../sections/Footer';

/* ═══════════════════════════════════════════
   PRODUCT DATA — Demi-perruques, the supplier's own order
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
  /* The grid groups by category, which for the new arrivals is the
     collection rather than a shade; the copy still needs a colour. */
  colorFr?: string;
  colorAr?: string;
}

const products: WigProduct[] = [
  { id: 'dp001', nameFr: 'Demi-Perruque Nuancier Brun & Blond', nameAr: 'نصف باروكة تدرّج بني وأشقر', image: '/images/perruques/demi-perruques/dp001.jpg', gallery: ['/images/perruques/demi-perruques/dp001_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 35, sold: 30, stock: 42, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp002', nameFr: 'Demi-Perruque Brun Foncé Base Soie', nameAr: 'نصف باروكة بني غامق بقاعدة حرير', image: '/images/perruques/demi-perruques/dp002.jpg', gallery: ['/images/perruques/demi-perruques/dp002_2.jpg', '/images/perruques/demi-perruques/dp002_3.jpg'], typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.5, reviews: 41, sold: 27, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp003', nameFr: 'Demi-Perruque Nuancier Noir à Blond', nameAr: 'نصف باروكة تدرّج من الأسود إلى الأشقر', image: '/images/perruques/demi-perruques/dp003.jpg', gallery: ['/images/perruques/demi-perruques/dp003_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.6, reviews: 28, sold: 56, stock: 46, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp004', nameFr: 'Demi-Perruque Duo Brun & Blond', nameAr: 'نصف باروكة ثنائية بني وأشقر', image: '/images/perruques/demi-perruques/dp004.jpg', gallery: ['/images/perruques/demi-perruques/dp004_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.9, reviews: 21, sold: 44, stock: 50, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp085', nameFr: 'Demi-Perruque Trio Noir & Brun', nameAr: 'نصف باروكة ثلاثية أسود وبني', image: '/images/perruques/demi-perruques/dp085.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 48, sold: 35, stock: 32, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp006', nameFr: 'Demi-Perruque Balayage Blond Ondulé', nameAr: 'نصف باروكة بالياج أشقر مموّج', image: '/images/perruques/demi-perruques/dp006.jpg', gallery: ['/images/perruques/demi-perruques/dp006_2.jpg', '/images/perruques/demi-perruques/dp006_3.jpg', '/images/perruques/demi-perruques/dp006_5.jpg', '/images/perruques/demi-perruques/dp006_6.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 39, sold: 35, stock: 30, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp007', nameFr: 'Demi-Perruque Lisse Cinq Nuances', nameAr: 'نصف باروكة ناعمة بخمس درجات', image: '/images/perruques/demi-perruques/dp007.jpg', gallery: ['/images/perruques/demi-perruques/dp007_2.jpg', '/images/perruques/demi-perruques/dp007_3.jpg', '/images/perruques/demi-perruques/dp007_4.jpg', '/images/perruques/demi-perruques/dp007_5.jpg'], typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.7, reviews: 45, sold: 32, stock: 31, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp008', nameFr: 'Demi-Perruque Ombré Trois Tons', nameAr: 'نصف باروكة أومبري بثلاث درجات', image: '/images/perruques/demi-perruques/dp008.jpg', gallery: ['/images/perruques/demi-perruques/dp008_2.jpg'], typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.9, reviews: 20, sold: 29, stock: 32, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp009', nameFr: 'Demi-Perruque Lisse Racines Contrastées', nameAr: 'نصف باروكة ناعمة بجذور متباينة', image: '/images/perruques/demi-perruques/dp009.jpg', gallery: ['/images/perruques/demi-perruques/dp009_2.jpg', '/images/perruques/demi-perruques/dp009_3.jpg', '/images/perruques/demi-perruques/dp009_4.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 26, sold: 26, stock: 33, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp010', nameFr: 'Demi-Perruque Blond Polaire & Brun Bouclé', nameAr: 'نصف باروكة أشقر ثلجي وبني مجعّد', image: '/images/perruques/demi-perruques/dp010.jpg', gallery: ['/images/perruques/demi-perruques/dp010_2.jpg', '/images/perruques/demi-perruques/dp010_3.jpg', '/images/perruques/demi-perruques/dp010_4.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 32, sold: 23, stock: 34, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp011', nameFr: 'Demi-Perruque Blond Miel Ondulé', nameAr: 'نصف باروكة أشقر عسلي مموّج', image: '/images/perruques/demi-perruques/dp011.jpg', gallery: ['/images/perruques/demi-perruques/dp011_2.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 38, sold: 58, stock: 35, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp012', nameFr: 'Demi-Perruque Éventail Blond & Brun', nameAr: 'نصف باروكة مروحة أشقر وبني', image: '/images/perruques/demi-perruques/dp012.jpg', gallery: ['/images/perruques/demi-perruques/dp012_2.jpg', '/images/perruques/demi-perruques/dp012_3.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.7, reviews: 44, sold: 55, stock: 36, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp013', nameFr: 'Demi-Perruque Brun Foncé Lisse', nameAr: 'نصف باروكة بني غامق ناعم', image: '/images/perruques/demi-perruques/dp013.jpg', gallery: ['/images/perruques/demi-perruques/dp013_2.jpg', '/images/perruques/demi-perruques/dp013_3.jpg'], typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.9, reviews: 19, sold: 52, stock: 37, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp014', nameFr: 'Demi-Perruque Brun Base Mono', nameAr: 'نصف باروكة بني بقاعدة مونو', image: '/images/perruques/demi-perruques/dp014.jpg', gallery: ['/images/perruques/demi-perruques/dp014_2.jpg'], typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.6, reviews: 25, sold: 49, stock: 38, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp015', nameFr: 'Demi-Perruque Blond Ondulé Volume', nameAr: 'نصف باروكة شقراء مموّجة بحجم', image: '/images/perruques/demi-perruques/dp015.jpg', gallery: ['/images/perruques/demi-perruques/dp015_6.jpg', '/images/perruques/demi-perruques/dp015_7.jpg', '/images/perruques/demi-perruques/dp015_8.jpg', '/images/perruques/demi-perruques/dp015_9.jpg', ], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 31, sold: 46, stock: 39, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp016', nameFr: 'Demi-Perruque Brun Chocolat Ondulé', nameAr: 'نصف باروكة بني شوكولاتة مموّج', image: '/images/perruques/demi-perruques/dp016.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.5, reviews: 37, sold: 43, stock: 40, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp017', nameFr: 'Demi-Perruque Balayage Blond Longue', nameAr: 'نصف باروكة بالياج أشقر طويلة', image: '/images/perruques/demi-perruques/dp017.jpg', gallery: ['/images/perruques/demi-perruques/dp017_2.jpg', '/images/perruques/demi-perruques/dp017_3.jpg', '/images/perruques/demi-perruques/dp017_4.jpg', '/images/perruques/demi-perruques/dp017_5.jpg', '/images/perruques/demi-perruques/dp017_6.jpg', '/images/perruques/demi-perruques/dp017_7.jpg', '/images/perruques/demi-perruques/dp017_8.jpg', '/images/perruques/demi-perruques/dp017_9.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 43, sold: 40, stock: 41, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp018', nameFr: 'Demi-Perruque Ombré Blond Beige', nameAr: 'نصف باروكة أومبري أشقر بيج', image: '/images/perruques/demi-perruques/dp018.jpg', gallery: ['/images/perruques/demi-perruques/dp018_6.jpg', '/images/perruques/demi-perruques/dp018_7.jpg', '/images/perruques/demi-perruques/dp018_8.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.9, reviews: 18, sold: 37, stock: 42, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp019', nameFr: 'Demi-Perruque Blond Platine Carré', nameAr: 'نصف باروكة أشقر بلاتيني قصير', image: '/images/perruques/demi-perruques/dp019.jpg', gallery: ['/images/perruques/demi-perruques/dp019_4.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 24, sold: 34, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp020', nameFr: 'Demi-Perruque Châtain Ondulé Naturel', nameAr: 'نصف باروكة كستنائي مموّج طبيعي', image: '/images/perruques/demi-perruques/dp020.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.5, reviews: 36, sold: 28, stock: 45, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp021', nameFr: 'Demi-Perruque Blond Cendré Doux', nameAr: 'نصف باروكة أشقر رمادي ناعم', image: '/images/perruques/demi-perruques/dp021.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 42, sold: 25, stock: 46, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp022', nameFr: 'Demi-Perruque Brun Lisse Duo', nameAr: 'نصف باروكة بني ناعم ثنائية', image: '/images/perruques/demi-perruques/dp022.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.9, reviews: 48, sold: 22, stock: 47, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp023', nameFr: 'Demi-Perruque Base Silicone Blond', nameAr: 'نصف باروكة بقاعدة سيليكون شقراء', image: '/images/perruques/demi-perruques/dp023.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 29, sold: 54, stock: 49, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp024', nameFr: 'Demi-Perruque Clip Blond Racines', nameAr: 'نصف باروكة بمشابك أشقر بجذور', image: '/images/perruques/demi-perruques/dp024.jpg', gallery: ['/images/perruques/demi-perruques/dp024_2.jpg', '/images/perruques/demi-perruques/dp024_3.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 35, sold: 51, stock: 50, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp025', nameFr: 'Demi-Perruque Brun Cendré Lisse', nameAr: 'نصف باروكة بني رمادي ناعم', image: '/images/perruques/demi-perruques/dp025.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.7, reviews: 48, sold: 34, stock: 52, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp026', nameFr: 'Demi-Perruque Châtain Reflets Caramel', nameAr: 'نصف باروكة كستنائي بإضاءات كراميل', image: '/images/perruques/demi-perruques/dp026.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.6, reviews: 46, sold: 45, stock: 36, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp027', nameFr: 'Demi-Perruque Ombré Blond Lisse Duo', nameAr: 'نصف باروكة أومبري أشقر ناعم ثنائية', image: '/images/perruques/demi-perruques/dp027.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 44, sold: 56, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp028', nameFr: 'Demi-Perruque Blond Cendré Ondulé', nameAr: 'نصف باروكة أشقر رمادي مموّج', image: '/images/perruques/demi-perruques/dp028.jpg', gallery: ['/images/perruques/demi-perruques/dp028_4.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 40, sold: 40, stock: 34, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp029', nameFr: 'Demi-Perruque Mèches Blondes sur Brun', nameAr: 'نصف باروكة خصل شقراء على بني', image: '/images/perruques/demi-perruques/dp029.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.7, reviews: 38, sold: 51, stock: 41, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp030', nameFr: 'Demi-Perruque Blond Polaire Racines Foncées', nameAr: 'نصف باروكة أشقر ثلجي بجذور غامقة', image: '/images/perruques/demi-perruques/dp030.jpg', gallery: ['/images/perruques/demi-perruques/dp030_2.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 36, sold: 24, stock: 48, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp031', nameFr: 'Demi-Perruque Éventail Brun à Blond', nameAr: 'نصف باروكة مروحة من البني إلى الأشقر', image: '/images/perruques/demi-perruques/dp031.jpg', gallery: ['/images/perruques/demi-perruques/dp031_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.5, reviews: 34, sold: 35, stock: 32, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp032', nameFr: 'Demi-Perruque Ombré Caramel', nameAr: 'نصف باروكة أومبري كراميل', image: '/images/perruques/demi-perruques/dp032.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.9, reviews: 32, sold: 46, stock: 39, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp033', nameFr: 'Demi-Perruque Trois Nuances Ombré', nameAr: 'نصف باروكة ثلاث درجات أومبري', image: '/images/perruques/demi-perruques/dp033.jpg', gallery: ['/images/perruques/demi-perruques/dp033_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 30, sold: 57, stock: 46, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp034', nameFr: 'Demi-Perruque Quatre Nuances Ondulées', nameAr: 'نصف باروكة أربع درجات مموّجة', image: '/images/perruques/demi-perruques/dp034.jpg', gallery: ['/images/perruques/demi-perruques/dp034_2.jpg', '/images/perruques/demi-perruques/dp034_3.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.7, reviews: 28, sold: 30, stock: 30, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp035', nameFr: 'Demi-Perruque Blond Ondulé Base Soie', nameAr: 'نصف باروكة شقراء مموّجة بقاعدة حرير', image: '/images/perruques/demi-perruques/dp035.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 26, sold: 41, stock: 37, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp036', nameFr: 'Demi-Perruque Lisse Trois Bruns', nameAr: 'نصف باروكة ناعمة بثلاث درجات بنية', image: '/images/perruques/demi-perruques/dp036.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.9, reviews: 22, sold: 25, stock: 51, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp037', nameFr: 'Demi-Perruque Éventail Blond & Chocolat', nameAr: 'نصف باروكة مروحة أشقر وشوكولاتة', image: '/images/perruques/demi-perruques/dp037.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 20, sold: 36, stock: 35, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp038', nameFr: 'Demi-Perruque Balayage Blond Lisse', nameAr: 'نصف باروكة بالياج أشقر ناعم', image: '/images/perruques/demi-perruques/dp038.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 18, sold: 47, stock: 42, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp039', nameFr: 'Demi-Perruque Duo Blond & Brun Ondulé', nameAr: 'نصف باروكة ثنائية أشقر وبني مموّج', image: '/images/perruques/demi-perruques/dp039.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.6, reviews: 47, sold: 58, stock: 49, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp040', nameFr: 'Demi-Perruque Noir Intense Lisse', nameAr: 'نصف باروكة أسود كثيف ناعم', image: '/images/perruques/demi-perruques/dp040.jpg', gallery: ['/images/perruques/demi-perruques/dp040_2.jpg', '/images/perruques/demi-perruques/dp040_3.jpg'], typeFr: 'Demi-Perruque — Noir', typeAr: 'نصف باروكة — أسود', basePrice: 1500, rating: 4.5, reviews: 45, sold: 31, stock: 33, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Noir', colorAr: 'أسود' },
  { id: 'dp041', nameFr: 'Demi-Perruque Collection Blond Ombré', nameAr: 'نصف باروكة تشكيلة أشقر أومبري', image: '/images/perruques/demi-perruques/dp041.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 41, sold: 53, stock: 47, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp042', nameFr: 'Demi-Perruque Blond Clair Duo', nameAr: 'نصف باروكة أشقر فاتح ثنائية', image: '/images/perruques/demi-perruques/dp042.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 39, sold: 26, stock: 31, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp043', nameFr: 'Demi-Perruque Noir & Brun Dégradé', nameAr: 'نصف باروكة أسود وبني متدرّج', image: '/images/perruques/demi-perruques/dp043.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.6, reviews: 37, sold: 37, stock: 38, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp044', nameFr: 'Demi-Perruque Blond Beurre Ondulé', nameAr: 'نصف باروكة أشقر زبدي مموّج', image: '/images/perruques/demi-perruques/dp044.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 35, sold: 48, stock: 45, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp045', nameFr: 'Demi-Perruque Frange Trois Nuances', nameAr: 'نصف باروكة بغرة بثلاث درجات', image: '/images/perruques/demi-perruques/dp045.jpg', gallery: ['/images/perruques/demi-perruques/dp045_2.jpg', '/images/perruques/demi-perruques/dp045_3.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.9, reviews: 33, sold: 59, stock: 52, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp046', nameFr: 'Demi-Perruque Éventail Ombré Sable', nameAr: 'نصف باروكة مروحة أومبري رملي', image: '/images/perruques/demi-perruques/dp046.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 29, sold: 43, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp047', nameFr: 'Demi-Perruque Blond Sable Volume', nameAr: 'نصف باروكة أشقر رملي بحجم', image: '/images/perruques/demi-perruques/dp047.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 27, sold: 54, stock: 50, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp048', nameFr: 'Demi-Perruque Collection Ombré sur Portant', nameAr: 'نصف باروكة تشكيلة أومبري على الحامل', image: '/images/perruques/demi-perruques/dp048.jpg', gallery: ['/images/perruques/demi-perruques/dp048_2.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.6, reviews: 39, sold: 26, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp049', nameFr: 'Demi-Perruque Blond Platine Frange', nameAr: 'نصف باروكة أشقر بلاتيني بغرة', image: '/images/perruques/demi-perruques/dp049.jpg', gallery: ['/images/perruques/demi-perruques/dp049_2.jpg', '/images/perruques/demi-perruques/dp049_3.jpg', '/images/perruques/demi-perruques/dp049_4.jpg', '/images/perruques/demi-perruques/dp049_5.jpg', '/images/perruques/demi-perruques/dp049_6.jpg', '/images/perruques/demi-perruques/dp049_7.jpg', '/images/perruques/demi-perruques/dp049_8.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.9, reviews: 31, sold: 57, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp050', nameFr: 'Demi-Perruque Ombré Blond Base Mono', nameAr: 'نصف باروكة أومبري أشقر بقاعدة مونو', image: '/images/perruques/demi-perruques/dp050.jpg', gallery: ['/images/perruques/demi-perruques/dp050_2.jpg', '/images/perruques/demi-perruques/dp050_3.jpg', '/images/perruques/demi-perruques/dp050_4.jpg', '/images/perruques/demi-perruques/dp050_5.jpg', '/images/perruques/demi-perruques/dp050_6.jpg', '/images/perruques/demi-perruques/dp050_7.jpg', '/images/perruques/demi-perruques/dp050_8.jpg', '/images/perruques/demi-perruques/dp050_9.jpg', '/images/perruques/demi-perruques/dp050_10.jpg', '/images/perruques/demi-perruques/dp050_11.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 46, sold: 43, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp051', nameFr: 'Demi-Perruque Trio Noir Brun Blond', nameAr: 'نصف باروكة ثلاثية أسود وبني وأشقر', image: '/images/perruques/demi-perruques/dp051.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.5, reviews: 37, sold: 46, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp052', nameFr: 'Demi-Perruque Brun Foncé Ondulé', nameAr: 'نصف باروكة بني غامق مموّج', image: '/images/perruques/demi-perruques/dp052.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.8, reviews: 29, sold: 39, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp053', nameFr: 'Demi-Perruque Châtain Ondulé Duo', nameAr: 'نصف باروكة كستنائي مموّج ثنائية', image: '/images/perruques/demi-perruques/dp053.jpg', gallery: ['/images/perruques/demi-perruques/dp053_2.jpg', '/images/perruques/demi-perruques/dp053_3.jpg', '/images/perruques/demi-perruques/dp053_4.jpg', '/images/perruques/demi-perruques/dp053_5.jpg', '/images/perruques/demi-perruques/dp053_6.jpg'], typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.7, reviews: 27, sold: 59, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp054', nameFr: 'Demi-Perruque Frange Brun & Blond', nameAr: 'نصف باروكة بغرة بني وأشقر', image: '/images/perruques/demi-perruques/dp054.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.5, reviews: 19, sold: 52, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp055', nameFr: 'Demi-Perruque Noir Corbeau Frange', nameAr: 'نصف باروكة أسود غرابي بغرة', image: '/images/perruques/demi-perruques/dp055.jpg', typeFr: 'Demi-Perruque — Noir', typeAr: 'نصف باروكة — أسود', basePrice: 1500, rating: 4.8, reviews: 42, sold: 45, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Noir', colorAr: 'أسود' },
  { id: 'dp056', nameFr: 'Demi-Perruque Brun Chocolat Volume', nameAr: 'نصف باروكة بني شوكولاتة بحجم', image: '/images/perruques/demi-perruques/dp056.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.6, reviews: 34, sold: 38, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp057', nameFr: 'Demi-Perruque Ombré Blond Duo Ondulé', nameAr: 'نصف باروكة أومبري أشقر ثنائية مموّجة', image: '/images/perruques/demi-perruques/dp057.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.9, reviews: 26, sold: 31, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp058', nameFr: 'Demi-Perruque Duo Contraste Brun Blond', nameAr: 'نصف باروكة ثنائية متباينة بني وأشقر', image: '/images/perruques/demi-perruques/dp058.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.7, reviews: 18, sold: 24, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp059', nameFr: 'Demi-Perruque Balayage Châtain', nameAr: 'نصف باروكة بالياج كستنائي', image: '/images/perruques/demi-perruques/dp059.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.5, reviews: 41, sold: 55, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp060', nameFr: 'Demi-Perruque Ombré Beige Lisse', nameAr: 'نصف باروكة أومبري بيج ناعم', image: '/images/perruques/demi-perruques/dp060.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 33, sold: 48, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp061', nameFr: 'Demi-Perruque Blond Polaire Duo', nameAr: 'نصف باروكة أشقر ثلجي ثنائية', image: '/images/perruques/demi-perruques/dp061.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.9, reviews: 48, sold: 34, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp062', nameFr: 'Demi-Perruque Blond & Brun Ondulé', nameAr: 'نصف باروكة أشقر وبني مموّج', image: '/images/perruques/demi-perruques/dp062.jpg', gallery: ['/images/perruques/demi-perruques/dp062_2.jpg', '/images/perruques/demi-perruques/dp062_3.jpg', '/images/perruques/demi-perruques/dp062_4.jpg'], typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.7, reviews: 40, sold: 27, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp063', nameFr: 'Demi-Perruque Ombré Blond Glacé', nameAr: 'نصف باروكة أومبري أشقر مثلّج', image: '/images/perruques/demi-perruques/dp063.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 47, sold: 44, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp064', nameFr: 'Demi-Perruque Châtain Ondulé Souple', nameAr: 'نصف باروكة كستنائي مموّج ناعم', image: '/images/perruques/demi-perruques/dp064.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.7, reviews: 31, sold: 30, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp065', nameFr: 'Demi-Perruque Éventail Quatre Bruns', nameAr: 'نصف باروكة مروحة بأربع درجات بنية', image: '/images/perruques/demi-perruques/dp065.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.8, reviews: 46, sold: 54, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp066', nameFr: 'Demi-Perruque Portant Noir & Blond', nameAr: 'نصف باروكة حامل أسود وأشقر', image: '/images/perruques/demi-perruques/dp066.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.6, reviews: 38, sold: 47, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp067', nameFr: 'Demi-Perruque Carré à Frange Duo', nameAr: 'نصف باروكة كاريه بغرة ثنائية', image: '/images/perruques/demi-perruques/dp067.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.5, reviews: 18, sold: 21, stock: 28, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp068', nameFr: 'Demi-Perruque Carré Châtain à Frange', nameAr: 'نصف باروكة كاريه كستنائي بغرة', image: '/images/perruques/demi-perruques/dp068.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.6, reviews: 25, sold: 26, stock: 31, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp069', nameFr: 'Demi-Perruque Lisse Châtain Racines Foncées', nameAr: 'نصف باروكة ناعمة كستنائية بجذور غامقة', image: '/images/perruques/demi-perruques/dp069.jpg', typeFr: 'Demi-Perruque — Châtain', typeAr: 'نصف باروكة — كستنائي', basePrice: 1500, rating: 4.7, reviews: 32, sold: 31, stock: 34, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Châtain', colorAr: 'كستنائي' },
  { id: 'dp070', nameFr: 'Demi-Perruque Carré Blond Platine', nameAr: 'نصف باروكة كاريه أشقر بلاتيني', image: '/images/perruques/demi-perruques/dp070.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 39, sold: 36, stock: 37, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp071', nameFr: 'Demi-Perruque Trio Frange Blond & Brun', nameAr: 'نصف باروكة ثلاثية بغرة أشقر وبني', image: '/images/perruques/demi-perruques/dp071.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.9, reviews: 46, sold: 41, stock: 40, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp072', nameFr: 'Demi-Perruque Blond Ombré à Frange', nameAr: 'نصف باروكة أشقر أومبري بغرة', image: '/images/perruques/demi-perruques/dp072.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 21, sold: 46, stock: 43, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp073', nameFr: 'Demi-Perruque Brun Chocolat Bouclé', nameAr: 'نصف باروكة بني شوكولاتة مجعّد', image: '/images/perruques/demi-perruques/dp073.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.6, reviews: 28, sold: 51, stock: 46, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp074', nameFr: 'Demi-Perruque Carré Brun Foncé Duo', nameAr: 'نصف باروكة كاريه بني غامق ثنائية', image: '/images/perruques/demi-perruques/dp074.jpg', typeFr: 'Demi-Perruque — Brun', typeAr: 'نصف باروكة — بني', basePrice: 1500, rating: 4.7, reviews: 35, sold: 56, stock: 49, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Brun', colorAr: 'بني' },
  { id: 'dp075', nameFr: 'Demi-Perruque Lisse Blond Beige', nameAr: 'نصف باروكة ناعمة أشقر بيج', image: '/images/perruques/demi-perruques/dp075.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 42, sold: 23, stock: 52, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp076', nameFr: 'Demi-Perruque Base Mono Blond Ombré', nameAr: 'نصف باروكة بقاعدة مونو أشقر أومبري', image: '/images/perruques/demi-perruques/dp076.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.9, reviews: 49, sold: 28, stock: 30, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp077', nameFr: 'Demi-Perruque Blond Platine à Frange', nameAr: 'نصف باروكة أشقر بلاتيني بغرة', image: '/images/perruques/demi-perruques/dp077.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 24, sold: 33, stock: 33, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp078', nameFr: 'Demi-Perruque Ombré Blond Cendré Long', nameAr: 'نصف باروكة أومبري أشقر رمادي طويلة', image: '/images/perruques/demi-perruques/dp078.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 31, sold: 38, stock: 36, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp079', nameFr: 'Demi-Perruque Duo Blond Ombré Ondulé', nameAr: 'نصف باروكة ثنائية أشقر أومبري مموّج', image: '/images/perruques/demi-perruques/dp079.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 38, sold: 43, stock: 39, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp080', nameFr: 'Demi-Perruque Nuancier Quatre Références', nameAr: 'نصف باروكة تشكيلة أربع درجات', image: '/images/perruques/demi-perruques/dp080.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.8, reviews: 45, sold: 48, stock: 42, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp081', nameFr: 'Demi-Perruque Assortiment Blond & Brun', nameAr: 'نصف باروكة تشكيلة أشقر وبني', image: '/images/perruques/demi-perruques/dp081.jpg', typeFr: 'Demi-Perruque — Nuancier', typeAr: 'نصف باروكة — تشكيلة ألوان', basePrice: 1500, rating: 4.9, reviews: 20, sold: 53, stock: 45, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Multiple', colorAr: 'متعدد' },
  { id: 'dp082', nameFr: 'Demi-Perruque Blond Platine Racines Foncées', nameAr: 'نصف باروكة أشقر بلاتيني بجذور غامقة', image: '/images/perruques/demi-perruques/dp082.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.5, reviews: 27, sold: 58, stock: 48, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp083', nameFr: 'Demi-Perruque Ombré Blond Polaire', nameAr: 'نصف باروكة أومبري أشقر ثلجي', image: '/images/perruques/demi-perruques/dp083.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 34, sold: 25, stock: 51, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp084', nameFr: 'Demi-Perruque Balayage Blond Miel', nameAr: 'نصف باروكة بالياج أشقر عسلي', image: '/images/perruques/demi-perruques/dp084.jpg', typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.7, reviews: 41, sold: 30, stock: 29, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp005', nameFr: 'Demi-Perruque Ombré Racines Foncées', nameAr: 'نصف باروكة أومبري بجذور غامقة', image: '/images/perruques/demi-perruques/dp005.jpg', gallery: ['/images/perruques/demi-perruques/dp005_2.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.6, reviews: 27, sold: 41, stock: 51, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
  { id: 'dp086', nameFr: 'Demi-Perruque Duo Blond Cendré & Ombré', nameAr: 'نصف باروكة ثنائية أشقر رمادي وأومبري', image: '/images/perruques/demi-perruques/dp086.jpg', gallery: ['/images/perruques/demi-perruques/dp086_2.jpg'], typeFr: 'Demi-Perruque — Blond', typeAr: 'نصف باروكة — أشقر', basePrice: 1500, rating: 4.8, reviews: 29, sold: 36, stock: 41, category: 'demi', categoryFr: 'Demi-Perruques', categoryAr: 'نصف باروكات', colorFr: 'Blond', colorAr: 'أشقر' },
];



/* ═══════════════════════════════════════════
   VARIANT OPTIONS (shared)
   ═══════════════════════════════════════════ */

const lengths = [
  '10 pouces', '12 pouces', '14 pouces', '16 pouces', '18 pouces',
  '20 pouces', '22 pouces', '24 pouces', '26 pouces', '28 pouces',
  '30 pouces',
];
/* Volume, not a percentage: each one is a price of its own rather than
   a supplement, and everything else on the page adds to it. */
const densities = ['Light Volume', 'Full Volume', 'Extra Full Volume'];
const hairTypes = ['Lisses', 'Ondul\u00e9s', 'Cr\u00e9pus', 'Fris\u00e9s'];
/* The bases a demi-perruque is actually made on, named as the supplier
   names them. */
const wigCaps = [
  'Silk Top', 'Lace Top', 'Mono Top', 'French Lace',
  'PU Skin', 'Silk + Mono', 'Hand-Tied', 'Wefted Base',
];
const wigSizes = [
  '2×3 inches Extra Small', '3×4 inches Small', '4×5 inches Medium',
  '5×6 inches Large', '6×7 inches Extra Large', '7×8 inches XXL',
  '8×9 inches Extra Full Coverage', '9×9 inches Maximum Coverage',
];

/* The volume is the price; the long lengths add a hundred to whichever
   one she picks, and the base the piece is made on adds its own. */
const volumePrice: Record<string, number> = {
  'Light Volume': 1500, 'Full Volume': 2000, 'Extra Full Volume': 3000,
};
/* The ladder starts at eighteen inches: a hundred there, two hundred
   at twenty, and a further hundred every two inches after that. */
const LONG_LENGTHS = ['18 pouces', '20 pouces', '22 pouces', '24 pouces',
  '26 pouces', '28 pouces', '30 pouces'];
const priceMap: Record<string, number> = Object.fromEntries(
  LONG_LENGTHS.map((l, i) => [l, (i + 1) * 100]));
const originalMap: Record<string, number> = priceMap;
const capSupp: Record<string, number> = {
  'French Lace': 100, 'PU Skin': 200, 'Silk + Mono': 200,
  'Hand-Tied': 200, 'Wefted Base': 100,
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════ */

export default function PerruquesDemi() {
  const { lang, isRTL } = useLanguage();
  const { price: money } = useCurrency();
  const { add: addToCart, open: openCart } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('product');

  const [mainIdx, setMainIdx] = useState(0);
  const [selLength, setSelLength] = useState('14 pouces');
  const [selDensity, setSelDensity] = useState('Light Volume');
  const [selHairType, setSelHairType] = useState('Ondul\u00e9s');
  const [selCap, setSelCap] = useState('Mono Top');
  const [selSize, setSelSize] = useState('4×5 inches Medium');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [note, setNote] = useState('');
  const [shade, setShade] = useState<Shade | null>(null);
  const [zoom, setZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0.5, y: 0.5 });
  const imgRef = useRef<HTMLDivElement>(null);

  const selectedProduct = products.find(p => p.id === selectedId);

  const basePrice = selectedProduct?.basePrice || 275;
  /* a shade that costs more to make carries its supplement into both
     figures, so the discount on the page stays what it says */
  /* the volume she picks sets the price, not the wig's own figure */
  const volume = volumePrice[selDensity] || basePrice;
  const extras = (priceMap[selLength] || 0) + (capSupp[selCap] || 0)
    + (shade?.surcharge || 0);
  const price = volume + extras;
  const original = volume + 180 + extras;
  const discount = Math.round((1 - price / original) * 100);
  /* what an option costs, written on its own button: the volume shows its
     own price, the rest show what they add */
  const supp = (n: number) => (n ? ` +${money(n)}` : '');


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
    setSelLength('14 pouces');
    setSelDensity('Light Volume');
    setSelHairType('Ondul\u00e9s');
    setSelCap('Mono Top');
    setSelSize('Standard');
    setQty(1);
  };

  const backToGrid = () => {
    setSearchParams({});
  };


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
            <span style={{ color: 'var(--tb-text)' }}>{tl(lang, { fr: 'Demi-Perruques' })}</span>
          </div>
          <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--tb-accent-text)', marginBottom: '8px' }}>
            {/* counted, not written down: the collection keeps growing */}
            {tl(lang, { fr: `COLLECTION DEMI-PERRUQUES \u2014 ${products.length} MOD\u00c8LES`, ar: `\u0645\u062c\u0645\u0648\u0639\u0629 \u0627\u0644\u062a\u0648\u0628\u0631 \u2014 ${products.length} \u0645\u0648\u062f\u064a\u0644\u0627\u062a` })}
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--tb-accent-text)', lineHeight: 1.15, marginBottom: '8px' }}>
            {tl(lang, { fr: 'Demi-Perruques', ar: '\u0646\u0635\u0641 \u0628\u0627\u0631\u0648\u0643\u0627\u062a' })}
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

  const catLabel = tl(lang, {
    fr: selectedProduct.colorFr || selectedProduct.categoryFr,
    ar: selectedProduct.colorAr || selectedProduct.categoryAr,
  });
  const name = tl(lang, { fr: selectedProduct.nameFr, ar: selectedProduct.nameAr });

  const specs = [
    { label: tl(lang, { fr: 'Mat\u00e9riau', ar: '\u0627\u0644\u0645\u0627\u062f\u0629' }), value: tl(lang, { fr: '100% Cheveux Humains Remy', ar: '100% \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a' })},
    { label: tl(lang, { fr: 'Type', ar: '\u0627\u0644\u0646\u0648\u0639' }), value: tl(lang, { fr: 'Ondul\u00e9s Glamour', ar: '\u0645\u0645\u0648\u062c \u0623\u0646\u064a\u0642' })},
    { label: tl(lang, { fr: 'Densit\u00e9', ar: '\u0627\u0644\u0643\u062b\u0627\u0641\u0629' }), value: tl(lang, { fr: 'Light / Full / Extra Full Volume', ar: 'Light / Full / Extra Full Volume' }) },
    { label: tl(lang, { fr: 'Longueur', ar: '\u0627\u0644\u0637\u0648\u0644' }), value: '10" \u2013 30"' },
    { label: tl(lang, { fr: 'Couleur', ar: '\u0627\u0644\u0644\u0648\u0646' }), value: catLabel },
    { label: tl(lang, { fr: 'Racines', ar: '\u0627\u0644\u062c\u0630\u0648\u0631' }), value: tl(lang, { fr: 'Fondues Naturelles', ar: '\u062c\u0630\u0648\u0631 \u0645\u062a\u062f\u0631\u062c\u0629 \u0637\u0628\u064a\u0639\u064a\u0629' })},
    { label: tl(lang, { fr: 'Lace', ar: '\u0627\u0644\u0644\u064a\u0633' }), value: 'HD Transparent Lace Front' },
    { label: tl(lang, { fr: 'Texture', ar: '\u0627\u0644\u0645\u0644\u0645\u0633' }), value: tl(lang, { fr: 'Souples Volumineuses', ar: '\u0646\u0627\u0639\u0645\u0629 \u0643\u062b\u064a\u0641\u0629' })},
    { label: tl(lang, { fr: 'Poids', ar: '\u0627\u0644\u0648\u0632\u0646' }), value: '140g \u2013 220g' },
  ];

  const descBlocks = tl(lang, {
    fr: [
    `Perruque Lace Front Premium ${name} \u2014 Qualit\u00e9 Haut de Gamme`,
    `Cette magnifique demi-perruque de couleur ${catLabel.toLowerCase()} est confectionn\u00e9e avec des cheveux humains Remy de premi\u00e8re qualit\u00e9. Les fibres offrent une douceur soyeuse, une brillance naturelle et un mouvement fluide pour un r\u00e9sultat ultra-r\u00e9aliste.`,
    `La lace front HD transparente assure une int\u00e9gration parfaite et une ligne frontale discr\u00e8te. Volume au choix \u2014 light, full ou extra full \u2014, longueurs disponibles de 10" \u00e0 30".`,,
    `Chez Toujours Belle, d\u00e9couvrez une s\u00e9lection exclusive de cheveux : Raw Hair, Virgin Hair, Remy Hair, Single Donor, European, Brazilian, Russian, Vietnamese, Indian et bien d\u2019autres. Une vari\u00e9t\u00e9 de textures et de qualit\u00e9s pour r\u00e9pondre \u00e0 toutes vos envies.`
  ],
    ar: [
    `\u0628\u0627\u0631\u0648\u0643\u0629 \u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0628\u0631\u064a\u0645\u064a\u0648\u0645 ${name} \u2014 \u062c\u0648\u062f\u0629 \u0639\u0627\u0644\u064a\u0629`,
    `\u0647\u0630\u0627 \u0627\u0644\u062a\u0648\u0628\u0631 \u0627\u0644\u0631\u0627\u0626\u0639 \u0628\u0627\u0644\u0644\u0648\u0646 ${catLabel} \u0645\u0635\u0646\u0648\u0639\u0629 \u0645\u0646 \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0641\u0627\u0626\u0642 \u0627\u0644\u062c\u0648\u062f\u0629. \u062a\u0648\u0641\u0631 \u0627\u0644\u0623\u0644\u064a\u0627\u0641 \u0646\u0639\u0648\u0645\u0629 \u062d\u0631\u064a\u0631\u064a\u0629 \u0648\u0644\u0645\u0639\u0627\u0646 \u0637\u0628\u064a\u0639\u064a \u0648\u062d\u0631\u0643\u0629 \u0633\u0644\u0633\u0629 \u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u0627\u0626\u0642\u0629 \u0627\u0644\u0648\u0627\u0642\u0639\u064a\u0629.`,
    `\u064a\u0636\u0645\u0646 \u0627\u0644\u0644\u064a\u0633 \u0641\u0631\u0648\u0646\u062a \u0627\u0644\u0634\u0641\u0627\u0641 HD \u0627\u0646\u062f\u0645\u0627\u062c\u0627\u064b \u0645\u062b\u0627\u0644\u064a\u0627\u064b \u0648\u062e\u0637\u0627\u064b \u0623\u0645\u0627\u0645\u064a\u0627\u064b \u062f\u0642\u064a\u0642\u0627\u064b. \u0643\u062b\u0627\u0641\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062a\u062e\u0635\u064a\u0635 \u0645\u0646 130% \u0625\u0644\u0649 280%\u060c \u0648\u0623\u0637\u0648\u0627\u0644 \u0645\u062a\u0648\u0641\u0631\u0629 \u0645\u0646 10" \u0625\u0644\u0649 16".`,,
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
          <button onClick={backToGrid} className="hover:text-[#d4a5a5] transition-colors">Demi-Perruques</button>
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
    fr: `Demi-perruque de couleur ${catLabel.toLowerCase()} aux longueurs ondul\u00e9es volumineuses. Cheveux humains Remy premium pour un r\u00e9sultat naturel, doux et brillant.`,
    tr: `Demi-perruque, ${catLabel.toLowerCase()} renginde, hacimli dalgalı boylarda. Doğal, yumuşak ve parlak bir sonuç için premium Remy insan saçı.`,
    ru: `Топпер цвета ${catLabel.toLowerCase()}, объёмные волнистые длины. Премиальные натуральные волосы Remy для естественного, мягкого и блестящего результата.`,
    de: `Demi-Perücke in der Farbe ${catLabel.toLowerCase()}, mit voluminösen welligen Längen. Premium-Remy-Echthaar für ein natürliches, weiches und glänzendes Ergebnis.`,
    en: `Half wig in ${catLabel.toLowerCase()}, with voluminous wavy lengths. Premium Remy human hair for a natural, soft and shiny result.`,
    es: `Media peluca en tono ${catLabel.toLowerCase()}, con largos ondulados y voluminosos. Cabello humano Remy premium para un resultado natural, suave y brillante.`,
    it: `Mezza parrucca nella tonalità ${catLabel.toLowerCase()}, con lunghezze mosse e voluminose. Capelli veri Remy premium per un risultato naturale, morbido e luminoso.`,
    ar: `\u062a\u0648\u0628\u0631 \u0628\u0627\u0644\u0644\u0648\u0646 ${catLabel} \u0628\u0623\u0637\u0648\u0627\u0644 \u0645\u0645\u0648\u062c\u0629 \u0643\u062b\u064a\u0641\u0629. \u0634\u0639\u0631 \u0628\u0634\u0631\u064a \u0631\u064a\u0645\u064a \u0628\u0631\u064a\u0645\u064a\u0648\u0645 \u0644\u0646\u062a\u064a\u062c\u0629 \u0637\u0628\u064a\u0639\u064a\u0629 \u0648\u0646\u0627\u0639\u0645\u0629 \u0648\u0644\u0627\u0645\u0639\u0629.`,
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
                {lengths.map(l => <button key={l} onClick={() => setSelLength(l)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selLength === l ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selLength === l ? 'var(--tb-tint)' : 'var(--tb-card)', color: selLength === l ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selLength === l ? 500 : 400 }}>{l}{supp(priceMap[l] || 0)}</button>)}
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between gap-3 mb-2" style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--tb-text)', margin: 0 }}>{t.density}: <span style={{ color: '#888' }}>{selDensity}</span></p>
                <VolumeGuide />
              </div>
              <div className="flex gap-2 flex-wrap">
                {densities.map(d => <button key={d} onClick={() => setSelDensity(d)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selDensity === d ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selDensity === d ? 'var(--tb-tint)' : 'var(--tb-card)', color: selDensity === d ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selDensity === d ? 500 : 400 }}>{d}{volumePrice[d] ? ` ${money(volumePrice[d])}` : ''}</button>)}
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
                {wigCaps.map(c => <button key={c} onClick={() => setSelCap(c)} className="px-3 py-2 text-xs border transition-all" style={{ borderColor: selCap === c ? '#d4a5a5' : 'var(--tb-border)', backgroundColor: selCap === c ? 'var(--tb-tint)' : 'var(--tb-card)', color: selCap === c ? 'var(--tb-tint-text)' : 'var(--tb-text)', fontWeight: selCap === c ? 500 : 400 }}>{c}{supp(capSupp[c] || 0)}</button>)}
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
