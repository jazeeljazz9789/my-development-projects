import 'package:flutter/material.dart';
import '../core/theme/app_colors.dart';
import '../core/theme/text_styles.dart';
import '../models/location_model.dart';

class LocationHeader extends StatelessWidget {
  final LocationModel? location;
  final VoidCallback onTap;

  const LocationHeader({
    super.key,
    required this.location,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(100), // Pill shape
            border: Border.all(color: AppColors.border, width: 1),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.03),
                blurRadius: 8,
                offset: const Offset(0, 2),
              )
            ]),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('📍',
                style: TextStyle(fontSize: 14)), // Emoji instead of icon
            const SizedBox(width: 8),
            Text(
              location != null
                  ? location!.locality ?? 'Current location'
                  : 'Enable Location',
              style: AppTextStyles.label.copyWith(
                color: AppColors.primaryText,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(width: 4),
            Icon(Icons.keyboard_arrow_down,
                color: AppColors.mutedText, size: 20),
          ],
        ),
      ),
    );
  }
}
