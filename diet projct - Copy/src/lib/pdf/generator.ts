import jsPDF from 'jspdf';
import { DietProduct } from '@/types';

interface PDFWatermarkOptions {
  customerName?: string;
  customerEmail?: string;
  orderNumber?: string;
  isSample?: boolean;
}

export function generateDietPlanPDF(product: DietProduct, options: PDFWatermarkOptions = {}): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Modern Light Theme Colors
  const bgLight = [255, 255, 255];
  const accentAsh = [43, 50, 61]; // #2B323D Ash primary accent
  const textDark = [23, 25, 28]; // #17191C
  const textSecondary = [104, 113, 125]; // #68717D
  const borderLight = [231, 234, 240]; // #E7EAF0
  const cardBg = [248, 249, 250]; // #F8F9FA

  // Helper: Draw Clean Page Background
  const drawPageBackground = () => {
    doc.setFillColor(bgLight[0], bgLight[1], bgLight[2]);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Watermark across page
    if (options.isSample) {
      doc.setFontSize(36);
      doc.setTextColor(200, 210, 230);
      doc.text('SAMPLE PREVIEW ONLY', pageWidth / 2, pageHeight / 2, { align: 'center', angle: 45 });
    } else if (options.customerEmail) {
      doc.setFontSize(8);
      doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
      const licenseNote = `LICENSED EXCLUSIVELY TO: ${options.customerEmail} | ORDER #${options.orderNumber || 'VF-PAID'} | SINGLE-USER PERSONAL LICENSE`;
      doc.text(licenseNote, pageWidth / 2, pageHeight - 8, { align: 'center' });
    }
  };

  // ================= PAGE 1: COVER & OVERVIEW =================
  drawPageBackground();

  // Brand Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  doc.text('PREMIUM NUTRITION BLUEPRINTS', margin, 24);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text('SCIENCE-INFORMED ATHLETIC PROTOCOLS • DIGITAL STOREFRONT', margin, 29);

  // Category & Badge
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin, 38, contentWidth, 34, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  doc.text(product.categoryName.toUpperCase() + ' PROTOCOL', margin + 6, 46);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  const splitTitle = doc.splitTextToSize(product.title, contentWidth - 12);
  doc.text(splitTitle, margin + 6, 56);

  // Meta Stats Grid
  let yPos = 80;
  const statBoxWidth = (contentWidth - 6) / 3;

  // Stat 1: Duration
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin, yPos, statBoxWidth, 24, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text('DURATION', margin + 4, yPos + 8);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(product.durationLabel, margin + 4, yPos + 18);

  // Stat 2: Daily Calories
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin + statBoxWidth + 3, yPos, statBoxWidth, 24, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text('CALORIE TARGET', margin + statBoxWidth + 7, yPos + 8);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  const calorieShort = product.dailyCaloriesTarget.split('(')[0].trim();
  doc.text(calorieShort, margin + statBoxWidth + 7, yPos + 18);

  // Stat 3: Preference
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin + (statBoxWidth + 3) * 2, yPos, statBoxWidth, 24, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text('DIETARY PREFERENCE', margin + (statBoxWidth + 3) * 2 + 4, yPos + 8);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  const prefLabel = product.foodPreference === 'veg' ? '100% Vegetarian' : product.foodPreference === 'non_veg' ? 'Non-Vegetarian' : 'Veg & Non-Veg';
  doc.text(prefLabel, margin + (statBoxWidth + 3) * 2 + 4, yPos + 18);

  // Protocol Summary
  yPos = 114;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  doc.text('NUTRITIONAL BLUEPRINT & TARGETS', margin, yPos);

  yPos += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  const splitDesc = doc.splitTextToSize(product.fullDescription, contentWidth);
  doc.text(splitDesc, margin, yPos);

  // Meal Structure Box
  yPos += splitDesc.length * 4.5 + 8;
  doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin, yPos, contentWidth, 22, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  doc.text('DAILY MEAL ARCHITECTURE', margin + 6, yPos + 8);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(product.mealStructure, margin + 6, yPos + 16);

  // Suitable For Checklist
  yPos += 30;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text('IDEAL CANDIDATE PROFILE', margin, yPos);

  yPos += 6;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  product.suitableFor.forEach((item) => {
    doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
    doc.text('>', margin + 2, yPos);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(item, margin + 8, yPos);
    yPos += 5.5;
  });

  // What's Included Box
  yPos += 4;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text("WHAT'S INCLUDED IN THIS BLUEPRINT", margin, yPos);

  yPos += 6;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  product.whatsIncluded.forEach((item) => {
    doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
    doc.text('[✓]', margin + 2, yPos);
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(item, margin + 10, yPos);
    yPos += 5.5;
  });

  // ================= PAGE 2: MEAL BREAKDOWN & RECIPES =================
  doc.addPage();
  drawPageBackground();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
  doc.text('CORE DAILY MEAL SCHEDULE & MACROS', margin, 24);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
  doc.text('Follow these calibrated meal timings for optimal glycemic response and recovery.', margin, 30);

  let mealY = 40;
  product.sampleMeals.forEach((meal, idx) => {
    // Meal Card
    doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, mealY, contentWidth, 38, 2, 2, 'FD');

    // Meal Time Tag
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
    doc.text(`MEAL 0${idx + 1}: ${meal.mealTime.toUpperCase()}`, margin + 6, mealY + 8);

    // Calories Tag (Right aligned)
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`${meal.calories} kcal`, margin + contentWidth - 28, mealY + 8);

    // Meal Title
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(meal.title, margin + 6, mealY + 16);

    // Macros row
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textSecondary[0], textSecondary[1], textSecondary[2]);
    doc.text(`Protein: ${meal.macros.protein}   |   Carbs: ${meal.macros.carbs}   |   Fats: ${meal.macros.fats}`, margin + 6, mealY + 23);

    // Description / Prep notes
    const desc = doc.splitTextToSize(meal.description, contentWidth - 12);
    doc.setFontSize(8);
    doc.text(desc, margin + 6, mealY + 30);

    mealY += 45;
  });

  // Grocery List / Micronutrient Section
  if (mealY < 200) {
    doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, mealY + 4, contentWidth, 42, 2, 2, 'FD');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(accentAsh[0], accentAsh[1], accentAsh[2]);
    doc.text('GROCERY & PREPARATION RULES', margin + 6, mealY + 12);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text('• Pre-weigh all raw protein sources prior to cooking for accurate macronutrient tracking.', margin + 6, mealY + 20);
    doc.text('• Drink a minimum of 500ml water upon waking to jumpstart kidney filtration.', margin + 6, mealY + 26);
    doc.text('• Season meals liberally with turmeric, black pepper, pink salt, cumin, and lemon.', margin + 6, mealY + 32);
    doc.text('• Prepare 3 days of complex carbs (brown rice, sweet potato, oats) in advance.', margin + 6, mealY + 38);
  }

  // Health Disclaimer Box
  const discY = pageHeight - 34;
  doc.setFillColor(254, 243, 199); // Soft amber bg
  doc.setDrawColor(251, 191, 36);
  doc.rect(margin, discY, contentWidth, 24, 'FD');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(180, 83, 9); // Amber text
  doc.text('IMPORTANT HEALTH & PROFESSIONAL DISCLAIMER', margin + 4, discY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 53, 15);
  const disclaimerText = 'This digital diet plan is a pre-created educational nutrition blueprint and does not constitute personalized medical advice. Consult your physician prior to beginning any dietary intervention, particularly if you have pre-existing medical conditions, diabetes, renal disease, or allergies. All rights reserved.';
  const splitDisclaimer = doc.splitTextToSize(disclaimerText, contentWidth - 8);
  doc.text(splitDisclaimer, margin + 4, discY + 11);

  return doc;
}
