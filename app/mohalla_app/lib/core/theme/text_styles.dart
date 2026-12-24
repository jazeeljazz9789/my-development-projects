import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'app_colors.dart';

class AppTextStyles {
  static const List<String> _fallbacks = [
    'Apple Color Emoji',
    'Segoe UI Emoji',
    'Segoe UI Symbol',
    'Noto Color Emoji',
    'Roboto',
    'Arial',
    'sans-serif',
  ];

  // Display & Headings - Inter
  static TextStyle get displayLarge => GoogleFonts.inter(
        fontSize: 34,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get displayMedium => GoogleFonts.inter(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get headingLarge => GoogleFonts.inter(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get headingMedium => GoogleFonts.inter(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get headingSmall => GoogleFonts.inter(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  // Body - Inter
  static TextStyle get bodyLarge => GoogleFonts.inter(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        color: AppColors.textPrimary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get bodyMedium => GoogleFonts.inter(
        fontSize: 15,
        fontWeight: FontWeight.w400,
        color: AppColors.textSecondary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get bodySmall => GoogleFonts.inter(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        color: AppColors.textSecondary,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get caption => GoogleFonts.inter(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        color: AppColors.textHint,
      ).copyWith(fontFamilyFallback: _fallbacks);

  // Buttons & Labels - Inter (Medium/SemiBold)
  static TextStyle get button => GoogleFonts.inter(
        fontSize: 15,
        fontWeight: FontWeight.w600,
        color: Colors.white,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get label => GoogleFonts.inter(
        fontSize: 13,
        fontWeight: FontWeight.w500,
        color: AppColors.textSecondary,
        letterSpacing: 0.2,
      ).copyWith(fontFamilyFallback: _fallbacks);

  static TextStyle get error => GoogleFonts.inter(
        fontSize: 13,
        fontWeight: FontWeight.w500,
        color: AppColors.error,
      ).copyWith(fontFamilyFallback: _fallbacks);

  // Backwards compatibility mappings for existing screens
  static TextStyle get h1 => headingLarge;
  static TextStyle get h2 => headingMedium;
  static TextStyle get h3 => headingSmall;
  static TextStyle get body => bodyMedium;

  static TextStyle get mono => TextStyle(
        fontFamily: 'Inter',
        fontFamilyFallback: _fallbacks,
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: AppColors.textPrimary,
      );
}
