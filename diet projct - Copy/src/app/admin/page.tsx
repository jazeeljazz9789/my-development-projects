'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/store/authContext';
import { isDemoMode } from '@/lib/security/env';
import {
  getAllProducts,
  getAllCategories,
  addProduct,
  updateProduct,
  deleteProduct,
  saveCategories
} from '@/lib/services/productService';
import { getAllOrders } from '@/lib/services/orderService';
import {
  getAllTrainers,
  getAllTrainingPackages,
  getAllBookings,
  addTrainer,
  updateTrainer,
  deleteTrainer,
  addPackage,
  updatePackage,
  deletePackage,
  updateBookingStatus,
  deleteBooking,
} from '@/lib/services/trainingService';
import {
  getFounderProfile,
  saveFounderProfile,
  getFounderGallery,
  addGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
  reorderGalleryPhotos,
  resetFounderData,
} from '@/lib/services/founderService';
import { INITIAL_COUPONS } from '@/data/mockData';
import { DietProduct, Category, Order, Coupon, Trainer, TrainingPackage, TrainingBooking, BookingStatus, FounderProfile, FounderGalleryPhoto } from '@/types';
import { formatINR, formatDate } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  ShieldCheck,
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  Percent,
  Plus,
  Trash2,
  Edit3,
  Search,
  Eye,
  FolderPlus,
  Upload,
  ArrowUpRight,
  Filter,
  Dumbbell,
  Check,
  XCircle,
  UserCheck,
  Star,
  Clock,
  AlertCircle,
  Calendar,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Image as ImageIcon
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, login } = useAuth();
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'categories' | 'orders' | 'customers' | 'coupons' | 'training' | 'founder'>('analytics');
  const [trainingSubTab, setTrainingSubTab] = useState<'bookings' | 'trainers' | 'packages'>('bookings');

  // Live collections
  const [products, setProducts] = useState<DietProduct[]>(getAllProducts());
  const [categories, setCategories] = useState<Category[]>(getAllCategories());
  const [orders, setOrders] = useState<Order[]>(getAllOrders());
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [trainers, setTrainers] = useState<Trainer[]>(getAllTrainers());
  const [trainingPackages, setTrainingPackages] = useState<TrainingPackage[]>(getAllTrainingPackages());
  const [bookings, setBookings] = useState<TrainingBooking[]>(getAllBookings());

  // Founder & About Me state
  const [founderProfile, setFounderProfile] = useState<FounderProfile>(getFounderProfile());
  const [founderGallery, setFounderGallery] = useState<FounderGalleryPhoto[]>(getFounderGallery());
  const [founderSuccessMsg, setFounderSuccessMsg] = useState('');
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [editingGalleryPhoto, setEditingGalleryPhoto] = useState<FounderGalleryPhoto | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    message: '',
    photoUrl: '/about/gallery-1.jpeg',
    date: 'Physique Archive',
  });

  // Personal Training Search & Filter States
  const [bookingFilterStatus, setBookingFilterStatus] = useState<string>('all');
  const [bookingSearch, setBookingSearch] = useState('');

  // Trainer Modal State
  const [isTrainerModalOpen, setIsTrainerModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [trainerForm, setTrainerForm] = useState({
    name: '',
    title: '',
    photoUrl: '',
    qualifications: '',
    experience: '',
    specialisations: '',
    bio: '',
    rating: 5.0,
    reviewCount: 0,
    activeClientsCount: 0,
  });

  // Package Modal State
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<TrainingPackage | null>(null);
  const [packageForm, setPackageForm] = useState({
    name: '',
    durationMonths: 3,
    durationLabel: '3 Months / 12 Weeks',
    price: 12999,
    isPopular: false,
    shortDescription: '',
    servicesIncluded: '',
  });

  // Booking Update Status Modal State
  const [isBookingStatusModalOpen, setIsBookingStatusModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<TrainingBooking | null>(null);
  const [bookingStatusUpdate, setBookingStatusUpdate] = useState<BookingStatus>('confirmed');
  const [bookingAdminNotes, setBookingAdminNotes] = useState('');

  // Search & Filter States
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DietProduct | null>(null);
  const [productForm, setProductForm] = useState<Partial<DietProduct>>({
    title: '',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: '',
    fullDescription: '',
    originalPrice: 1499,
    sellingPrice: 899,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 30,
    dailyCaloriesTarget: '1,500 – 1,700 kcal',
    mealStructure: '3 Main Meals + 1 Snack',
    isPublished: true,
    isFeatured: false,
  });

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');
  const [categoryImage, setCategoryImage] = useState('');

  // Coupon Modal State
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState<number>(15);
  const [couponExpiry, setCouponExpiry] = useState('2027-12-31');

  // Check Admin Authorization
  const isAdmin = user?.role === 'admin';

  // Analytics Computations
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((acc, o) => acc + o.total, 0);
  }, [orders]);

  const totalOrdersCount = orders.length;
  const totalCustomersCount = new Set(orders.map((o) => o.customerEmail)).size + 140;

  // Monthly Chart Data (using Recharts)
  const monthlySalesData = [
    { month: 'Oct', revenue: 42000, orders: 48 },
    { month: 'Nov', revenue: 58000, orders: 66 },
    { month: 'Dec', revenue: 84000, orders: 98 },
    { month: 'Jan', revenue: 112000, orders: 132 },
    { month: 'Feb', revenue: 146000, orders: 178 },
  ];

  // Category Distribution Chart Data
  const categoryChartData = [
    { name: 'Weight Loss', value: 45, color: '#2B323D' },
    { name: 'Weight Gain', value: 25, color: '#475569' },
    { name: 'Ramadan Plans', value: 20, color: '#64748B' },
    { name: 'Body Recomp', value: 10, color: '#16A36A' },
  ];

  // Product Operations
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = productForm.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'new-diet-plan';
    const cat = categories.find((c) => c.id === productForm.categoryId);

    if (editingProduct) {
      const updated = updateProduct(editingProduct.id, {
        ...productForm,
        slug,
        categoryName: cat?.name || productForm.categoryName,
        durationLabel: `${productForm.durationDays || 30} Days`,
        suitability: productForm.suitability,
      });
      if (updated) {
        setProducts(getAllProducts());
      }
    } else {
      const newProd: DietProduct = {
        id: 'prod_' + Math.random().toString(36).substring(2, 9),
        slug,
        title: productForm.title || 'New Diet Plan',
        categoryId: productForm.categoryId || 'cat-weight-loss',
        categoryName: cat?.name || 'Weight Loss',
        goal: (productForm.goal as any) || 'weight_loss',
        durationDays: Number(productForm.durationDays) || 30,
        durationLabel: `${productForm.durationDays || 30} Days`,
        foodPreference: (productForm.foodPreference as any) || 'both',
        budgetLevel: (productForm.budgetLevel as any) || 'standard',
        shortDescription: productForm.shortDescription || 'Calibrated digital nutrition framework.',
        fullDescription: productForm.fullDescription || 'Complete structured nutrition guide.',
        originalPrice: Number(productForm.originalPrice) || 1499,
        sellingPrice: Number(productForm.sellingPrice) || 899,
        discountPercentage: Math.round(((Number(productForm.originalPrice) - Number(productForm.sellingPrice)) / Number(productForm.originalPrice)) * 100) || 40,
        coverImage: productForm.coverImage || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop',
        pdfPageCount: Number(productForm.pdfPageCount) || 32,
        dailyCaloriesTarget: productForm.dailyCaloriesTarget || '1,500 – 1,750 kcal',
        mealStructure: productForm.mealStructure || '3 Main Meals + 1 Satiety Snack',
        suitableFor: ['Active individuals', 'Fitness beginners and intermediates'],
        whatsIncluded: ['30-day meal schedule', 'Grocery shopping checklist', 'Macro swap tables'],
        sampleMeals: [],
        groceryListIncluded: true,
        samplePreviewText: 'Calorie and macro distribution calibrated for steady progress.',
        healthWarnings: ['Not intended for pregnant or lactating individuals.'],
        suitability: productForm.suitability || {
          suitableGoals: [productForm.goal as any || 'weight_loss'],
          suitableFoodPreferences: [(productForm.foodPreference as any) || 'both'],
          suitableActivityLevels: ['low', 'moderate', 'high'],
        },
        isPublished: productForm.isPublished ?? true,
        isFeatured: productForm.isFeatured ?? false,
        rating: 5.0,
        reviewCount: 1,
        salesCount: 0,
        createdAt: new Date().toISOString(),
      };
      addProduct(newProd);
      setProducts(getAllProducts());
    }

    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const handleTogglePublish = (p: DietProduct) => {
    updateProduct(p.id, { isPublished: !p.isPublished });
    setProducts(getAllProducts());
  };

  const handleToggleFeatured = (p: DietProduct) => {
    updateProduct(p.id, { isFeatured: !p.isFeatured });
    setProducts(getAllProducts());
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you sure you want to delete this diet plan?')) {
      deleteProduct(id);
      setProducts(getAllProducts());
    }
  };

  // Category Operations
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;
    const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCat: Category = {
      id: 'cat-' + slug,
      slug,
      name: categoryName,
      description: categoryDesc || 'Nutrition plans for ' + categoryName,
      imageUrl: categoryImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop',
      sortOrder: categories.length + 1,
      itemCount: 0,
    };
    const updated = [...categories, newCat];
    saveCategories(updated);
    setCategories(updated);
    setIsCategoryModalOpen(false);
    setCategoryName('');
    setCategoryDesc('');
    setCategoryImage('');
  };

  // Coupon Operations
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const newCoup: Coupon = {
      id: 'coup-' + Date.now(),
      code: couponCode.trim().toUpperCase(),
      discountPercentage: couponDiscount,
      isActive: true,
      expiresAt: couponExpiry,
      currentUses: 0,
    };
    setCoupons([newCoup, ...coupons]);
    setIsCouponModalOpen(false);
    setCouponCode('');
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customerEmail.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customerName.toLowerCase().includes(orderSearch.toLowerCase());
      const matchStatus =
        orderStatusFilter === 'all' || o.paymentStatus === orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Personal Training Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        b.bookingNumber.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.customerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.customerEmail.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.packageName.toLowerCase().includes(bookingSearch.toLowerCase());
      const matchStatus =
        bookingFilterStatus === 'all' || b.status === bookingFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [bookings, bookingSearch, bookingFilterStatus]);

  // Personal Training Operations
  const handleQuickApproveBooking = (id: string) => {
    updateBookingStatus(id, 'confirmed', 'Approved by Admin. Coach assigned.');
    setBookings(getAllBookings());
  };

  const handleQuickRejectBooking = (id: string) => {
    updateBookingStatus(id, 'rejected', 'Slot unavailable. Requested reschedule.');
    setBookings(getAllBookings());
  };

  const handleOpenStatusModal = (b: TrainingBooking) => {
    setSelectedBooking(b);
    setBookingStatusUpdate(b.status);
    setBookingAdminNotes(b.adminNotes || '');
    setIsBookingStatusModalOpen(true);
  };

  const handleSaveBookingStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    updateBookingStatus(selectedBooking.id, bookingStatusUpdate, bookingAdminNotes.trim());
    setBookings(getAllBookings());
    setIsBookingStatusModalOpen(false);
  };

  const handleOpenTrainerModal = (trainer?: Trainer) => {
    if (trainer) {
      setEditingTrainer(trainer);
      setTrainerForm({
        name: trainer.name,
        title: trainer.title,
        photoUrl: trainer.photoUrl,
        qualifications: trainer.qualifications.join('\n'),
        experience: trainer.experience,
        specialisations: trainer.specialisations.join(', '),
        bio: trainer.bio,
        rating: trainer.rating,
        reviewCount: trainer.reviewCount,
        activeClientsCount: trainer.activeClientsCount,
      });
    } else {
      setEditingTrainer(null);
      setTrainerForm({
        name: '',
        title: 'Senior Strength & Physique Coach',
        photoUrl: '/coach.jpeg',
        qualifications: 'CSCS (Certified Strength & Conditioning Specialist)\nISSA Master Coach',
        experience: '6+ Years Coaching Athletes',
        specialisations: 'Hypertrophy, Fat Loss, Powerlifting, Movement Mechanics',
        bio: 'Dedicated sports scientist guiding clients through progressive overload and sustainable body recomposition.',
        rating: 5.0,
        reviewCount: 20,
        activeClientsCount: 8,
      });
    }
    setIsTrainerModalOpen(true);
  };

  const handleSaveTrainer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trainerForm.name.trim()) return;

    const qualificationsArray = trainerForm.qualifications
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const specialisationsArray = trainerForm.specialisations
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingTrainer) {
      updateTrainer(editingTrainer.id, {
        name: trainerForm.name.trim(),
        title: trainerForm.title.trim(),
        photoUrl: trainerForm.photoUrl.trim(),
        qualifications: qualificationsArray,
        experience: trainerForm.experience.trim(),
        specialisations: specialisationsArray,
        bio: trainerForm.bio.trim(),
        rating: Number(trainerForm.rating),
        reviewCount: Number(trainerForm.reviewCount),
        activeClientsCount: Number(trainerForm.activeClientsCount),
      });
    } else {
      const slug = trainerForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      addTrainer({
        name: trainerForm.name.trim(),
        slug,
        title: trainerForm.title.trim(),
        photoUrl: trainerForm.photoUrl.trim(),
        qualifications: qualificationsArray,
        experience: trainerForm.experience.trim(),
        specialisations: specialisationsArray,
        bio: trainerForm.bio.trim(),
        rating: Number(trainerForm.rating),
        reviewCount: Number(trainerForm.reviewCount),
        activeClientsCount: Number(trainerForm.activeClientsCount),
        isFeatured: true,
      });
    }
    setTrainers(getAllTrainers());
    setIsTrainerModalOpen(false);
  };

  const handleDeleteTrainer = (id: string) => {
    if (confirm('Are you sure you want to remove this trainer profile?')) {
      deleteTrainer(id);
      setTrainers(getAllTrainers());
    }
  };

  const handleOpenPackageModal = (pkg?: TrainingPackage) => {
    if (pkg) {
      setEditingPackage(pkg);
      setPackageForm({
        name: pkg.name,
        durationMonths: pkg.durationMonths,
        durationLabel: pkg.durationLabel,
        price: pkg.price,
        isPopular: !!pkg.isPopular,
        shortDescription: pkg.shortDescription,
        servicesIncluded: pkg.servicesIncluded.join('\n'),
      });
    } else {
      setEditingPackage(null);
      setPackageForm({
        name: '4-Week Specialized Coaching Block',
        durationMonths: 1,
        durationLabel: '1 Month / 4 Weeks',
        price: 5499,
        isPopular: false,
        shortDescription: 'Comprehensive 1-on-1 coaching block with weekly video form critiques and direct WhatsApp access.',
        servicesIncluded: 'Weekly 1-on-1 video call\nCustom periodized training protocol\n24/7 WhatsApp messaging\nForm critiques',
      });
    }
    setIsPackageModalOpen(true);
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageForm.name.trim()) return;

    const servicesArray = packageForm.servicesIncluded
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingPackage) {
      updatePackage(editingPackage.id, {
        name: packageForm.name.trim(),
        durationMonths: Number(packageForm.durationMonths),
        durationLabel: packageForm.durationLabel.trim(),
        price: Number(packageForm.price),
        isPopular: packageForm.isPopular,
        shortDescription: packageForm.shortDescription.trim(),
        servicesIncluded: servicesArray,
      });
    } else {
      const slug = packageForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      addPackage({
        name: packageForm.name.trim(),
        slug,
        durationMonths: Number(packageForm.durationMonths),
        durationLabel: packageForm.durationLabel.trim(),
        price: Number(packageForm.price),
        isPopular: packageForm.isPopular,
        shortDescription: packageForm.shortDescription.trim(),
        servicesIncluded: servicesArray,
      });
    }
    setTrainingPackages(getAllTrainingPackages());
    setIsPackageModalOpen(false);
  };

  const handleDeletePackage = (id: string) => {
    if (confirm('Are you sure you want to remove this coaching package?')) {
      deletePackage(id);
      setTrainingPackages(getAllTrainingPackages());
    }
  };

  // Founder Handlers
  const handleSaveFounderProfile = (e: React.FormEvent) => {
    e.preventDefault();
    saveFounderProfile(founderProfile);
    setFounderSuccessMsg('Founder Profile and Natural Oath Statement saved successfully!');
    setTimeout(() => setFounderSuccessMsg(''), 4000);
  };

  const handleOpenAddGalleryPhoto = () => {
    setEditingGalleryPhoto(null);
    setGalleryForm({
      title: '',
      message: '',
      photoUrl: '/about/gallery-1.jpeg',
      date: 'Physique Archive',
    });
    setIsGalleryModalOpen(true);
  };

  const handleOpenEditGalleryPhoto = (photo: FounderGalleryPhoto) => {
    setEditingGalleryPhoto(photo);
    setGalleryForm({
      title: photo.title,
      message: photo.message,
      photoUrl: photo.photoUrl,
      date: photo.date || '',
    });
    setIsGalleryModalOpen(true);
  };

  const handleSaveGalleryPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.title || !galleryForm.message || !galleryForm.photoUrl) return;

    if (editingGalleryPhoto) {
      updateGalleryPhoto(editingGalleryPhoto.id, {
        title: galleryForm.title,
        message: galleryForm.message,
        photoUrl: galleryForm.photoUrl,
        date: galleryForm.date,
      });
    } else {
      addGalleryPhoto({
        title: galleryForm.title,
        message: galleryForm.message,
        photoUrl: galleryForm.photoUrl,
        date: galleryForm.date,
      });
    }
    setFounderGallery(getFounderGallery());
    setIsGalleryModalOpen(false);
    setFounderSuccessMsg('Gallery updated successfully!');
    setTimeout(() => setFounderSuccessMsg(''), 4000);
  };

  const handleDeleteGalleryPhoto = (id: string) => {
    if (confirm('Are you sure you want to remove this photograph from the founder gallery?')) {
      deleteGalleryPhoto(id);
      setFounderGallery(getFounderGallery());
    }
  };

  const handleMoveGalleryPhoto = (id: string, direction: 'up' | 'down') => {
    const list = [...founderGallery];
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) return;
    if (direction === 'up' && index > 0) {
      const temp = list[index];
      list[index] = list[index - 1];
      list[index - 1] = temp;
    } else if (direction === 'down' && index < list.length - 1) {
      const temp = list[index];
      list[index] = list[index + 1];
      list[index + 1] = temp;
    }
    const updated = reorderGalleryPhotos(list.map((p) => p.id));
    setFounderGallery(updated);
  };

  const handleResetFounderDefaults = () => {
    if (confirm('Reset founder profile and gallery to original owner defaults?')) {
      resetFounderData();
      setFounderProfile(getFounderProfile());
      setFounderGallery(getFounderGallery());
      setFounderSuccessMsg('Reset to owner default images and profile.');
      setTimeout(() => setFounderSuccessMsg(''), 4000);
    }
  };

  if (!isAdmin) {
    const demoModeEnabled = isDemoMode();
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-20 bg-background">
        <div className="max-w-md w-full rounded-3xl border border-surface-border bg-white p-8 text-center shadow-card">
          <ShieldCheck className="h-12 w-12 text-brand mx-auto mb-3" />
          <h2 className="text-xl font-black text-text-primary">ADMINISTRATIVE ACCESS REQUIRED</h2>
          <p className="text-xs text-text-secondary mt-2 leading-relaxed font-medium">
            {demoModeEnabled
              ? 'You are currently signed in as a customer account. Click below to switch to the demo Administrator session.'
              : 'This portal is restricted to authorized administrators. Please sign in with an administrator account.'}
          </p>
          {demoModeEnabled ? (
            <button
              onClick={() => login('admin@vitalforge.fit', 'admin')}
              className="mt-6 w-full rounded-2xl bg-brand py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              Switch to Demo Admin Session
            </button>
          ) : (
            <Link
              href="/login"
              className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-brand py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              Go to Sign In
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-border pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[10px] font-black text-brand uppercase">
                Enterprise Admin Panel
              </span>
              <span className="text-xs text-text-muted">Authenticated: {user?.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">
              STORE CONTROL CENTER
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductForm({
                  title: '',
                  categoryId: 'cat-weight-loss',
                  categoryName: 'Weight Loss',
                  goal: 'weight_loss',
                  durationDays: 30,
                  durationLabel: '30 Days',
                  foodPreference: 'both',
                  budgetLevel: 'standard',
                  shortDescription: '',
                  fullDescription: '',
                  originalPrice: 1499,
                  sellingPrice: 899,
                  discountPercentage: 40,
                  coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop',
                  pdfPageCount: 30,
                  dailyCaloriesTarget: '1,500 – 1,700 kcal',
                  mealStructure: '3 Main Meals + 1 Snack',
                  isPublished: true,
                  isFeatured: false,
                  suitability: {
                    suitableGoals: ['weight_loss'],
                    suitableFoodPreferences: ['veg', 'non_veg', 'eggetarian', 'both'],
                    suitableActivityLevels: ['low', 'moderate', 'high'],
                    minCurrentWeightKg: 45,
                    maxCurrentWeightKg: 150,
                    minTargetWeightKg: 40,
                    maxTargetWeightKg: 130,
                    minHeightCm: 140,
                    maxHeightCm: 215,
                    minAge: 18,
                    maxAge: 70,
                  },
                });
                setIsProductModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              <Plus className="h-4 w-4" /> Add New Diet Plan
            </button>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex border-b border-surface-border gap-2 sm:gap-6 mb-8 overflow-x-auto pb-1">
          {[
            { id: 'analytics', label: 'Overview & Analytics', icon: TrendingUp },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'categories', label: `Categories (${categories.length})`, icon: FolderPlus },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'training', label: `Personal Training (${bookings.length})`, icon: Dumbbell },
            { id: 'founder', label: `Founder / About Me (${founderGallery.length})`, icon: UserCheck },
            { id: 'customers', label: `Customers (${totalCustomersCount})`, icon: Users },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Percent },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === tab.id
                    ? 'border-brand text-brand'
                    : 'border-transparent text-text-secondary hover:text-text-primary'
                  }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ================= 1. ANALYTICS TAB ================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">Total Store Revenue</span>
                <p className="text-2xl sm:text-3xl font-black text-brand mt-1">{formatINR(totalRevenue + 441000)}</p>
                <span className="text-[11px] text-emerald-600 font-bold mt-1 inline-flex items-center">
                  ↑ +28.4% this month
                </span>
              </div>

              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">Total Digital Orders</span>
                <p className="text-2xl sm:text-3xl font-black text-text-primary mt-1">{totalOrdersCount + 524}</p>
                <span className="text-[11px] text-emerald-600 font-bold mt-1 inline-flex items-center">
                  ↑ +18.2% conversion
                </span>
              </div>

              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">Registered Customers</span>
                <p className="text-2xl sm:text-3xl font-black text-text-primary mt-1">{totalCustomersCount}</p>
                <span className="text-[11px] text-text-secondary mt-1 block">Active digital license accounts</span>
              </div>

              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">Available Products</span>
                <p className="text-2xl sm:text-3xl font-black text-brand mt-1">{products.length}</p>
                <span className="text-[11px] text-text-secondary mt-1 block">All pre-created digital PDFs</span>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Monthly Sales Chart (Recharts) */}
              <div className="lg:col-span-8 rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary">Monthly Revenue Velocity</h3>
                    <p className="text-xs text-text-secondary">Digital sales performance across recent months</p>
                  </div>
                  <span className="rounded-full bg-brand-soft border border-brand/20 px-3 py-1 text-xs font-bold text-brand font-mono">
                    INR (₹)
                  </span>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlySalesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7EAF0" vertical={false} />
                      <XAxis dataKey="month" stroke="#68717D" fontSize={11} />
                      <YAxis stroke="#68717D" fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E7EAF0', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                        formatter={(value: any) => [formatINR(value), 'Revenue']}
                      />
                      <Bar dataKey="revenue" fill="#2B323D" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue by Category (Recharts) */}
              <div className="lg:col-span-4 rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary mb-1">Sales by Category</h3>
                <p className="text-xs text-text-secondary mb-6">Volume share across nutrition disciplines</p>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E7EAF0', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                        formatter={(val: any) => [`${val}%`, 'Share']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', color: '#68717D' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Best-Selling Plans Table */}
            <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
              <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary mb-4">
                Top Revenue-Generating Diet Blueprints
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-text-secondary">
                  <thead className="border-b border-surface-border text-text-primary uppercase font-bold text-[11px]">
                    <tr>
                      <th className="pb-3">Diet Plan</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Sales Count</th>
                      <th className="pb-3">Gross Revenue</th>
                      <th className="pb-3 text-right">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border font-medium">
                    {products
                      .slice()
                      .sort((a, b) => b.salesCount - a.salesCount)
                      .slice(0, 5)
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-surface-secondary/40">
                          <td className="py-3.5 font-bold text-text-primary flex items-center gap-3">
                            <img src={p.coverImage} alt={p.title} className="h-9 w-9 rounded-xl object-cover" />
                            <span>{p.title}</span>
                          </td>
                          <td className="py-3.5 text-text-secondary">{p.categoryName}</td>
                          <td className="py-3.5 font-bold text-text-primary">{formatINR(p.sellingPrice)}</td>
                          <td className="py-3.5 text-brand font-mono font-bold">{p.salesCount} sold</td>
                          <td className="py-3.5 font-bold text-text-primary">{formatINR(p.salesCount * p.sellingPrice)}</td>
                          <td className="py-3.5 text-right font-bold text-amber-500">★ {p.rating.toFixed(1)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. PRODUCT MANAGEMENT TAB ================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search plan title..."
                  className="w-full rounded-2xl border border-surface-border bg-white pl-10 pr-4 py-2 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none shadow-sm"
                />
              </div>

              <span className="text-xs text-text-secondary font-medium">
                Showing {products.length} pre-created digital diet plans
              </span>
            </div>

            <div className="rounded-3xl border border-surface-border bg-white overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-text-secondary">
                  <thead className="border-b border-surface-border bg-surface-secondary/60 text-[11px] uppercase tracking-wider text-text-primary font-bold">
                    <tr>
                      <th className="px-5 py-3.5">Plan Title</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Duration</th>
                      <th className="px-5 py-3.5">Suitability / Goals</th>
                      <th className="px-5 py-3.5">Price</th>
                      <th className="px-5 py-3.5">Published</th>
                      <th className="px-5 py-3.5">Featured</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border font-medium">
                    {products
                      .filter((p) => p.title.toLowerCase().includes(productSearch.toLowerCase()))
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-surface-secondary/40 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-text-primary">
                            <div className="flex items-center gap-3">
                              <img src={p.coverImage} alt={p.title} className="h-10 w-10 rounded-xl object-cover flex-shrink-0" />
                              <div className="min-w-0">
                                <span className="block truncate max-w-xs">{p.title}</span>
                                <span className="text-[10px] text-text-muted font-mono">ID: {p.id}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-text-secondary">{p.categoryName}</td>
                          <td className="px-5 py-3.5 font-semibold text-text-primary">{p.durationLabel}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-col gap-1 max-w-[200px]">
                              <div className="flex flex-wrap gap-1">
                                {(p.suitability?.suitableGoals || [p.goal]).map((g: any) => (
                                  <span key={g} className="rounded-md bg-brand-soft text-brand font-bold text-[9px] px-1.5 py-0.5 border border-brand/10 uppercase">
                                    {String(g).replace('_', ' ')}
                                  </span>
                                ))}
                              </div>
                              <span className="text-[10px] text-text-muted">
                                {p.suitability?.minCurrentWeightKg ? `${p.suitability.minCurrentWeightKg}-${p.suitability.maxCurrentWeightKg || '+'} kg` : 'Any weight'}
                                {' • '}
                                {p.suitability?.suitableFoodPreferences ? p.suitability.suitableFoodPreferences.join('/') : p.foodPreference}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-bold text-text-primary">{formatINR(p.sellingPrice)}</span>
                            {p.discountPercentage > 0 && (
                              <span className="ml-1.5 text-[10px] text-brand font-bold">({p.discountPercentage}% OFF)</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              onClick={() => handleTogglePublish(p)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${p.isPublished
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-gray-100 text-gray-600 border border-gray-200'
                                }`}
                            >
                              {p.isPublished ? 'Live' : 'Draft'}
                            </button>
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              onClick={() => handleToggleFeatured(p)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${p.isFeatured
                                  ? 'bg-brand-soft text-brand border border-brand/20'
                                  : 'bg-surface-secondary text-text-muted border border-surface-border'
                                }`}
                            >
                              {p.isFeatured ? '★ Featured' : 'Normal'}
                            </button>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/plans/${p.slug}`}
                                target="_blank"
                                className="p-1.5 text-text-muted hover:text-text-primary"
                                title="View live page"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <button
                                onClick={() => {
                                  setEditingProduct(p);
                                  setProductForm({
                                    ...p,
                                    suitability: p.suitability || {
                                      suitableGoals: [p.goal as any],
                                      suitableFoodPreferences: [p.foodPreference],
                                      suitableActivityLevels: ['low', 'moderate', 'high'],
                                      minCurrentWeightKg: null,
                                      maxCurrentWeightKg: null,
                                      minTargetWeightKg: null,
                                      maxTargetWeightKg: null,
                                      minHeightCm: null,
                                      maxHeightCm: null,
                                      minAge: null,
                                      maxAge: null,
                                    },
                                  });
                                  setIsProductModalOpen(true);
                                }}
                                className="p-1.5 text-text-muted hover:text-brand"
                                title="Edit Product"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-1.5 text-text-muted hover:text-rose-600"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. CATEGORY MANAGEMENT TAB ================= */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-text-primary uppercase">Product Categories</h3>
                <p className="text-xs text-text-secondary">Organize and structure diet plan disciplines</p>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
              >
                <Plus className="h-4 w-4" /> Add Category
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((c) => (
                <div key={c.id} className="rounded-3xl border border-surface-border bg-white p-5 flex gap-4 shadow-card">
                  <img src={c.imageUrl} alt={c.name} className="h-24 w-24 rounded-2xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-mono text-brand uppercase font-bold">SLUG: {c.slug}</span>
                    <h4 className="text-base font-bold text-text-primary mt-0.5">{c.name}</h4>
                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">{c.description}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-text-secondary">
                      <span>Order Rank: #{c.sortOrder}</span>
                      <Link href={`/category/${c.slug}`} className="text-brand hover:underline font-bold">
                        View Products →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 4. ORDER MANAGEMENT TAB ================= */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID or customer email..."
                  className="w-full rounded-2xl border border-surface-border bg-white pl-10 pr-4 py-2 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none shadow-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-text-muted" />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="rounded-xl border border-surface-border bg-white px-3.5 py-1.5 text-xs text-text-primary font-medium focus:border-brand focus:outline-none shadow-sm cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="rounded-3xl border border-surface-border bg-white overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-text-secondary">
                  <thead className="border-b border-surface-border bg-surface-secondary/60 text-[11px] uppercase tracking-wider text-text-primary font-bold">
                    <tr>
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Purchased Plans</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Payment Status</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border font-medium">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-surface-secondary/40 transition-colors">
                        <td className="px-5 py-3.5 font-mono font-bold text-text-primary">{o.orderNumber}</td>
                        <td className="px-5 py-3.5">
                          <div>
                            <span className="font-bold text-text-primary block">{o.customerName}</span>
                            <span className="text-[11px] text-text-secondary">{o.customerEmail}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-text-primary font-semibold">{o.items.length} Plan(s)</span>
                          <span className="block text-[10px] text-text-muted truncate max-w-xs">
                            {o.items.map((i) => i.productTitle).join(', ')}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-brand">{formatINR(o.total)}</td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">
                            {o.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-text-secondary">{formatDate(o.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            href={`/checkout/success?order_id=${o.orderNumber}`}
                            target="_blank"
                            className="text-brand hover:underline font-bold inline-flex items-center gap-1"
                          >
                            View <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= 5. CUSTOMER MANAGEMENT TAB ================= */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-text-primary uppercase">Registered Digital Customers</h3>
            <div className="rounded-3xl border border-surface-border bg-white overflow-hidden shadow-card">
              <table className="w-full text-left text-xs text-text-secondary">
                <thead className="border-b border-surface-border bg-surface-secondary/60 text-[11px] uppercase tracking-wider text-text-primary font-bold">
                  <tr>
                    <th className="px-5 py-3.5">Customer Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Total Orders</th>
                    <th className="px-5 py-3.5">Total Spent</th>
                    <th className="px-5 py-3.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border font-medium">
                  <tr className="hover:bg-surface-secondary/40">
                    <td className="px-5 py-3.5 font-bold text-text-primary">Arjun Verma</td>
                    <td className="px-5 py-3.5 text-text-secondary">customer@vitalforge.fit</td>
                    <td className="px-5 py-3.5 font-mono text-brand font-bold">1 Order</td>
                    <td className="px-5 py-3.5 font-bold text-text-primary">₹799</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-brand-soft text-brand px-2.5 py-0.5 text-[10px] font-bold">Customer</span>
                    </td>
                  </tr>
                  <tr className="hover:bg-surface-secondary/40">
                    <td className="px-5 py-3.5 font-bold text-text-primary">Pooja Iyer</td>
                    <td className="px-5 py-3.5 text-text-secondary">pooja.iyer@gmail.com</td>
                    <td className="px-5 py-3.5 font-mono text-brand font-bold">2 Orders</td>
                    <td className="px-5 py-3.5 font-bold text-text-primary">₹1,273</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-brand-soft text-brand px-2.5 py-0.5 text-[10px] font-bold">Customer</span>
                    </td>
                  </tr>
                  <tr className="hover:bg-surface-secondary/40">
                    <td className="px-5 py-3.5 font-bold text-text-primary">Rahul Khanna</td>
                    <td className="px-5 py-3.5 text-text-secondary">rahul.khanna@outlook.com</td>
                    <td className="px-5 py-3.5 font-mono text-brand font-bold">1 Order</td>
                    <td className="px-5 py-3.5 font-bold text-text-primary">₹1,299</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-brand-soft text-brand px-2.5 py-0.5 text-[10px] font-bold">Customer</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 6. COUPON MANAGEMENT TAB ================= */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-text-primary uppercase">Discount Coupons</h3>
                <p className="text-xs text-text-secondary">Manage promotional codes and checkout savings</p>
              </div>
              <button
                onClick={() => setIsCouponModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
              >
                <Plus className="h-4 w-4" /> Create Coupon
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {coupons.map((c) => (
                <div key={c.id} className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-xl bg-brand-soft border border-brand/20 px-3 py-1 font-mono font-black text-sm text-brand tracking-wider">
                      {c.code}
                    </span>
                    <span className="rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-0.5">
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-2xl font-black text-text-primary">{c.discountPercentage}% OFF</p>
                  <p className="text-xs text-text-secondary mt-1">
                    Used {c.currentUses} times • Expires {c.expiresAt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 7. PERSONAL TRAINING MANAGEMENT ================= */}
        {activeTab === 'training' && (
          <div className="space-y-6">
            {/* Sub-navigation & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTrainingSubTab('bookings')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    trainingSubTab === 'bookings'
                      ? 'bg-brand text-white shadow-brand'
                      : 'bg-white border border-surface-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Bookings ({bookings.length})
                </button>
                <button
                  onClick={() => setTrainingSubTab('trainers')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    trainingSubTab === 'trainers'
                      ? 'bg-brand text-white shadow-brand'
                      : 'bg-white border border-surface-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Trainers ({trainers.length})
                </button>
                <button
                  onClick={() => setTrainingSubTab('packages')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    trainingSubTab === 'packages'
                      ? 'bg-brand text-white shadow-brand'
                      : 'bg-white border border-surface-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Packages ({trainingPackages.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                {trainingSubTab === 'trainers' && (
                  <button
                    onClick={() => handleOpenTrainerModal()}
                    className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                  >
                    <Plus className="h-4 w-4" /> Add New Trainer
                  </button>
                )}
                {trainingSubTab === 'packages' && (
                  <button
                    onClick={() => handleOpenPackageModal()}
                    className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                  >
                    <Plus className="h-4 w-4" /> Create Package
                  </button>
                )}
              </div>
            </div>

            {/* --- SUB-TAB 1: BOOKINGS MANAGEMENT --- */}
            {trainingSubTab === 'bookings' && (
              <div className="space-y-4">
                {/* Search & Filter Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                    <input
                      type="text"
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      placeholder="Search booking #, client, email..."
                      className="w-full rounded-2xl border border-surface-border bg-white pl-10 pr-4 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {['all', 'pending', 'confirmed', 'completed', 'rejected'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setBookingFilterStatus(st)}
                        className={`rounded-xl px-3 py-1.5 font-bold uppercase text-[10px] transition-all ${
                          bookingFilterStatus === st
                            ? 'bg-brand text-white shadow-sm'
                            : 'bg-white border border-surface-border text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bookings Table */}
                <div className="rounded-3xl border border-surface-border bg-white overflow-hidden shadow-card">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-text-secondary">
                      <thead className="border-b border-surface-border bg-surface-secondary/70 text-[11px] uppercase tracking-wider text-text-primary font-bold">
                        <tr>
                          <th className="px-5 py-3.5">Ref #</th>
                          <th className="px-5 py-3.5">Client Contact</th>
                          <th className="px-5 py-3.5">Coaching Package</th>
                          <th className="px-5 py-3.5">Assigned Coach</th>
                          <th className="px-5 py-3.5">Consultation Slot</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border font-medium">
                        {filteredBookings.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-5 py-8 text-center text-text-muted">
                              No personal training bookings match your filter.
                            </td>
                          </tr>
                        ) : (
                          filteredBookings.map((bk) => (
                            <tr key={bk.id} className="hover:bg-surface-secondary/40 transition-colors">
                              <td className="px-5 py-4 font-mono font-bold text-text-primary">
                                {bk.bookingNumber}
                              </td>
                              <td className="px-5 py-4">
                                <p className="font-bold text-text-primary">{bk.customerName}</p>
                                <p className="text-[11px] text-text-secondary">{bk.customerEmail}</p>
                                <p className="text-[11px] text-text-muted">{bk.customerPhone}</p>
                              </td>
                              <td className="px-5 py-4">
                                <p className="font-bold text-text-primary">{bk.packageName}</p>
                                <span className="text-[11px] text-brand font-black">
                                  {formatINR(bk.packagePrice)} • {bk.packageDuration}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <span className="font-semibold text-text-primary">
                                  {bk.trainerName || 'Unassigned'}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <p className="text-text-primary font-medium">{bk.preferredTimeSlot.split('(')[0]}</p>
                                <span className="text-[10px] text-text-muted">Starts: {bk.preferredStartDate}</span>
                              </td>
                              <td className="px-5 py-4">
                                {bk.status === 'confirmed' && (
                                  <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                    Confirmed
                                  </span>
                                )}
                                {bk.status === 'pending' && (
                                  <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                    Pending Review
                                  </span>
                                )}
                                {bk.status === 'rejected' && (
                                  <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                    Rejected
                                  </span>
                                )}
                                {bk.status === 'completed' && (
                                  <span className="rounded-full bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                    Completed
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {bk.status === 'pending' && (
                                    <>
                                      <button
                                        onClick={() => handleQuickApproveBooking(bk.id)}
                                        title="Approve / Confirm Booking"
                                        className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                                      >
                                        <Check className="h-4 w-4" />
                                      </button>
                                      <button
                                        onClick={() => handleQuickRejectBooking(bk.id)}
                                        title="Reject Booking"
                                        className="h-8 w-8 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 flex items-center justify-center transition-colors"
                                      >
                                        <XCircle className="h-4 w-4" />
                                      </button>
                                    </>
                                  )}
                                  <button
                                    onClick={() => handleOpenStatusModal(bk)}
                                    title="Edit Booking & Notes"
                                    className="h-8 w-8 rounded-xl border border-surface-border text-text-secondary hover:text-text-primary hover:bg-surface-secondary flex items-center justify-center transition-colors"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* --- SUB-TAB 2: TRAINERS MANAGEMENT --- */}
            {trainingSubTab === 'trainers' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {trainers.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-3xl border border-surface-border bg-white p-5 shadow-card flex flex-col justify-between text-left"
                  >
                    <div>
                      <div className="aspect-square w-full rounded-2xl overflow-hidden mb-3 relative bg-surface-secondary">
                        <img
                          src={t.photoUrl && !t.photoUrl.includes('unsplash.com') ? t.photoUrl : '/coach.jpeg'}
                          alt={t.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-bold text-amber-600 flex items-center gap-1 shadow-sm">
                          <Star className="h-3 w-3 fill-amber-500" />
                          <span>{t.rating}</span>
                        </div>
                      </div>

                      <h4 className="font-extrabold text-sm text-text-primary">{t.name}</h4>
                      <p className="text-xs font-semibold text-brand mt-0.5">{t.title}</p>
                      <p className="text-[11px] text-text-secondary mt-1">{t.experience}</p>

                      <div className="mt-3 pt-3 border-t border-surface-border text-[11px] space-y-1">
                        <span className="text-text-muted font-bold block text-[10px] uppercase">Qualifications:</span>
                        <p className="text-text-secondary line-clamp-2">{t.qualifications.join(', ')}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between">
                      <button
                        onClick={() => handleOpenTrainerModal(t)}
                        className="flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit Profile
                      </button>
                      <button
                        onClick={() => handleDeleteTrainer(t.id)}
                        className="text-rose-600 hover:text-rose-800 p-1"
                        title="Delete Trainer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* --- SUB-TAB 3: PACKAGES MANAGEMENT --- */}
            {trainingSubTab === 'packages' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {trainingPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="rounded-3xl border border-surface-border bg-white p-6 shadow-card text-left flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[10px] font-bold text-brand">
                          {pkg.durationLabel}
                        </span>
                        {pkg.isPopular && (
                          <span className="rounded-full bg-brand text-white px-2 py-0.5 text-[9px] font-black uppercase">
                            Popular
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-black text-text-primary uppercase mt-2">
                        {pkg.name}
                      </h4>
                      <p className="text-2xl font-black text-brand mt-2">
                        {formatINR(pkg.price)}
                      </p>
                      <p className="text-xs text-text-secondary mt-2 leading-relaxed">
                        {pkg.shortDescription}
                      </p>

                      <div className="mt-4 pt-4 border-t border-surface-border space-y-1.5 text-xs">
                        <span className="text-[10px] font-bold uppercase text-text-muted block">Inclusions ({pkg.servicesIncluded.length}):</span>
                        {pkg.servicesIncluded.slice(0, 3).map((s, i) => (
                          <p key={i} className="text-text-secondary line-clamp-1">
                            • {s}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                      <button
                        onClick={() => handleOpenPackageModal(pkg)}
                        className="flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit Package
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg.id)}
                        className="text-rose-600 hover:text-rose-800 p-1"
                        title="Delete Package"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= 8. FOUNDER & ABOUT ME TAB ================= */}
        {activeTab === 'founder' && (
          <div className="space-y-10">
            {founderSuccessMsg && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800 flex items-center justify-between">
                <span>✓ {founderSuccessMsg}</span>
                <button onClick={() => setFounderSuccessMsg('')} className="text-emerald-600 hover:text-emerald-900">
                  <XCircle className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-border pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand">Owner & Brand Presence</span>
                <h3 className="text-xl sm:text-2xl font-black text-text-primary uppercase mt-1">
                  Founder Profile & Photo Gallery Management
                </h3>
                <p className="text-xs text-text-secondary mt-1">
                  Manage the public About Founder section, the natural physique oath, and the high-resolution photo gallery.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/about"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-surface-border bg-white px-4 py-2.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm"
                >
                  <Eye className="h-4 w-4" /> View Live About Page
                </Link>
                <button
                  onClick={handleResetFounderDefaults}
                  className="rounded-xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-xs font-bold text-text-secondary hover:text-rose-600 shadow-sm"
                  title="Reset to default owner images"
                >
                  Reset Defaults
                </button>
              </div>
            </div>

            {/* SUB-SECTION 1: FOUNDER INTRODUCTION & OATH STATEMENT */}
            <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card">
              <h4 className="text-base font-black text-text-primary uppercase tracking-tight mb-4 pb-3 border-b border-surface-border flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-brand" /> Section 1 — Founder Introduction & Natural Statement
              </h4>

              <form onSubmit={handleSaveFounderProfile} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Form Inputs */}
                  <div className="lg:col-span-7 space-y-4 text-xs font-medium">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-text-primary font-bold mb-1.5">Founder Name *</label>
                        <input
                          type="text"
                          required
                          value={founderProfile.name}
                          onChange={(e) => setFounderProfile({ ...founderProfile, name: e.target.value })}
                          className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-text-primary font-bold mb-1.5">Professional Title *</label>
                        <input
                          type="text"
                          required
                          value={founderProfile.title}
                          onChange={(e) => setFounderProfile({ ...founderProfile, title: e.target.value })}
                          className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Exact Personal Statement */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-text-primary font-bold">
                          Natural Oath / Personal Statement *
                        </label>
                        <span className="text-[10px] text-brand font-bold uppercase">Required Exact Oath</span>
                      </div>
                      <textarea
                        rows={4}
                        required
                        value={founderProfile.statement}
                        onChange={(e) => setFounderProfile({ ...founderProfile, statement: e.target.value })}
                        className="w-full rounded-xl border border-brand/40 bg-surface-secondary/30 p-4 text-xs text-text-primary font-semibold leading-relaxed focus:border-brand focus:bg-white focus:outline-none italic"
                      />
                      <p className="text-[10px] text-text-muted mt-1">
                        Displayed in large editorial typography directly under the heading &ldquo;ABOUT [NAME]&rdquo;.
                      </p>
                    </div>

                    {/* Philosophy */}
                    <div>
                      <label className="block text-text-primary font-bold mb-1.5">Coaching & Training Philosophy</label>
                      <textarea
                        rows={3}
                        value={founderProfile.philosophy}
                        onChange={(e) => setFounderProfile({ ...founderProfile, philosophy: e.target.value })}
                        className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 p-3.5 text-xs text-text-primary leading-relaxed focus:border-brand focus:bg-white focus:outline-none"
                      />
                    </div>

                    {/* Main Portrait Photo URL & Quick Select */}
                    <div>
                      <label className="block text-text-primary font-bold mb-1.5">
                        Primary Portrait Photograph URL *
                      </label>
                      <input
                        type="text"
                        required
                        value={founderProfile.photoUrl}
                        onChange={(e) => setFounderProfile({ ...founderProfile, photoUrl: e.target.value })}
                        className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:bg-white focus:outline-none mb-2"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-text-muted">Quick Choose Owner Photo:</span>
                        {[
                          { label: 'Primary Pose', url: '/about/founder-main.jpeg' },
                          { label: 'Front Symmetric', url: '/about/founder-portrait.jpeg' },
                          { label: 'Peak Bicep', url: '/about/gallery-1.jpeg' },
                          { label: 'Athletic Tank', url: '/about/gallery-2.jpeg' },
                        ].map((btn) => (
                          <button
                            key={btn.url}
                            type="button"
                            onClick={() => setFounderProfile({ ...founderProfile, photoUrl: btn.url })}
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-bold border transition-colors ${
                              founderProfile.photoUrl === btn.url
                                ? 'bg-brand text-white border-brand'
                                : 'bg-surface-secondary text-text-secondary border-surface-border hover:border-brand'
                            }`}
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Preview Frame */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-surface-border p-5 text-center text-[#17191C] shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block mb-3">
                      Live Editorial Preview
                    </span>
                    <div className="relative aspect-[4/5] max-w-[220px] mx-auto overflow-hidden border border-surface-border shadow-sm bg-surface-secondary mb-4">
                      <img
                        src={founderProfile.photoUrl}
                        alt={founderProfile.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <h5 className="font-serif text-lg text-[#17191C]">
                      {founderProfile.name.toLowerCase().startsWith('coach') ? founderProfile.name : `Coach ${founderProfile.name}`}
                    </h5>
                    <p className="font-serif text-xs text-[#9C752F] mt-0.5">{founderProfile.title}</p>
                    <p className="text-[10px] text-[#68717D] mt-2 line-clamp-3 px-2 leading-relaxed">
                      &ldquo;{founderProfile.statement}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-border flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                  >
                    <Check className="h-4 w-4" /> Save Founder Profile & Statement
                  </button>
                </div>
              </form>
            </div>

            {/* SUB-SECTION 2: FOUNDER PHOTO GALLERY MANAGER */}
            <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-surface-border">
                <div>
                  <h4 className="text-base font-black text-text-primary uppercase tracking-tight flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-brand" /> Section 2 — Horizontal Gallery Manager ({founderGallery.length} Photos)
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    Upload, replace, reorder, or delete photographs. Each photo renders with its own heading and message.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddGalleryPhoto}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                >
                  <Plus className="h-4 w-4" /> Add Gallery Photograph
                </button>
              </div>

              {/* Gallery Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {founderGallery.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="rounded-2xl border border-surface-border bg-surface-secondary/40 p-4 shadow-sm flex flex-col justify-between hover:border-brand/40 transition-all"
                  >
                    <div>
                      {/* Photo Thumbnail */}
                      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden mb-3 bg-white border border-surface-border shadow-inner">
                        <img
                          src={photo.photoUrl}
                          alt={photo.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 rounded-lg bg-black/80 px-2 py-0.5 text-[10px] font-black text-white uppercase">
                          #{index + 1}
                        </span>
                        {photo.date && (
                          <span className="absolute bottom-2 left-2 rounded-lg bg-white/95 px-2 py-0.5 text-[9px] font-bold text-text-primary shadow-sm">
                            {photo.date}
                          </span>
                        )}
                      </div>

                      {/* Heading & Message */}
                      <h5 className="font-black text-xs text-text-primary uppercase line-clamp-1">
                        {photo.title}
                      </h5>
                      <p className="text-[11px] text-text-secondary mt-1.5 line-clamp-3 leading-relaxed">
                        {photo.message}
                      </p>
                    </div>

                    {/* Actions & Reordering */}
                    <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between">
                      {/* Reorder Arrows */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveGalleryPhoto(photo.id, 'up')}
                          className="p-1.5 rounded-lg border border-surface-border bg-white text-text-secondary hover:text-brand disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Left / Earlier"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === founderGallery.length - 1}
                          onClick={() => handleMoveGalleryPhoto(photo.id, 'down')}
                          className="p-1.5 rounded-lg border border-surface-border bg-white text-text-secondary hover:text-brand disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move Right / Later"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Edit & Delete */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditGalleryPhoto(photo)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryPhoto(photo.id)}
                          className="text-rose-600 hover:text-rose-800 p-1"
                          title="Delete Photograph"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL: ADD / EDIT DIET PLAN ================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsProductModalOpen(false)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-surface-border bg-white p-7 shadow-elevated z-10">
            <h3 className="text-base font-black text-text-primary uppercase mb-4 pb-2 border-b border-surface-border">
              {editingProduct ? 'Edit Diet Plan Blueprint' : 'Upload & Create New Diet Plan'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-text-primary font-bold mb-1">Diet Plan Title</label>
                <input
                  type="text"
                  required
                  value={productForm.title}
                  onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                  placeholder="e.g. 21-Day Fat Burn Protocol"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Category</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-text-primary font-bold mb-1">Goal</label>
                  <select
                    value={productForm.goal}
                    onChange={(e: any) => setProductForm({ ...productForm, goal: e.target.value })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  >
                    <option value="weight_loss">Weight Loss</option>
                    <option value="weight_gain">Weight Gain</option>
                    <option value="recomp">Body Recomposition</option>
                    <option value="ramadan">Ramadan Nutrition</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={productForm.sellingPrice}
                    onChange={(e) => setProductForm({ ...productForm, sellingPrice: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    value={productForm.durationDays}
                    onChange={(e) => setProductForm({ ...productForm, durationDays: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={productForm.coverImage}
                  onChange={(e) => setProductForm({ ...productForm, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              {/* Private PDF Upload Emulation / Path */}
              <div className="rounded-2xl border border-dashed border-brand/40 bg-brand-soft/50 p-4 text-center">
                <Upload className="h-6 w-6 text-brand mx-auto mb-1" />
                <span className="block font-bold text-text-primary">Private Supabase PDF Storage (diet-plans bucket)</span>
                <span className="text-[10px] text-text-secondary block mt-0.5">
                  PDF is locked from direct public links and served via authenticated signed tokens.
                </span>
              </div>

              {/* ================= SMART RECOMMENDATION SUITABILITY METADATA ================= */}
              <div className="rounded-2xl border border-brand/20 bg-brand-soft/30 p-4 space-y-3.5">
                <div className="border-b border-brand/10 pb-2">
                  <h4 className="text-xs font-black uppercase text-brand flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-brand" />
                    Recommendation Engine Suitability Parameters
                  </h4>
                  <p className="text-[10px] text-text-secondary mt-0.5">
                    Configure professional matching criteria used by the Smart Diet Plan Recommendation System.
                  </p>
                </div>

                {/* Suitable Fitness Goals (Multi-choice) */}
                <div>
                  <label className="block text-text-primary font-bold mb-1.5 text-[11px]">
                    Suitable Fitness Goals (Check all that apply)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'weight_loss', label: 'Weight Loss' },
                      { id: 'weight_gain', label: 'Weight Gain' },
                      { id: 'recomp', label: 'Body Recomposition' },
                      { id: 'weight_maintenance', label: 'Weight Maintenance' },
                      { id: 'ramadan', label: 'Ramadan Protocol' },
                    ].map((g) => {
                      const goals = productForm.suitability?.suitableGoals || [productForm.goal as any];
                      const isChecked = goals.includes(g.id as any);
                      return (
                        <label key={g.id} className="flex items-center gap-1.5 cursor-pointer bg-white px-2.5 py-1.5 rounded-xl border border-surface-border text-[11px]">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const current = goals || [];
                              const next = e.target.checked
                                ? [...current, g.id as any]
                                : current.filter((x: any) => x !== g.id);
                              setProductForm({
                                ...productForm,
                                suitability: { ...productForm.suitability, suitableGoals: next },
                              });
                            }}
                            className="accent-brand rounded"
                          />
                          <span className="font-semibold text-text-primary">{g.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Current Weight Range (kg) */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">
                      Min Current Weight (kg) <span className="text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      type="number"
                      value={productForm.suitability?.minCurrentWeightKg ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, minCurrentWeightKg: val },
                        });
                      }}
                      placeholder="e.g. 50"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">
                      Max Current Weight (kg) <span className="text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      type="number"
                      value={productForm.suitability?.maxCurrentWeightKg ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, maxCurrentWeightKg: val },
                        });
                      }}
                      placeholder="e.g. 150"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                {/* Target Weight Range (kg) */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">
                      Min Target Weight (kg) <span className="text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      type="number"
                      value={productForm.suitability?.minTargetWeightKg ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, minTargetWeightKg: val },
                        });
                      }}
                      placeholder="e.g. 45"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">
                      Max Target Weight (kg) <span className="text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      type="number"
                      value={productForm.suitability?.maxTargetWeightKg ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, maxTargetWeightKg: val },
                        });
                      }}
                      placeholder="e.g. 130"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                {/* Height & Age Suitability */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">Min Height (cm)</label>
                    <input
                      type="number"
                      value={productForm.suitability?.minHeightCm ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, minHeightCm: val },
                        });
                      }}
                      placeholder="e.g. 140"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">Max Height (cm)</label>
                    <input
                      type="number"
                      value={productForm.suitability?.maxHeightCm ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, maxHeightCm: val },
                        });
                      }}
                      placeholder="e.g. 215"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">Min Age (yrs)</label>
                    <input
                      type="number"
                      value={productForm.suitability?.minAge ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, minAge: val },
                        });
                      }}
                      placeholder="e.g. 18"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-bold mb-1 text-[11px]">Max Age (yrs)</label>
                    <input
                      type="number"
                      value={productForm.suitability?.maxAge ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : Number(e.target.value);
                        setProductForm({
                          ...productForm,
                          suitability: { ...productForm.suitability, maxAge: val },
                        });
                      }}
                      placeholder="e.g. 70"
                      className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-text-primary text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                {/* Suitable Food Preferences */}
                <div>
                  <label className="block text-text-primary font-bold mb-1.5 text-[11px]">
                    Suitable Food Preferences (Check all accommodated)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'veg', label: 'Vegetarian' },
                      { id: 'non_veg', label: 'Non-Vegetarian' },
                      { id: 'eggetarian', label: 'Eggetarian' },
                    ].map((fp) => {
                      const foodPrefs = productForm.suitability?.suitableFoodPreferences || [productForm.foodPreference as any];
                      const isChecked = foodPrefs.includes(fp.id as any) || (foodPrefs.includes('both' as any) && fp.id !== 'eggetarian');
                      return (
                        <label key={fp.id} className="flex items-center gap-1.5 cursor-pointer bg-white px-2.5 py-1.5 rounded-xl border border-surface-border text-[11px]">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const current = (productForm.suitability?.suitableFoodPreferences || [productForm.foodPreference as any]).filter((x: any) => x !== 'both');
                              const next = e.target.checked
                                ? [...current, fp.id as any]
                                : current.filter((x: any) => x !== fp.id);
                              setProductForm({
                                ...productForm,
                                suitability: { ...productForm.suitability, suitableFoodPreferences: next },
                              });
                            }}
                            className="accent-brand rounded"
                          />
                          <span className="font-semibold text-text-primary">{fp.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Suitable Activity Levels */}
                <div>
                  <label className="block text-text-primary font-bold mb-1.5 text-[11px]">
                    Activity-Level Suitability (Check all accommodated)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'low', label: 'Low / Sedentary' },
                      { id: 'moderate', label: 'Moderate (3-4x/wk)' },
                      { id: 'high', label: 'High / Athlete' },
                    ].map((act) => {
                      const actLevels = productForm.suitability?.suitableActivityLevels || ['low', 'moderate', 'high'];
                      const isChecked = actLevels.includes(act.id as any);
                      return (
                        <label key={act.id} className="flex items-center gap-1.5 cursor-pointer bg-white px-2.5 py-1.5 rounded-xl border border-surface-border text-[11px]">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const current = actLevels || [];
                              const next = e.target.checked
                                ? [...current, act.id as any]
                                : current.filter((x: any) => x !== act.id);
                              setProductForm({
                                ...productForm,
                                suitability: { ...productForm.suitability, suitableActivityLevels: next },
                              });
                            }}
                            className="accent-brand rounded"
                          />
                          <span className="font-semibold text-text-primary">{act.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={productForm.shortDescription}
                  onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isPublished}
                    onChange={(e) => setProductForm({ ...productForm, isPublished: e.target.checked })}
                    className="accent-brand h-4 w-4 rounded"
                  />
                  <span className="text-text-primary font-bold">Published (Live in Store)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                    className="accent-brand h-4 w-4 rounded"
                  />
                  <span className="text-text-primary font-bold">Mark as Featured Bestseller</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  {editingProduct ? 'Save Updates' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CATEGORY ================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsCategoryModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-4">Create New Category</h3>
            <form onSubmit={handleAddCategory} className="space-y-3.5 text-xs font-medium">
              <div>
                <label className="block text-text-primary font-bold mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Endurance & Marathon Nutrition"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-text-primary font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={categoryDesc}
                  onChange={(e) => setCategoryDesc(e.target.value)}
                  placeholder="Short description of this category..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-text-primary font-bold mb-1">Image URL</label>
                <input
                  type="url"
                  value={categoryImage}
                  onChange={(e) => setCategoryImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD COUPON ================= */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsCouponModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-4">Create Promo Coupon</h3>
            <form onSubmit={handleAddCoupon} className="space-y-3.5 text-xs font-medium">
              <div>
                <label className="block text-text-primary font-bold mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER25"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary font-mono uppercase focus:border-brand focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Discount %</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={couponDiscount}
                    onChange={(e) => setCouponDiscount(Number(e.target.value))}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={couponExpiry}
                    onChange={(e) => setCouponExpiry(e.target.value)}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT TRAINER ================= */}
      {isTrainerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsTrainerModalOpen(false)} />
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-4 pb-2 border-b border-surface-border">
              {editingTrainer ? 'Edit Trainer Faculty Profile' : 'Add New Personal Trainer'}
            </h3>
            <form onSubmit={handleSaveTrainer} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={trainerForm.name}
                    onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })}
                    placeholder="e.g. Habeeb Rahman"
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Professional Title *</label>
                  <input
                    type="text"
                    required
                    value={trainerForm.title}
                    onChange={(e) => setTrainerForm({ ...trainerForm, title: e.target.value })}
                    placeholder="e.g. Head of Strength & Biomechanics"
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Photo Photograph URL *</label>
                <input
                  type="url"
                  required
                  value={trainerForm.photoUrl}
                  onChange={(e) => setTrainerForm({ ...trainerForm, photoUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
                {trainerForm.photoUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    <img
                      src={trainerForm.photoUrl}
                      alt="Preview"
                      className="h-10 w-10 rounded-xl object-cover border border-surface-border"
                    />
                    <span className="text-[10px] text-text-muted">Image preview active</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Experience *</label>
                  <input
                    type="text"
                    required
                    value={trainerForm.experience}
                    onChange={(e) => setTrainerForm({ ...trainerForm, experience: e.target.value })}
                    placeholder="e.g. 8+ Years Coaching Elite Athletes"
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Active Clients Count</label>
                  <input
                    type="number"
                    min="0"
                    value={trainerForm.activeClientsCount}
                    onChange={(e) => setTrainerForm({ ...trainerForm, activeClientsCount: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">
                  Professional Certifications & Degrees (One per line) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={trainerForm.qualifications}
                  onChange={(e) => setTrainerForm({ ...trainerForm, qualifications: e.target.value })}
                  placeholder="CSCS (Certified Strength & Conditioning Specialist)&#10;ISSA Master Trainer"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">
                  Specialisations (Comma separated) *
                </label>
                <input
                  type="text"
                  required
                  value={trainerForm.specialisations}
                  onChange={(e) => setTrainerForm({ ...trainerForm, specialisations: e.target.value })}
                  placeholder="Hypertrophy, Powerlifting, Joint Longevity, Fat Loss"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Short Biography *</label>
                <textarea
                  rows={3}
                  required
                  value={trainerForm.bio}
                  onChange={(e) => setTrainerForm({ ...trainerForm, bio: e.target.value })}
                  placeholder="Coach background, coaching philosophy, and client success history..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsTrainerModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  {editingTrainer ? 'Update Profile' : 'Save Trainer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT PACKAGE ================= */}
      {isPackageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsPackageModalOpen(false)} />
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-4 pb-2 border-b border-surface-border">
              {editingPackage ? 'Edit Coaching Package' : 'Create Coaching Package'}
            </h3>
            <form onSubmit={handleSavePackage} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-text-primary font-bold mb-1">Package Name *</label>
                <input
                  type="text"
                  required
                  value={packageForm.name}
                  onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })}
                  placeholder="e.g. 3-Month Total Body Transformation"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-text-primary font-bold mb-1">Duration (Months) *</label>
                  <select
                    value={packageForm.durationMonths}
                    onChange={(e) => {
                      const m = Number(e.target.value);
                      const lbl = m === 1 ? '1 Month / 4 Weeks' : m === 3 ? '3 Months / 12 Weeks' : '6 Months / 24 Weeks';
                      setPackageForm({ ...packageForm, durationMonths: m, durationLabel: lbl });
                    }}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  >
                    <option value={1}>1 Month (4 Weeks)</option>
                    <option value={3}>3 Months (12 Weeks)</option>
                    <option value={6}>6 Months (24 Weeks)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Duration Label *</label>
                  <input
                    type="text"
                    required
                    value={packageForm.durationLabel}
                    onChange={(e) => setPackageForm({ ...packageForm, durationLabel: e.target.value })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-bold mb-1">Price (₹ INR) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={packageForm.price}
                    onChange={(e) => setPackageForm({ ...packageForm, price: Number(e.target.value) })}
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={packageForm.isPopular}
                    onChange={(e) => setPackageForm({ ...packageForm, isPopular: e.target.checked })}
                    className="h-4 w-4 rounded text-brand focus:ring-brand"
                  />
                  <span className="text-text-primary font-bold">Mark as Most Popular / Recommended</span>
                </label>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  value={packageForm.shortDescription}
                  onChange={(e) => setPackageForm({ ...packageForm, shortDescription: e.target.value })}
                  placeholder="Target audience and primary transformation focus for this tier..."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">
                  Services Included (One per line) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={packageForm.servicesIncluded}
                  onChange={(e) => setPackageForm({ ...packageForm, servicesIncluded: e.target.value })}
                  placeholder="Weekly 1-on-1 Zoom check-ins&#10;Custom periodized training routine&#10;Daily WhatsApp direct coach messaging&#10;Exercise video form critiques"
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsPackageModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  {editingPackage ? 'Update Package' : 'Save Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: UPDATE BOOKING STATUS ================= */}
      {isBookingStatusModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsBookingStatusModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-2">
              Update Booking: {selectedBooking.bookingNumber}
            </h3>
            <p className="text-xs text-text-secondary mb-4 pb-3 border-b border-surface-border">
              Client: <span className="text-text-primary font-bold">{selectedBooking.customerName}</span> ({selectedBooking.customerEmail})
            </p>

            <form onSubmit={handleSaveBookingStatus} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-surface-secondary/70 border border-surface-border">
                <div>
                  <span className="text-text-muted block text-[10px] font-bold uppercase">Package</span>
                  <span className="font-bold text-text-primary">{selectedBooking.packageName}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[10px] font-bold uppercase">Price</span>
                  <span className="font-bold text-brand">{formatINR(selectedBooking.packagePrice)}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[10px] font-bold uppercase">Assigned Coach</span>
                  <span className="font-bold text-text-primary">{selectedBooking.trainerName || 'Unassigned'}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[10px] font-bold uppercase">Preferred Slot</span>
                  <span className="font-bold text-text-primary">{selectedBooking.preferredTimeSlot.split('(')[0]}</span>
                </div>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Booking Status *</label>
                <select
                  value={bookingStatusUpdate}
                  onChange={(e) => setBookingStatusUpdate(e.target.value as BookingStatus)}
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary font-bold focus:border-brand focus:outline-none"
                >
                  <option value="pending">Pending Review (Amber)</option>
                  <option value="confirmed">Confirmed / Active (Emerald)</option>
                  <option value="completed">Completed (Slate)</option>
                  <option value="rejected">Rejected (Rose)</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">
                  Coach / Admin Status Note (Visible to Customer in Dashboard)
                </label>
                <textarea
                  rows={3}
                  value={bookingAdminNotes}
                  onChange={(e) => setBookingAdminNotes(e.target.value)}
                  placeholder="e.g. Consultation call confirmed for Dec 1st at 8:00 AM IST via Zoom with Coach Habeeb Rahman. Please check your WhatsApp for the meeting link."
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-text-primary focus:border-brand focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsBookingStatusModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  Save Status & Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT FOUNDER GALLERY PHOTO ================= */}
      {isGalleryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsGalleryModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-3xl border border-surface-border bg-white p-7 z-10 shadow-elevated">
            <h3 className="text-base font-black text-text-primary uppercase mb-2">
              {editingGalleryPhoto ? 'Edit Gallery Photograph' : 'Add New Gallery Photograph'}
            </h3>
            <p className="text-xs text-text-secondary mb-4 pb-3 border-b border-surface-border">
              Provide a high-quality photograph, a concise heading, and a personal message underneath.
            </p>

            <form onSubmit={handleSaveGalleryPhoto} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block text-text-primary font-bold mb-1">Photograph Heading *</label>
                <input
                  type="text"
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  placeholder="e.g. Peak Bicep Hypertrophy"
                  className="w-full rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Personal Message Underneath *</label>
                <textarea
                  rows={3}
                  required
                  value={galleryForm.message}
                  onChange={(e) => setGalleryForm({ ...galleryForm, message: e.target.value })}
                  placeholder="e.g. Every millimeter of muscle is forged through progressive mechanical tension and clean nutrition."
                  className="w-full rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Badge / Conditioning Tag</label>
                <input
                  type="text"
                  value={galleryForm.date}
                  onChange={(e) => setGalleryForm({ ...galleryForm, date: e.target.value })}
                  placeholder="e.g. Natural Cut, Heavy Conditioning"
                  className="w-full rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-text-primary font-bold mb-1">Image URL or Local Asset *</label>
                <input
                  type="text"
                  required
                  value={galleryForm.photoUrl}
                  onChange={(e) => setGalleryForm({ ...galleryForm, photoUrl: e.target.value })}
                  className="w-full rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none mb-2"
                />

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-text-muted">Choose Asset:</span>
                  {[
                    '/about/gallery-1.jpeg',
                    '/about/gallery-2.jpeg',
                    '/about/gallery-3.jpeg',
                    '/about/gallery-4.jpeg',
                    '/about/gallery-5.jpeg',
                    '/about/founder-main.jpeg',
                    '/about/founder-portrait.jpeg',
                  ].map((url, i) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setGalleryForm({ ...galleryForm, photoUrl: url })}
                      className={`h-7 px-2 rounded-lg text-[10px] font-bold border transition-colors ${
                        galleryForm.photoUrl === url
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-text-secondary border-surface-border hover:border-brand'
                      }`}
                    >
                      Photo #{i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Preview */}
              {galleryForm.photoUrl && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-secondary/70 border border-surface-border">
                  <img
                    src={galleryForm.photoUrl}
                    alt="Preview"
                    className="h-16 w-12 object-cover rounded-lg border border-surface-border"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Active Image</span>
                    <span className="text-xs font-bold text-text-primary truncate block max-w-xs">{galleryForm.photoUrl}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsGalleryModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-text-secondary hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2.5 font-bold text-white hover:bg-brand-hover shadow-brand"
                >
                  {editingGalleryPhoto ? 'Update Photo' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
