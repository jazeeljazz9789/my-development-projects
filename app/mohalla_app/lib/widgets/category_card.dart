import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/category_model.dart';

class CategoryCard extends StatefulWidget {
  final CategoryModel category;
  final VoidCallback onTap;

  const CategoryCard({
    super.key,
    required this.category,
    required this.onTap,
  });

  @override
  State<CategoryCard> createState() => _CategoryCardState();
}

class _CategoryCardState extends State<CategoryCard> {
  bool _isHovered = false;

  Color _getCategoryColor(String name, bool isDark) {
    const lightColors = [
      Color(0xFFEAF5EE),
      Color(0xFFE8F1FC),
      Color(0xFFFBEAEA),
      Color(0xFFFDF0E5),
      Color(0xFFF2EAFB),
    ];
    const darkColors = [
      Color(0xFF1A2B22),
      Color(0xFF1A2533),
      Color(0xFF2D1E20),
      Color(0xFF2C231A),
      Color(0xFF251E2E),
    ];

    final int index;
    if (name.contains('Repair')) {
      index = 0;
    } else if (name.contains('Tutor')) {
      index = 1;
    } else if (name.contains('Beauty')) {
      index = 2;
    } else if (name.contains('Bak') || name.contains('Event')) {
      index = 3;
    } else if (name.contains('Tailor')) {
      index = 4;
    } else {
      index = name.hashCode.abs() % lightColors.length;
    }

    return isDark ? darkColors[index] : lightColors[index];
  }

  @override
  Widget build(BuildContext context) {
    final isDark =
        Theme.of(context).brightness == Brightness.dark || AppColors.isDark;
    final bgColor = _getCategoryColor(widget.category.name, isDark);
    return GestureDetector(
      onTap: widget.onTap,
      child: MouseRegion(
        onEnter: (_) => setState(() => _isHovered = true),
        onExit: (_) => setState(() => _isHovered = false),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeOutCubic,
          width: 90,
          margin: const EdgeInsets.only(right: 16),
          transform: Matrix4.translationValues(0, _isHovered ? -4 : 0, 0),
          decoration: BoxDecoration(
            color: bgColor,
            borderRadius: BorderRadius.circular(16),
            border: isDark ? Border.all(color: AppColors.border) : null,
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: isDark ? AppColors.softSurface : Colors.white,
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(widget.category.emoji,
                      style: const TextStyle(fontSize: 24)),
                ),
              ),
              const SizedBox(height: 12),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4.0),
                child: Text(
                  widget.category.name,
                  style: AppTextStyles.label.copyWith(
                    fontSize: 12,
                    color: AppColors.textPrimary,
                    height: 1.2,
                    fontWeight: FontWeight.w600,
                  ),
                  textAlign: TextAlign.center,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
